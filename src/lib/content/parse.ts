/**
 * Parseur de leçons Markdown → blocs (contrat : src/lib/blocks/types.ts).
 * Format : docs/CONTENT_FORMAT.md. Les clôtures de code suivent CommonMark (4 backticks ou ~~~ pour imbriquer).
 */
import { calloutVariants, runnableLanguages } from "../blocks/types";
import { lessonMetaSchema } from "./schemas";
import { buildSpecialBlock, ID_RE, normalizeLanguage, SPECIAL_FENCES, type SpecialFence } from "./special-blocks";
import type { ContentBlock, ContentIssue, LessonMeta, ParseLessonResult } from "./types";
import { parseWith, readYaml } from "./yaml";

interface Fence {
  indent: number;
  char: "`" | "~";
  len: number;
  info: string;
}

const FENCE_OPEN = /^( {0,3})(`{3,}|~{3,})(.*)$/;

function matchFence(line: string): Fence | null {
  const m = FENCE_OPEN.exec(line);
  if (!m) return null;
  const marker = m[2];
  const info = m[3].trim();
  if (marker[0] === "`" && info.includes("`")) return null; // « ```code``` » en ligne : pas une clôture
  return { indent: m[1].length, char: marker[0] as "`" | "~", len: marker.length, info };
}

function isFenceClose(line: string, open: Fence): boolean {
  const m = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
  return !!m && m[1][0] === open.char && m[1].length >= open.len;
}

/** Retire jusqu'à `n` espaces d'indentation (comme CommonMark pour le contenu d'une clôture indentée). */
function dedent(line: string, n: number): string {
  let k = 0;
  while (k < n && line[k] === " ") k++;
  return line.slice(k);
}

const trimBlankEdges = (s: string) => s.replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "");

const CALLOUT_OPEN = /^:::[ \t]*([A-Za-z][\w-]*)(?:[ \t]+(.*?))?[ \t]*$/;
const CALLOUT_CLOSE = /^:::[ \t]*$/;

const ID_PREFIX: Record<string, string> = { markdown: "md" };

interface Pending {
  block: ContentBlock;
  explicitId?: string;
  line: number;
}

/** Sépare le front matter du corps. Renvoie l'index de la première ligne du corps. */
function readFrontMatter(lines: string[], file: string, issues: ContentIssue[]): { meta: LessonMeta | null; bodyStart: number } {
  if (lines[0]?.trim() !== "---") {
    issues.push({
      level: "error",
      file,
      line: 1,
      code: "lesson.front-matter",
      message: "front matter absent : la leçon doit commencer par un bloc « --- » contenant au moins `title:` (puis `---` pour le fermer)",
    });
    return { meta: null, bodyStart: 0 };
  }
  let end = -1;
  for (let j = 1; j < lines.length; j++) {
    if (/^(---|\.\.\.)[ \t]*$/.test(lines[j])) {
      end = j;
      break;
    }
  }
  if (end === -1) {
    issues.push({ level: "error", file, line: 1, code: "lesson.front-matter", message: "front matter non fermé : ajoutez une ligne « --- » après les métadonnées" });
    return { meta: null, bodyStart: 1 };
  }
  const yctx = { file, lineOffset: 1 };
  const src = readYaml(lines.slice(1, end).join("\n"), yctx);
  issues.push(...src.issues);
  if (src.issues.length > 0) return { meta: null, bodyStart: end + 1 };
  if (src.value === null || src.value === undefined || typeof src.value !== "object" || Array.isArray(src.value)) {
    issues.push({ level: "error", file, line: 2, code: "lesson.front-matter", message: "front matter vide ou invalide : `title:` est obligatoire" });
    return { meta: null, bodyStart: end + 1 };
  }
  const parsed = parseWith(lessonMetaSchema, src.value, src, yctx, "lesson.meta");
  issues.push(...parsed.issues);
  return { meta: parsed.data as LessonMeta | null, bodyStart: end + 1 };
}

/**
 * Analyse une leçon. Ne lève jamais d'exception : les problèmes sont dans `issues`
 * (une erreur n'empêche pas de renvoyer les blocs valides, utile pour afficher plusieurs erreurs d'un coup).
 */
