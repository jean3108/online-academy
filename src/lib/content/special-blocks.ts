/**
 * Construction des blocs « spéciaux » d'une leçon à partir de leur YAML (quiz, exercice, cartes mémoire, jeux…).
 * Le YAML est lu en mode failsafe (tout est chaîne) : on normalise/convertit ici avant validation zod.
 */
import { z } from "zod";
import { blockSchema, runnableLanguages } from "../blocks/types";
import { questionSchema, quizSettingsSchema, type QuizQuestion } from "../quiz/types";
import { bool, num } from "./schemas";
import type { ContentBlock, ContentIssue, InlineQuiz } from "./types";
import { parseWith, readYaml, type YamlContext, type YamlPath, type YamlSource } from "./yaml";

export const SPECIAL_FENCES = [
  "quiz",
  "exercise",
  "flashcards",
  "parsons",
  "match",
  "fill",
  "accordion",
  "video",
  "embed",
  "image",
  "file",
  "playground",
  "mermaid",
] as const;
export type SpecialFence = (typeof SPECIAL_FENCES)[number];

const ALLOWED_KEYS: Record<Exclude<SpecialFence, "mermaid">, string[]> = {
  quiz: ["id", "title", "description", "kind", "settings", "questions"],
  exercise: ["id", "title", "language", "instructions", "starter", "solution", "tests", "setup", "hints"],
  flashcards: ["id", "title", "cards"],
  parsons: ["id", "title", "instructions", "language", "lines", "distractors"],
  match: ["id", "title", "instructions", "pairs"],
  fill: ["id", "title", "instructions", "text", "code", "language"],
  accordion: ["id", "items"],
  video: ["id", "url", "title"],
  embed: ["id", "url", "height", "title"],
  image: ["id", "src", "alt", "caption"],
  file: ["id", "url", "name", "description"],
  playground: ["id", "language", "code", "setup", "filename"],
};

const QUESTION_KEYS: Record<string, string[]> = {
  single: ["choices"],
  multiple: ["choices"],
  truefalse: ["answer"],
  short: ["answers", "regex", "caseSensitive", "placeholder"],
  numeric: ["answer", "tolerance", "unit"],
  ordering: ["items"],
  matching: ["pairs"],
};
const QUESTION_COMMON_KEYS = ["id", "type", "prompt", "explanation", "points", "difficulty", "tags"];
const CHOICE_KEYS = ["id", "text", "correct", "feedback"];
const LANGUAGE_ALIASES: Record<string, string> = { py: "python", js: "javascript", node: "javascript", sqlite: "sql" };

export const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

export function normalizeLanguage(lang: string): string {
  const l = lang.trim().toLowerCase();
  return LANGUAGE_ALIASES[l] ?? l;
}

/** Autorise les URL absolues http(s) et les chemins du site (`/…`) ; refuse `javascript:`, `data:`, etc. */
export function isSafeUrl(url: string): boolean {
  const u = url.trim();
  return /^https?:\/\/[^\s]+$/i.test(u) || (/^\/(?!\/)[^\s]*$/.test(u));
}

export interface BuildResult {
  block: ContentBlock | null;
  /** `id:` explicite fourni par le rédacteur. */
  explicitId?: string;
  issues: ContentIssue[];
}

interface Ctx {
  file: string;
  /** Ligne (1-indexée) de la ligne d'ouverture de la clôture. */
  line: number;
  lessonTitle?: string;
}

function issue(level: "error" | "warning", ctx: { file: string }, line: number | undefined, code: string, message: string): ContentIssue {
  return { level, file: ctx.file, line, code, message };
}

/** Restreint un YamlSource à un sous-arbre (pour localiser les erreurs d'une question dans le quiz). */
function scoped(src: YamlSource, prefix: YamlPath): Pick<YamlSource, "lineOf" | "lineOfKey"> {
  return {
    lineOf: (p) => src.lineOf([...prefix, ...p]),
    lineOfKey: (p, k) => src.lineOfKey([...prefix, ...p], k),
  };
}

