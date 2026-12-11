/**
 * Coloration syntaxique (Shiki) à double thème clair/sombre pilotée par variables CSS.
 * Utilisable côté serveur (Markdown) comme côté navigateur (prévisualisations) : le résultat est une
 * liste de lignes de « jetons » sérialisables, rendus en <span> (aucun HTML brut injecté).
 */
import type { HighlighterGeneric } from "shiki";

export interface HighlightToken {
  /** Texte du jeton. */
  t: string;
  /** Couleur claire / sombre (absentes = couleur du texte). */
  l?: string;
  d?: string;
}
export type HighlightLine = HighlightToken[];

const LIGHT_THEME = "github-light";
const DARK_THEME = "github-dark-high-contrast";
/** Au-delà, on n'essaie pas de colorer (performances). */
const MAX_CODE_LENGTH = 60_000;

const ALIASES: Record<string, string> = {
  py: "python",
  js: "javascript",
  mjs: "javascript",
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  yml: "yaml",
  md: "markdown",
  "c++": "cpp",
  "c#": "csharp",
  cs: "csharp",
  rs: "rust",
  rb: "ruby",
  golang: "go",
  postgres: "sql",
  postgresql: "sql",
  mysql: "sql",
  sqlite: "sql",
  vue: "html",
  svg: "xml",
};

type Highlighter = HighlighterGeneric<string, string>;
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = import("shiki").then(({ createHighlighter, createJavaScriptRegexEngine }) =>
      createHighlighter({
        themes: [LIGHT_THEME, DARK_THEME],
        langs: [],
        engine: createJavaScriptRegexEngine({ forgiving: true }),
      }) as Promise<Highlighter>,
    );
    highlighterPromise.catch(() => {
      highlighterPromise = null;
    });
  }
  return highlighterPromise;
}

export function normalizeLanguage(language: string | undefined | null): string {
  const raw = (language ?? "").trim().toLowerCase();
  return ALIASES[raw] ?? raw;
}

/** Colore `code`. Retourne `null` si le langage est inconnu ou en cas d'erreur (affichage brut). */
export async function highlightCode(code: string, language: string | undefined | null): Promise<HighlightLine[] | null> {
  const lang = normalizeLanguage(language);
  if (!lang || lang === "text" || lang === "txt" || lang === "plain" || code.length > MAX_CODE_LENGTH) return null;
  try {
    const highlighter = await getHighlighter();
    if (!highlighter.getLoadedLanguages().includes(lang)) {
      const { bundledLanguages } = await import("shiki");
      if (!(lang in bundledLanguages)) return null;
      await highlighter.loadLanguage(lang as never);
    }
    const { tokens } = highlighter.codeToTokens(code, {
      lang,
      themes: { light: LIGHT_THEME, dark: DARK_THEME },
      defaultColor: false,
    });
    return tokens.map((line) =>
      line.map((token): HighlightToken => {
        const style = token.htmlStyle as Record<string, string> | undefined;
        const out: HighlightToken = { t: token.content };
        if (style?.["--shiki-light"]) out.l = style["--shiki-light"];
        if (style?.["--shiki-dark"]) out.d = style["--shiki-dark"];
        return out;
      }),
    );
  } catch {
    return null;
  }
}

/** Libellé lisible d'un langage pour l'en-tête des blocs de code. */
export function languageLabel(language: string | undefined | null): string {
  const lang = normalizeLanguage(language);
  const labels: Record<string, string> = {
    python: "Python",
    javascript: "JavaScript",
    typescript: "TypeScript",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
    bash: "Terminal",
    json: "JSON",
    yaml: "YAML",
    java: "Java",
    c: "C",
    cpp: "C++",
    csharp: "C#",
    go: "Go",
    rust: "Rust",
    php: "PHP",
    ruby: "Ruby",
    xml: "XML",
    markdown: "Markdown",
    jsx: "JSX",
    tsx: "TSX",
    diff: "Diff",
    text: "Texte",
    txt: "Texte",
    "": "Texte",
  };
  return labels[lang] ?? lang.toUpperCase();
}
