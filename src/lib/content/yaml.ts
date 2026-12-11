/**
 * Lecture YAML tolérante pour les rédacteurs, avec numéros de ligne.
 *
 * Tous les scalaires sont lus comme des CHAÎNES (schéma « failsafe ») : `True`, `3.10`, `null`, `yes`…
 * ne sont jamais convertis silencieusement — indispensable pour des cours d'informatique où ces valeurs
 * sont du contenu. Les schémas zod (schemas.ts) convertissent explicitement les champs numériques/booléens.
 */
import { isMap, isScalar, LineCounter, parseDocument, stringify, type Document, type Node } from "yaml";
import { z } from "zod";
import type { ContentIssue } from "./types";

export type YamlPath = readonly (string | number)[];

export interface YamlSource {
  /** Valeur JS (chaînes, tableaux, objets) ou `undefined` si le YAML est syntaxiquement invalide. */
  value: unknown;
  issues: ContentIssue[];
  /** Ligne (1-indexée, dans le fichier d'origine) du nœud situé à `path`, ou de son plus proche parent existant. */
  lineOf(path: YamlPath): number | undefined;
  /** Ligne de la CLÉ `key` dans le mapping situé à `path`. */
  lineOfKey(path: YamlPath, key: string): number | undefined;
}

export interface YamlContext {
  file: string;
  /** Nombre de lignes précédant le YAML dans le fichier (0 si le YAML commence à la ligne 1). */
  lineOffset?: number;
}

const YAML_HINTS: Record<string, string> = {
  BLOCK_AS_IMPLICIT_KEY:
    "une valeur contient « : » suivi d'un espace — mettez la valeur entre guillemets ou utilisez un bloc `|`",
  DUPLICATE_KEY: "clé en double dans le même objet",
  BAD_INDENT: "indentation incohérente (utilisez 2 espaces par niveau, jamais de tabulation)",
  TAB_AS_INDENT: "tabulation utilisée pour l'indentation — remplacez-la par des espaces",
  MISSING_CHAR: "caractère manquant (guillemet, crochet ou accolade non fermé ?)",
  BAD_SCALAR_START: "une valeur commence par un caractère réservé (`@`, `` ` ``, `%`, `{`, `[`, `*`, `&`, `!`, `|`, `>`) — mettez-la entre guillemets",
  UNEXPECTED_TOKEN: "élément inattendu — vérifiez l'indentation et les guillemets",
  BAD_DQ_ESCAPE: "séquence d'échappement invalide entre guillemets doubles — utilisez des guillemets simples ou doublez l'antislash",
  MULTILINE_IMPLICIT_KEY: "une clé ne peut pas s'étendre sur plusieurs lignes — vérifiez l'indentation",
  BLOCK_IN_FLOW: "bloc `|` ou liste à tirets à l'intérieur de `[...]`/`{...}` — utilisez la forme en lignes",
};

function firstLine(message: string): string {
  return message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "");
}