function unknownKeys(obj: Obj, allowed: string[], src: Pick<YamlSource, "lineOf" | "lineOfKey">, path: YamlPath, ctx: { file: string }, where: string): ContentIssue[] {
  return Object.keys(obj)
    .filter((k) => !allowed.includes(k))
    .map((k) =>
      issue("error", ctx, src.lineOfKey(path, k) ?? src.lineOf(path), "block.unknown-key", `${where} : clé inconnue « ${k} » (clés autorisées : ${allowed.join(", ")})`),
    );
}

/** Une liste de lignes peut être donnée sous forme de bloc `|` : on la découpe alors ligne à ligne. */
function toLines(v: unknown): unknown {
  if (typeof v !== "string") return v;
  const lines = v.replace(/\n+$/, "").split("\n");
  return v.trim() === "" ? [] : lines;
}

/** Une ligne de code qui se termine par « : » (ex. `for x in y:`) est lue comme un objet YAML si elle n'est pas entre guillemets. */
function yamlTextItemIssues(list: unknown, key: string, src: YamlSource, ctx: { file: string }, prefix: YamlPath = []): ContentIssue[] {
  if (!Array.isArray(list)) return [];
  const out: ContentIssue[] = [];
  list.forEach((item, i) => {
    if (isObj(item)) {
      const text = Object.entries(item).map(([k, v]) => (v === null || v === "" ? `${k}:` : `${k}: ${String(v)}`)).join(", ");
      out.push(issue("error", ctx, src.lineOf([...prefix, key, i]), "yaml.colon-item", `${key}[${i + 1}] : la ligne « ${text} » contient « : » — mettez-la entre guillemets, par exemple - "${text}"`));
    }
  });
  return out;
}

function coercePair(p: unknown): unknown {
  if (isObj(p) && "left" in p && "right" in p) return [p.left, p.right];
  return p;
}

/* -------------------------------------------------------------------------- */
/* Quiz                                                                        */
/* -------------------------------------------------------------------------- */

function normalizeQuestion(raw: unknown, index: number): unknown {
  if (!isObj(raw)) return raw;
  const q: Obj = { ...raw };
  if (q.id === undefined) q.id = `q${index + 1}`;
  if (q.points !== undefined) q.points = num().parse(q.points);
  if (typeof q.tags === "string") q.tags = [q.tags];
  switch (q.type) {
    case "single":
    case "multiple":
      if (Array.isArray(q.choices)) {
        q.choices = q.choices.map((c, j) => {
          const choice: Obj = typeof c === "string" ? { text: c } : isObj(c) ? { ...c } : (c as never);
          if (isObj(choice)) {
            if (choice.id === undefined) choice.id = `c${j + 1}`;
            if (choice.correct !== undefined) choice.correct = bool().safeParse(choice.correct).data ?? choice.correct;
          }
          return choice;
        });
      }
      break;
    case "truefalse":
      if (q.answer !== undefined) q.answer = bool().safeParse(q.answer).data ?? q.answer;
      break;
    case "short":
      if (typeof q.answers === "string") q.answers = [q.answers];
      for (const k of ["regex", "caseSensitive"]) if (q[k] !== undefined) q[k] = bool().safeParse(q[k]).data ?? q[k];
      break;
    case "numeric":
      for (const k of ["answer", "tolerance"]) if (q[k] !== undefined) q[k] = num().safeParse(q[k]).data ?? q[k];
      break;
    case "ordering":
      q.items = toLines(q.items);
      break;
    case "matching":
      if (Array.isArray(q.pairs)) {
        q.pairs = q.pairs.map((p) => {
          if (Array.isArray(p) && p.length === 2) return { left: p[0], right: p[1] };
          return p;
        });
      }
      break;
  }
  return q;
}

