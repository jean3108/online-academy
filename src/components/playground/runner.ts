/**
 * Exécution du code de l'étudiant 100 % dans le navigateur, dans un Web Worker d'ORIGINE OPAQUE :
 * le script du worker est récupéré puis lancé depuis une URL `data:`, ce qui lui interdit l'accès aux cookies,
 * au stockage et aux API same-origin de l'application. Un délai maximal arrête le worker (boucles infinies).
 */
export type RunnableLanguage = "python" | "javascript" | "sql";

export interface SqlTable {
  columns: string[];
  rows: (string | number | null | Uint8Array)[][];
  total: number;
}

export interface CheckReport {
  passed: boolean;
  total?: number;
  passedCount?: number;
  /** Test en échec (Python : l'instruction `assert`). */
  test?: string;
  message?: string;
}

export interface RunResult {
  status: "ok" | "error" | "timeout" | "unavailable";
  error?: string;
  tables?: SqlTable[];
  check?: CheckReport;
}

export interface RunRequest {
  code: string;
  tests?: string;
  setup?: string;
  stdin?: string[];
}

export interface OutputChunk {
  stream: "stdout" | "stderr";
  text: string;
}

export type RuntimeStatus = "idle" | "loading" | "ready" | "running" | "error";

export const RUN_TIMEOUT_MS = 10_000;
const LOAD_TIMEOUT_MS = 120_000;

const scriptCache = new Map<RunnableLanguage, Promise<string>>();

function loadScript(language: RunnableLanguage): Promise<string> {
  let p = scriptCache.get(language);
  if (!p) {
    p = fetch(`/workers/${language === "javascript" ? "js" : language}-worker.js`, { cache: "force-cache" }).then((r) => {
      if (!r.ok) throw new Error("script introuvable");
      return r.text();
    });
    p.catch(() => scriptCache.delete(language));
    scriptCache.set(language, p);
  }
  return p;
}

const LOAD_ERROR: Record<RunnableLanguage, string> = {
  python: "Impossible de charger l'environnement Python (Pyodide). Vérifiez votre connexion Internet, puis réessayez.",
  javascript: "Impossible de démarrer l'environnement JavaScript.",
  sql: "Impossible de charger l'environnement SQL (SQLite). Vérifiez votre connexion Internet, puis réessayez.",
};

interface Pending {
  id: number;
  resolve: (r: RunResult) => void;
  onOutput?: (chunk: OutputChunk) => void;
  timer: ReturnType<typeof setTimeout> | null;
  loadTimer: ReturnType<typeof setTimeout> | null;
  timeoutMs: number;
}

export class CodeRunner {
  private worker: Worker | null = null;
  private starting: Promise<Worker> | null = null;
  private pending: Pending | null = null;
  private nextId = 1;
  private disposed = false;

  constructor(
    readonly language: RunnableLanguage,
    private onStatus: (status: RuntimeStatus) => void = () => {},
  ) {}

  private async spawn(): Promise<Worker> {
    if (this.worker) return this.worker;
    if (this.starting) return this.starting;
    this.starting = (async () => {
      this.onStatus("loading");
      const source = await loadScript(this.language);
      const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(source)}`;
      const worker = new Worker(url);
      worker.onmessage = (e: MessageEvent) => this.handle(e.data);
      worker.onerror = (e) => {
        e.preventDefault();
        this.fail(LOAD_ERROR[this.language]);
      };
      this.worker = worker;
      return worker;
    })();
    try {
      return await this.starting;
    } finally {
      this.starting = null;
    }
  }

  /** Précharge le runtime (Pyodide, sql.js) sans rien exécuter. */
  async warmUp(): Promise<void> {
    try {
      const worker = await this.spawn();
      if (this.language !== "javascript") worker.postMessage({ type: "init" });
      else this.onStatus("ready");
    } catch {
      this.onStatus("error");
    }
  }

  private clearTimers(p: Pending) {
    if (p.timer) clearTimeout(p.timer);
    if (p.loadTimer) clearTimeout(p.loadTimer);
  }

  private fail(message: string) {
    this.terminate();
    this.onStatus("error");
    const p = this.pending;
    this.pending = null;
    if (p) {
      this.clearTimers(p);
      p.resolve({ status: "unavailable", error: message });
    }
  }

  private handle(data: Record<string, unknown>) {
    const p = this.pending;
    switch (data.type) {
      case "ready":
        if (!p) this.onStatus("ready");
        break;
      case "fatal":
        this.fail(LOAD_ERROR[this.language]);
        break;
      case "started":
        if (p && p.id === data.id) {
          if (p.loadTimer) clearTimeout(p.loadTimer);
          this.onStatus("running");
          p.timer = setTimeout(() => this.timeout(), p.timeoutMs);
        }
        break;
      case "out":
        if (p && p.id === data.id && p.onOutput) for (const c of data.chunks as OutputChunk[]) p.onOutput(c);
        break;
      case "result":
        if (p && p.id === data.id) {
          this.clearTimers(p);
          this.pending = null;
          this.onStatus("ready");
          p.resolve({
            status: data.status === "error" ? "error" : "ok",
            error: data.error as string | undefined,
            tables: data.tables as SqlTable[] | undefined,
            check: data.check as CheckReport | undefined,
          });
        }
        break;
    }
  }

  private timeout() {
    const p = this.pending;
    this.pending = null;
    this.terminate();
    this.onStatus("idle");
    if (p) {
      this.clearTimers(p);
      p.resolve({
        status: "timeout",
        error: `Le programme a dépassé le délai maximal de ${Math.round(p.timeoutMs / 1000)} s (boucle infinie ?) et a été arrêté.`,
      });
    }
  }

  private terminate() {
    this.worker?.terminate();
    this.worker = null;
    this.starting = null;
  }

  /** Exécute le code. Une seule exécution à la fois : une nouvelle exécution annule la précédente. */
  async run(request: RunRequest, onOutput?: (chunk: OutputChunk) => void, timeoutMs = RUN_TIMEOUT_MS): Promise<RunResult> {
    if (this.disposed) return { status: "unavailable", error: "Environnement fermé." };
    if (this.pending) this.cancel();
    let worker: Worker;
    try {
      worker = await this.spawn();
    } catch {
      this.onStatus("error");
      return { status: "unavailable", error: LOAD_ERROR[this.language] };
    }
    return new Promise<RunResult>((resolve) => {
      const id = this.nextId++;
      const pending: Pending = {
        id,
        resolve,
        onOutput,
        timer: null,
        timeoutMs,
        loadTimer: setTimeout(() => this.fail(LOAD_ERROR[this.language]), LOAD_TIMEOUT_MS),
      };
      this.pending = pending;
      worker.postMessage({ type: "run", id, ...request });
    });
  }

  cancel() {
    const p = this.pending;
    this.pending = null;
    if (p) {
      this.clearTimers(p);
      p.resolve({ status: "error", error: "Exécution annulée." });
      this.terminate();
      this.onStatus("idle");
    }
  }

  dispose() {
    this.disposed = true;
    const p = this.pending;
    this.pending = null;
    if (p) this.clearTimers(p);
    this.terminate();
  }
}

/** Document HTML d'aperçu : CSP restrictive (pas de réseau sortant ni de formulaires) injectée en tête. */
export function buildPreviewDocument(html: string): string {
  const csp =
    "default-src 'none'; img-src data: blob: https:; media-src data: blob: https:; style-src 'unsafe-inline' https:; " +
    "script-src 'unsafe-inline' 'unsafe-eval' https:; font-src data: https:; form-action 'none'; base-uri 'none'";
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${html}</body></html>`;
}