/** Analyse un document YAML et renvoie sa valeur + de quoi localiser chaque nœud. */
export function readYaml(source: string, ctx: YamlContext): YamlSource {
  const offset = ctx.lineOffset ?? 0;
  const lineCounter = new LineCounter();
  let doc: Document.Parsed;
  const issues: ContentIssue[] = [];
  try {
    doc = parseDocument(source, { lineCounter, schema: "failsafe", prettyErrors: false, uniqueKeys: true, strict: true });
  } catch (err) {
    issues.push({
      level: "error",
      file: ctx.file,
      line: offset + 1,
      code: "yaml.syntax",
      message: `YAML invalide : ${err instanceof Error ? err.message : String(err)}`,
    });
    return { value: undefined, issues, lineOf: () => undefined, lineOfKey: () => undefined };
  }

  const toLine = (pos: number | undefined): number | undefined =>
    pos === undefined ? undefined : lineCounter.linePos(pos).line + offset;

  for (const e of doc.errors) {
    const hint = YAML_HINTS[e.code];
    issues.push({
      level: "error",
      file: ctx.file,
      line: toLine(e.pos?.[0]),
      code: "yaml.syntax",
      message: `YAML invalide : ${hint ? `${hint} (${firstLine(e.message)})` : firstLine(e.message)}`,
    });
  }

  const nodeAt = (path: YamlPath): Node | undefined => {
    for (let len = path.length; len >= 0; len--) {
      const node = len === 0 ? doc.contents : doc.getIn(path.slice(0, len), true);
      if (node && typeof node === "object" && "range" in node && (node as Node).range) return node as Node;
    }
    return undefined;
  };

  const lineOf = (path: YamlPath): number | undefined => {
    // Pour une clé de mapping, la ligne de la clé est plus parlante que celle de la valeur (bloc `|` sur la ligne suivante).
    if (path.length > 0 && typeof path[path.length - 1] === "string") {
      const keyLine = lineOfKey(path.slice(0, -1), String(path[path.length - 1]));
      if (keyLine !== undefined) return keyLine;
    }
    return toLine(nodeAt(path)?.range?.[0]) ?? (issues.length === 0 ? offset + 1 : undefined);
  };

  const lineOfKey = (path: YamlPath, key: string): number | undefined => {
    const parent = path.length === 0 ? doc.contents : doc.getIn(path, true);
    if (!isMap(parent)) return undefined;
    for (const pair of parent.items) {
      if (isScalar(pair.key) && String(pair.key.value) === key) return toLine(pair.key.range?.[0]);
    }
    return undefined;
  };

  let value: unknown;
  if (doc.errors.length === 0) {
    try {
      value = doc.toJS({ maxAliasCount: 50 });
    } catch (err) {
      issues.push({
        level: "error",
        file: ctx.file,
        line: offset + 1,
        code: "yaml.syntax",
        message: `YAML invalide : ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }
  return { value, issues, lineOf, lineOfKey };
}

const frErrors = z.locales.fr().localeError;

function pathToString(path: readonly PropertyKey[]): string {
  let out = "";
  for (const seg of path) {
    if (typeof seg === "number") out += `[${seg + 1}]`;
    else out += out ? `.${String(seg)}` : String(seg);
  }
  return out;
}

/** Convertit les erreurs zod en problèmes localisés (une ligne par problème, chemin lisible : `questions[2].choices`). */
export function zodIssues(error: z.ZodError, src: Pick<YamlSource, "lineOf" | "lineOfKey">, ctx: YamlContext, code = "schema"): ContentIssue[] {
  const out: ContentIssue[] = [];
  for (const issue of error.issues) {
    const path = issue.path.filter((p): p is string | number => typeof p !== "symbol");
    if (issue.code === "unrecognized_keys") {
      for (const key of issue.keys) {
        const where = pathToString([...path, key]);
        out.push({
          level: "error",
          file: ctx.file,
          line: src.lineOfKey(path, key) ?? src.lineOf(path),
          code: `${code}.unknown-key`,
          message: `clé inconnue « ${where} » (faute de frappe ? mauvaise indentation ?)`,
        });
      }
      continue;
    }
    const where = pathToString(path);
    let message = issue.message;
    if (issue.code === "invalid_type" && /undefined|indéfini/.test(message)) message = "champ obligatoire manquant";
    out.push({
      level: "error",
      file: ctx.file,
      line: src.lineOf(path),
      code,
      message: where ? `${where} : ${message}` : message,
    });
  }
  return out;
}

/** Valide `value` avec `schema` (messages en français). */
export function parseWith<S extends z.ZodType>(
  schema: S,
  value: unknown,
  src: Pick<YamlSource, "lineOf" | "lineOfKey">,
  ctx: YamlContext,
  code = "schema",
): { data: z.output<S> | null; issues: ContentIssue[] } {
  const result = schema.safeParse(value, { error: frErrors });
  if (result.success) return { data: result.data, issues: [] };
  return { data: null, issues: zodIssues(result.error, src, ctx, code) };
}

/**
 * Sérialise une valeur en YAML lisible et stable (pas de repli de lignes, blocs `|` pour le texte multi-ligne).
 * Relu par `readYaml`, le résultat redonne exactement les mêmes chaînes.
 */
export function writeYaml(value: unknown): string {
  return stringify(value, { lineWidth: 0, indent: 2, defaultStringType: "PLAIN", defaultKeyType: "PLAIN" });
}