function buildQuiz(value: Obj, src: YamlSource, ctx: Ctx): { quiz: InlineQuiz | null; issues: ContentIssue[] } {
  const issues: ContentIssue[] = [];
  const yctx: YamlContext = { file: ctx.file, lineOffset: ctx.line };
  const at = (path: YamlPath) => src.lineOf(path);

  const kind = value.kind ?? "practice";
  if (kind !== "practice" && kind !== "graded" && kind !== "final") {
    issues.push(issue("error", ctx, src.lineOfKey([], "kind"), "quiz.kind", "kind : doit valoir practice, graded ou final"));
  }
  if (value.title !== undefined && (typeof value.title !== "string" || value.title.trim() === "")) {
    issues.push(issue("error", ctx, src.lineOfKey([], "title"), "quiz.title", "title : doit être un texte non vide"));
  }

  let settings = {};
  if (value.settings !== undefined) {
    if (!isObj(value.settings)) {
      issues.push(issue("error", ctx, at(["settings"]), "quiz.settings", "settings : doit être un objet (passingScore, feedback…)"));
    } else {
      const s: Obj = { ...value.settings };
      for (const k of ["passingScore", "maxAttempts", "timeLimitMinutes"]) if (s[k] !== undefined) s[k] = num().safeParse(s[k]).data ?? s[k];
      for (const k of ["shuffleQuestions", "shuffleChoices"]) if (s[k] !== undefined) s[k] = bool().safeParse(s[k]).data ?? s[k];
      issues.push(...unknownKeys(s, Object.keys(quizSettingsSchema.shape), src, ["settings"], ctx, "settings"));
      const parsed = parseWith(quizSettingsSchema.strip(), s, scoped(src, ["settings"]), yctx, "quiz.settings");
      issues.push(...parsed.issues);
      if (parsed.data) settings = parsed.data;
    }
  }

  const rawQuestions = value.questions;
  const questions: QuizQuestion[] = [];
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    issues.push(issue("error", ctx, src.lineOfKey([], "questions") ?? ctx.line, "quiz.questions", "questions : un quiz doit contenir au moins une question"));
  } else {
    const seen = new Set<string>();
    rawQuestions.forEach((raw, i) => {
      const path: YamlPath = ["questions", i];
      const label = `questions[${i + 1}]`;
      if (!isObj(raw)) {
        issues.push(issue("error", ctx, at(path), "quiz.question", `${label} : doit être un objet avec au moins type et prompt`));
        return;
      }
      const type = raw.type;
      if (typeof type !== "string" || !(type in QUESTION_KEYS)) {
        issues.push(
          issue("error", ctx, src.lineOfKey(path, "type") ?? at(path), "quiz.question.type", `${label} : type « ${String(type ?? "")} » inconnu (single, multiple, truefalse, short, numeric, ordering, matching)`),
        );
        return;
      }
      const keyIssues = unknownKeys(raw, [...QUESTION_COMMON_KEYS, ...QUESTION_KEYS[type]], src, path, ctx, label);
      if (type === "single" || type === "multiple") {
        if (Array.isArray(raw.choices)) {
          raw.choices.forEach((c, j) => {
            if (isObj(c)) keyIssues.push(...unknownKeys(c, CHOICE_KEYS, src, [...path, "choices", j], ctx, `${label}.choices[${j + 1}]`));
          });
        }
      }
      if (type === "ordering") keyIssues.push(...yamlTextItemIssues(toLines(raw.items), "items", src, ctx, path));
      issues.push(...keyIssues);
      if (keyIssues.some((k) => k.code === "yaml.colon-item")) return;
      const normalized = normalizeQuestion(raw, i);
      const parsed = parseWith(questionSchema, normalized, scoped(src, path), yctx, "quiz.question");
      // les chemins zod sont relatifs à la question : on les préfixe pour l'affichage
      issues.push(...parsed.issues.map((p) => ({ ...p, message: `${label} — ${p.message}` })));
      if (!parsed.data) return;
      const q = parsed.data;
      if (seen.has(q.id)) issues.push(issue("error", ctx, src.lineOfKey(path, "id") ?? at(path), "quiz.question.id", `${label} : id « ${q.id} » en double dans le quiz`));
      seen.add(q.id);
      if (q.type === "single" || q.type === "multiple") {
        const n = q.choices.filter((c) => c.correct).length;
        const line = src.lineOfKey(path, "choices") ?? at(path);
        if (q.type === "single" && n !== 1) {
          issues.push(issue("error", ctx, line, "quiz.single.correct", `${label} : une question « single » doit avoir exactement 1 choix correct (${n} trouvé${n > 1 ? "s" : ""}) — marquez-le avec « correct: true »`));
        }
        if (q.type === "multiple" && n < 1) {
          issues.push(issue("error", ctx, line, "quiz.multiple.correct", `${label} : une question « multiple » doit avoir au moins 1 choix correct — marquez-les avec « correct: true »`));
        }
        const texts = new Set<string>();
        for (const c of q.choices) {
          const key = c.text.trim().toLowerCase();
          if (texts.has(key)) issues.push(issue("warning", ctx, line, "quiz.choice.duplicate", `${label} : deux choix identiques (« ${c.text} »)`));
          texts.add(key);
        }
      }
      if (q.type === "short" && q.regex) {
        for (const a of q.answers) {
          try {
            new RegExp(a);
          } catch {
            issues.push(issue("error", ctx, src.lineOfKey(path, "answers") ?? at(path), "quiz.short.regex", `${label} : expression régulière invalide « ${a} »`));
          }
        }
      }
      if (!q.explanation) issues.push(issue("warning", ctx, at(path), "quiz.explanation", `${label} : pas d'explication (« explanation ») — elle aide l'étudiant à progresser`));
      questions.push(q);
    });
  }

  if (issues.some((i) => i.level === "error")) return { quiz: null, issues };
  return {
    quiz: {
      title: typeof value.title === "string" && value.title.trim() ? value.title.trim() : ctx.lessonTitle ? `Quiz — ${ctx.lessonTitle}` : "Quiz",
      description: typeof value.description === "string" ? value.description : undefined,
      kind: kind as InlineQuiz["kind"],
      settings,
      questions,
    },
    issues,
  };
}

