/** Construction du contexte (texte) fourni au modèle à partir des leçons. Serveur uniquement pour `loadSourceLessons`. */
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { Block } from "@/lib/blocks/types";
import { newId } from "@/lib/ids";
import type { SourceLesson, SourceSpec } from "./types";


/** Texte brut (Markdown conservé) d'une liste de blocs, pour servir de contexte à un modèle. */
export function blocksToText(blocks: readonly Block[], opts: { hideSolutions?: boolean } = {}): string {
  const out: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case "markdown":
        out.push(b.md);
        break;
      case "callout":
        out.push(`> ${b.title ? `${b.title} : ` : ""}${b.md}`);
        break;
      case "code":
        out.push("```" + b.language + "\n" + b.code + "\n```");
        break;
      case "exercise":
        // Ni la solution ni les tests ne sont jamais inclus.
        out.push(`Exercice « ${b.title} » : ${b.instructions}`);
        break;
      case "flashcards":
        out.push(b.cards.map((c) => `- ${c.front} → ${c.back}`).join("\n"));
        break;
      case "accordion":
        out.push(
          b.items
            .filter((i) => !(opts.hideSolutions && /solution|corrig|r[ée]ponse/i.test(i.title)))
            .map((i) => `${i.title} : ${i.md}`)
            .join("\n"),
        );
        break;
      case "match":
        out.push(b.pairs.map(([l, r]) => `- ${l} ↔ ${r}`).join("\n"));
        break;
      case "parsons":
        out.push("```\n" + b.lines.join("\n") + "\n```");
        break;
      case "fill":
        out.push(b.text.replace(/\{\{([^}|]+)(?:\|[^}]*)?\}\}/g, "$1"));
        break;
      default:
        break;
    }
  }
  return out.join("\n\n").trim();
}

/** Assemble le texte des leçons en respectant un budget de caractères (réparti équitablement). */
export function lessonsToPrompt(lessons: readonly SourceLesson[], maxChars = 24_000): string {
  if (lessons.length === 0) return "";
  const per = Math.max(1200, Math.floor(maxChars / lessons.length));
  return lessons
    .map((l) => {
      const text = blocksToText(l.blocks);
      const body = text.length > per ? `${text.slice(0, per)}\n[…]` : text;
      return `### Leçon : ${l.title}${l.moduleTitle ? ` (module « ${l.moduleTitle} »)` : ""}\n${body}`;
    })
    .join("\n\n");
}

/** Charge les leçons d'une source ; ne renvoie que des leçons du cours demandé. */
export async function loadSourceLessons(courseId: string, spec: SourceSpec, opts: { publishedOnly?: boolean } = {}): Promise<SourceLesson[]> {
  if (spec.kind === "text") {
    const text = spec.text.trim().slice(0, 40_000);
    return text ? [{ id: "text", title: "Texte fourni", blocks: [{ id: newId(), type: "markdown", md: text }] }] : [];
  }
  const conditions = [eq(s.lessons.courseId, courseId)];
  if (opts.publishedOnly) conditions.push(eq(s.lessons.status, "published"));
  if (spec.kind === "module") conditions.push(eq(s.lessons.moduleId, spec.moduleId));
  if (spec.kind === "lessons") {
    if (spec.lessonIds.length === 0) return [];
    conditions.push(inArray(s.lessons.id, spec.lessonIds.slice(0, 100)));
  }
  const rows = await db
    .select({ id: s.lessons.id, title: s.lessons.title, blocks: s.lessons.blocks, moduleTitle: s.modules.title })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(and(...conditions))
    .orderBy(asc(s.modules.position), asc(s.lessons.position));
  return rows.map((r) => ({ id: r.id, title: r.title, moduleTitle: r.moduleTitle, blocks: Array.isArray(r.blocks) ? r.blocks : [] }));
}
