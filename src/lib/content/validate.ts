/**
 * Validation globale de content/ : agrège les problèmes de chaque fichier, ajoute les références croisées
 * (parcours → cours, parcours → école) et les avertissements de qualité (non bloquants).
 */
import { getPreset } from "../theme/presets";
import type { ContentBlock, ContentIssue, LoadedContent, LoadedCourse, LoadedLesson } from "./types";

export const MIN_LESSON_WORDS = 400;

const INTERACTIVE = new Set(["quiz", "exercise", "flashcards", "parsons", "match", "fill"]);

function stripCode(md: string): string {
  const out: string[] = [];
  let open: { char: string; len: number } | null = null;
  for (const line of md.split("\n")) {
    const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (open) {
      if (m && m[1][0] === open.char && m[1].length >= open.len && m[2].trim() === "") open = null;
    } else if (m) {
      open = { char: m[1][0], len: m[1].length };
    } else out.push(line);
  }
  return out.join("\n");
}

function blockText(b: ContentBlock): string {
  switch (b.type) {
    case "markdown":
    case "callout":
      return stripCode(b.md);
    case "accordion":
      return b.items.map((i) => `${i.title} ${stripCode(i.md)}`).join(" ");
    case "exercise":
      return b.instructions;
    case "fill":
      return `${b.instructions ?? ""} ${b.text}`;
    default:
      return "";
  }
}

export function countWords(blocks: ContentBlock[]): number {
  const text = blocks.map(blockText).join("\n");
  const cleaned = text.replace(/[#>*_`|\-:~[\]()!]/g, " ");
  return (cleaned.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []).length;
}

export function isInteractive(b: ContentBlock): boolean {
  return INTERACTIVE.has(b.type) || (b.type === "code" && b.runnable === true);
}

function lessonWarnings(l: LoadedLesson): ContentIssue[] {
  const out: ContentIssue[] = [];
  const warn = (code: string, message: string) => out.push({ level: "warning", file: l.file, line: 1, code, message });
  if (l.meta.duration === undefined) warn("quality.duration", "durée manquante (`duration:` en minutes dans le front matter)");
  if (l.meta.kind !== "quiz") {
    const words = countWords(l.blocks);
    if (words < MIN_LESSON_WORDS) warn("quality.words", `leçon courte : ${words} mots (objectif : au moins ${MIN_LESSON_WORDS})`);
  }
  if (!l.blocks.some(isInteractive)) warn("quality.interactive", "aucun bloc interactif (quiz, exercice, cartes, jeu, code exécutable)");
  return out;
}

export function courseQualityWarnings(c: LoadedCourse): ContentIssue[] {
  const out: ContentIssue[] = [];
  const all = c.modules.flatMap((m) => m.lessons);
  if (all.length > 0 && !all.some((l) => l.blocks.some((b) => b.type === "quiz"))) {
    out.push({ level: "warning", file: c.file, code: "quality.no-quiz", message: "le cours ne contient aucun quiz" });
  }
  for (const m of c.modules) {
    if (m.lessons.length === 1) out.push({ level: "warning", file: c.file, code: "quality.single-lesson-module", message: `le module « ${m.title} » ne contient qu'une leçon` });
  }
  for (const l of all) out.push(...lessonWarnings(l));
  return out;
}

export interface ValidateOptions {
  /** Ne valider qu'un cours (les parcours ne sont alors pas vérifiés). */
  course?: string;
}

export interface ValidationReport {
  issues: ContentIssue[];
  errors: ContentIssue[];
  warnings: ContentIssue[];
}

export function validateContent(content: LoadedContent, opts: ValidateOptions = {}): ValidationReport {
  const issues: ContentIssue[] = [...content.issues];
  const only = opts.course;

  if (only && !content.courses.some((c) => c.slug === only)) {
    issues.push({ level: "error", file: "content/courses", code: "course.unknown", message: `cours « ${only} » introuvable` });
  }

  for (const c of content.courses) {
    if (only && c.slug !== only) continue;
    issues.push(...c.issues, ...courseQualityWarnings(c));
  }

  if (!only) {
    const courseSlugs = new Map(content.courses.map((c) => [c.slug, c]));
    const schoolSlugs = new Set(content.schools.map((s) => s.slug));
    for (const s of content.schools) {
      issues.push(...s.issues);
      const preset = s.data?.theme?.preset;
      if (preset && !getPreset(preset)) {
        issues.push({ level: "error", file: s.file, code: "school.theme.preset", message: `theme.preset : préréglage « ${preset} » inconnu (voir src/lib/theme/presets.ts)` });
      }
    }
    for (const p of content.programs) {
      issues.push(...p.issues);
      if (!p.data) continue;
      if (p.data.school && !schoolSlugs.has(p.data.school)) {
        issues.push({ level: "error", file: p.file, line: p.refLines.school, code: "program.school", message: `school : l'école « ${p.data.school} » n'existe pas (fichier content/schools/${p.data.school}.yaml attendu)` });
      }
      const seen = new Map<string, string>();
      p.data.groups.forEach((g, gi) =>
        g.courses.forEach((ref, ci) => {
          const line = p.refLines[`${gi}.${ci}`];
          const where = `groups[${gi + 1}] « ${g.label} », cours ${ci + 1}`;
          const target = courseSlugs.get(ref.course);
          if (!target) {
            issues.push({ level: "error", file: p.file, line, code: "program.course", message: `${where} : le cours « ${ref.course} » n'existe pas dans content/courses/` });
          } else if (target.data?.status === "draft" && p.data?.status === "published") {
            issues.push({ level: "warning", file: p.file, line, code: "program.draft-course", message: `${where} : le cours « ${ref.course} » est en brouillon alors que le parcours est publié` });
          }
          if (seen.has(ref.course)) {
            issues.push({ level: "error", file: p.file, line, code: "program.course.duplicate", message: `${where} : le cours « ${ref.course} » est déjà dans le parcours (groupe « ${seen.get(ref.course)} »)` });
          }
          seen.set(ref.course, g.label);
        }),
      );
    }
  }

  return { issues, errors: issues.filter((i) => i.level === "error"), warnings: issues.filter((i) => i.level === "warning") };
}