/* -------------------------------------------------------------------------- */
/* Point d'entrée                                                              */
/* -------------------------------------------------------------------------- */

/** Construit un bloc à partir du contenu YAML d'une clôture spéciale. `body` = lignes intérieures. */
export function buildSpecialBlock(type: Exclude<SpecialFence, "mermaid">, body: string[], ctx: Ctx): BuildResult {
  const yctx: YamlContext = { file: ctx.file, lineOffset: ctx.line };
  const src = readYaml(body.join("\n"), yctx);
  const issues: ContentIssue[] = [...src.issues];
  if (src.issues.length > 0) return { block: null, issues };
  if (!isObj(src.value)) {
    issues.push(issue("error", ctx, ctx.line + 1, `${type}.empty`, `bloc « ${type} » : le contenu doit être un objet YAML (clé: valeur)`));
    return { block: null, issues };
  }
  const value: Obj = { ...src.value };
  const unknown = unknownKeys(value, ALLOWED_KEYS[type], src, [], ctx, `bloc « ${type} »`);
  issues.push(...unknown);

  let explicitId: string | undefined;
  if (value.id !== undefined) {
    if (typeof value.id !== "string" || !ID_RE.test(value.id)) {
      issues.push(issue("error", ctx, src.lineOfKey([], "id"), "block.id", "id : lettres, chiffres, « - » et « _ » uniquement"));
    } else explicitId = value.id;
  }
  const fail = (): BuildResult => ({ block: null, explicitId, issues });

  if (type === "quiz") {
    const { quiz, issues: qi } = buildQuiz(value, src, ctx);
    issues.push(...qi);
    if (!quiz || issues.some((i) => i.level === "error")) return fail();
    return { block: { type: "quiz", id: "", quiz }, explicitId, issues };
  }

  // Conversions communes aux autres types
  const data: Obj = { ...value };
  delete data.id;
  let blockType: string = type;
  if (type === "embed" && data.height !== undefined) data.height = num().safeParse(data.height).data ?? data.height;
  if (type === "fill" && data.code !== undefined) data.code = bool().safeParse(data.code).data ?? data.code;
  if (type === "parsons") {
    data.lines = toLines(data.lines);
    if (data.distractors !== undefined) data.distractors = toLines(data.distractors);
    for (const key of ["lines", "distractors"]) issues.push(...yamlTextItemIssues(data[key], key, src, ctx));
    if (issues.some((i) => i.code === "yaml.colon-item")) return fail();
  }
  if (type === "match" && Array.isArray(data.pairs)) data.pairs = data.pairs.map(coercePair);
  if (type === "exercise" && typeof data.hints === "string") data.hints = [data.hints];
  if (type === "playground") {
    blockType = "code";
    if (typeof data.language === "string") data.language = normalizeLanguage(data.language);
    data.runnable = true;
    if (!(runnableLanguages as readonly string[]).includes(String(data.language))) {
      issues.push(issue("error", ctx, src.lineOfKey([], "language"), "playground.language", `language : « ${String(data.language ?? "")} » non exécutable (python, javascript, sql, html)`));
    }
    if (typeof data.code !== "string" || data.code.trim() === "") {
      issues.push(issue("error", ctx, src.lineOfKey([], "code") ?? ctx.line, "playground.code", "code : le champ est obligatoire"));
    }
  }
  if (type === "exercise" && typeof data.language === "string") data.language = normalizeLanguage(data.language);

  const parsed = blockSchema.safeParse({ ...data, type: blockType, id: explicitId ?? "pending" }, { error: z.locales.fr().localeError });
  if (!parsed.success) {
    for (const zi of parsed.error.issues) {
      const path = zi.path.filter((p): p is string | number => typeof p === "string" || typeof p === "number").filter((p) => p !== "type" && p !== "id");
      const where = path.map((p) => (typeof p === "number" ? `[${p + 1}]` : `.${p}`)).join("").replace(/^\./, "");
      let message = zi.message;
      if (zi.code === "invalid_type" && /undefined|indéfini/.test(message)) message = "champ obligatoire manquant";
      if (zi.code === "invalid_union") message = "type de bloc invalide";
      issues.push(issue("error", ctx, path.length ? src.lineOf(path) : ctx.line, `${type}.schema`, `bloc « ${type} »${where ? ` — ${where}` : ""} : ${message}`));
    }
    return fail();
  }
  const block = parsed.data;

  // Règles métier
  switch (block.type) {
    case "exercise":
      if (!block.solution || block.solution.trim() === "") {
        issues.push(issue("error", ctx, ctx.line, "exercise.solution", "exercice : la solution (« solution ») est obligatoire"));
      }
      if (block.language !== "html" && (!block.tests || block.tests.trim() === "")) {
        issues.push(issue("warning", ctx, ctx.line, "exercise.tests", "exercice sans « tests » : il ne pourra pas être auto-corrigé"));
      }
      break;
    case "fill":
      if (!/\{\{[^}]+\}\}/.test(block.text)) {
        issues.push(issue("error", ctx, src.lineOfKey([], "text") ?? ctx.line, "fill.blanks", "texte à trous : le texte doit contenir au moins un trou noté {{réponse}}"));
      }
      break;
    case "parsons": {
      const all = new Set(block.lines.map((l) => l.trimEnd()));
      for (const d of block.distractors) {
        if (all.has(d.trimEnd())) issues.push(issue("warning", ctx, src.lineOfKey([], "distractors") ?? ctx.line, "parsons.distractor", `un leurre est identique à une ligne correcte : « ${d.trim()} »`));
      }
      break;
    }
    case "video":
    case "embed":
      if (!/^https?:\/\/[^\s]+$/i.test(block.url.trim())) {
        issues.push(issue("error", ctx, src.lineOfKey([], "url") ?? ctx.line, `${type}.url`, "url : doit commencer par https:// (ou http://)"));
      }
      break;
    case "image":
      if (!isSafeUrl(block.src)) issues.push(issue("error", ctx, src.lineOfKey([], "src") ?? ctx.line, "image.src", "src : URL https://… ou chemin /… attendu"));
      if (!block.alt.trim()) issues.push(issue("warning", ctx, ctx.line, "image.alt", "image sans texte alternatif (« alt ») — nécessaire pour l'accessibilité"));
      break;
    case "file":
      if (!isSafeUrl(block.url)) issues.push(issue("error", ctx, src.lineOfKey([], "url") ?? ctx.line, "file.url", "url : URL https://… ou chemin /… attendu"));
      break;
    case "code":
      // playground : le filename éventuel est conservé
      break;
    default:
      break;
  }
  if (issues.some((i) => i.level === "error")) return fail();
  return { block: { ...block, id: "" } as ContentBlock, explicitId, issues };
}