export function parseLesson(source: string, opts: { file?: string } = {}): ParseLessonResult {
  const file = opts.file ?? "<leçon>";
  const lines = source.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  const issues: ContentIssue[] = [];
  const { meta, bodyStart } = readFrontMatter(lines, file, issues);
  const err = (line: number, code: string, message: string) => issues.push({ level: "error", file, line, code, message });

  const pending: Pending[] = [];
  let md: string[] = [];
  let mdStart = bodyStart + 1;
  const flushMd = () => {
    const text = trimBlankEdges(md.join("\n"));
    if (text) pending.push({ block: { type: "markdown", id: "", md: text }, line: mdStart });
    md = [];
  };
  const pushMd = (line: string, lineNo: number) => {
    if (md.length === 0) mdStart = lineNo;
    md.push(line);
  };

  /** Trouve la ligne de fermeture de la clôture ouverte en `i` (ou -1). */
  const findFenceEnd = (i: number, open: Fence): number => {
    for (let j = i + 1; j < lines.length; j++) if (isFenceClose(lines[j], open)) return j;
    return -1;
  };

  let i = bodyStart;
  while (i < lines.length) {
    const line = lines[i];
    const lineNo = i + 1;

    const fence = matchFence(line);
    if (fence) {
      const end = findFenceEnd(i, fence);
      const closed = end !== -1;
      const last = closed ? end : lines.length - 1;
      const info = fence.info;
      const tokens = info.split(/\s+/).filter(Boolean);
      const lang = (tokens[0] ?? "").toLowerCase();
      const flags = tokens.slice(1).map((t) => t.toLowerCase());
      const isSpecial = fence.indent === 0 && (SPECIAL_FENCES as readonly string[]).includes(lang) && tokens.length === 1;
      const isRun = fence.indent === 0 && (flags.includes("run") || flags.includes("runnable"));
      if (!closed) {
        err(lineNo, "fence.unclosed", `clôture « ${fence.char.repeat(fence.len)}${info} » jamais refermée — fermez-la avec ${fence.char.repeat(fence.len)} (pour imbriquer du code, ouvrez avec une clôture plus longue : 4 backticks ou ~~~)`);
      }
      const inner = lines.slice(i + 1, last + (closed ? 0 : 1)).map((l) => dedent(l, fence.indent));

      if (closed && isSpecial) {
        flushMd();
        if (lang === "mermaid") {
          let code = inner;
          let caption: string | undefined;
          const first = /^%%\s*caption:\s*(.*)$/.exec(code[0] ?? "");
          if (first) {
            caption = first[1].trim() || undefined;
            code = code.slice(1);
          }
          const text = code.join("\n").replace(/\s+$/, "");
          if (!text.trim()) err(lineNo, "mermaid.empty", "bloc « mermaid » vide");
          else pending.push({ block: { type: "mermaid", id: "", code: text, ...(caption ? { caption } : {}) }, line: lineNo });
        } else {
          const res = buildSpecialBlock(lang as Exclude<SpecialFence, "mermaid">, inner, { file, line: lineNo, lessonTitle: meta?.title });
          issues.push(...res.issues);
          if (res.block) pending.push({ block: res.block, explicitId: res.explicitId, line: lineNo });
        }
      } else if (closed && isRun) {
        flushMd();
        const language = normalizeLanguage(lang);
        if (!(runnableLanguages as readonly string[]).includes(language)) {
          err(lineNo, "code.run-language", `« ${lang} run » : seuls ${runnableLanguages.join(", ")} sont exécutables dans le navigateur — retirez « run » ou changez de langage`);
        } else {
          const fileTok = tokens.slice(1).find((t) => /^file=/i.test(t));
          const filename = fileTok ? fileTok.slice(5).replace(/^["']|["']$/g, "") : undefined;
          pending.push({
            block: { type: "code", id: "", language, code: inner.join("\n").replace(/\s+$/, ""), runnable: true, ...(filename ? { filename } : {}) },
            line: lineNo,
          });
        }
      } else {
        // clôture ordinaire : reste dans le markdown, telle quelle
        for (let k = i; k <= last; k++) pushMd(lines[k], k + 1);
      }
      i = last + 1;
      continue;
    }

    const open = CALLOUT_OPEN.exec(line);
    if (open) {
      flushMd();
      let variant = open[1].toLowerCase();
      if (!(calloutVariants as readonly string[]).includes(variant)) {
        err(lineNo, "callout.variant", `encadré « ${open[1]} » inconnu — variantes : ${calloutVariants.join(", ")}`);
        variant = "info";
      }
      const title = open[2]?.trim() || undefined;
      const body: string[] = [];
      let j = i + 1;
      let closedAt = -1;
      while (j < lines.length) {
        const f = matchFence(lines[j]);
        if (f) {
          const e = findFenceEnd(j, f);
          const stop = e === -1 ? lines.length - 1 : e;
          for (let k = j; k <= stop; k++) body.push(lines[k]);
          j = stop + 1;
          continue;
        }
        if (CALLOUT_CLOSE.test(lines[j])) {
          closedAt = j;
          break;
        }
        if (CALLOUT_OPEN.test(lines[j])) {
          err(j + 1, "callout.nested", "encadré imbriqué : fermez d'abord l'encadré ouvert à la ligne " + lineNo + " avec « ::: »");
        }
        body.push(lines[j]);
        j++;
      }
      if (closedAt === -1) err(lineNo, "callout.unclosed", `encadré « :::${open[1]} » jamais refermé — ajoutez une ligne « ::: »`);
      pending.push({ block: { type: "callout", id: "", variant: variant as never, ...(title ? { title } : {}), md: trimBlankEdges(body.join("\n")) }, line: lineNo });
      i = closedAt === -1 ? lines.length : closedAt + 1;
      continue;
    }
    if (CALLOUT_CLOSE.test(line)) {
      err(lineNo, "callout.stray", "« ::: » sans encadré ouvert (ouvrez avec « :::tip Titre », « :::warning »…)");
      i++;
      continue;
    }

    pushMd(line, lineNo);
    i++;
  }
  flushMd();

  // Attribution des ids : explicites d'abord, puis `<type>-<ordinal du type>` en évitant les collisions.
  const used = new Map<string, number>();
  for (const p of pending) {
    if (!p.explicitId) continue;
    if (!ID_RE.test(p.explicitId)) continue;
    if (used.has(p.explicitId)) err(p.line, "block.id.duplicate", `id « ${p.explicitId} » déjà utilisé à la ligne ${used.get(p.explicitId)} de cette leçon`);
    else used.set(p.explicitId, p.line);
  }
  const counters: Record<string, number> = {};
  const blocks: ContentBlock[] = pending.map((p) => {
    const t = p.block.type;
    if (p.explicitId) return { ...p.block, id: p.explicitId } as ContentBlock;
    const prefix = ID_PREFIX[t] ?? t;
    let n = counters[t] ?? 0;
    let id: string;
    do {
      n++;
      id = `${prefix}-${n}`;
    } while (used.has(id));
    counters[t] = n;
    used.set(id, p.line);
    return { ...p.block, id } as ContentBlock;
  });

  return { meta, blocks, issues };
}
