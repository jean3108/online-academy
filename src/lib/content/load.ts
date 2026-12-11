/**
 * Lecture du dossier content/ : écoles, parcours, cours (course.yaml + lessons/*.md).
 * Chaque loader renvoie des données partielles + des `issues` ; il ne lève jamais pour un contenu invalide.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parseLesson } from "./parse";
import { courseSchema, programSchema, schoolSchema, SLUG_RE } from "./schemas";
import {
  PIPELINE_VERSION,
  type ContentIssue,
  type CourseData,
  type LoadedContent,
  type LoadedCourse,
  type LoadedLesson,
  type LoadedModule,
  type LoadedProgram,
  type LoadedSchool,
  type ProgramData,
  type SchoolData,
} from "./types";
import { parseWith, readYaml } from "./yaml";

export function defaultContentRoot(): string {
  return path.resolve(process.cwd(), "content");
}

/** Chemin lisible : relatif au dossier courant, séparateurs `/`. */
export function displayPath(abs: string): string {
  const rel = path.relative(process.cwd(), abs);
  return (rel.startsWith("..") ? abs : rel).split(path.sep).join("/");
}

export function lessonSlugFromFileName(fileName: string): string {
  return fileName.replace(/^\d+[-_]/, "");
}

const sha = (...parts: string[]) => createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 32);
const normalizeNl = (s: string) => s.replace(/^﻿/, "").replace(/\r\n?/g, "\n");

function readText(abs: string): string | null {
  try {
    return normalizeNl(readFileSync(abs, "utf8"));
  } catch {
    return null;
  }
}

function listDir(abs: string): string[] {
  try {
    return readdirSync(abs).sort((a, b) => a.localeCompare(b, "en"));
  } catch {
    return [];
  }
}

function isDir(abs: string): boolean {
  try {
    return statSync(abs).isDirectory();
  } catch {
    return false;
  }
}

/* --------------------------------- Cours --------------------------------- */

export function loadCourse(dir: string): LoadedCourse {
  const abs = path.resolve(dir);
  const slug = path.basename(abs);
  const yamlPath = path.join(abs, "course.yaml");
  const file = displayPath(yamlPath);
  const issues: ContentIssue[] = [];
  const result: LoadedCourse = { slug, file, dir: abs, data: null, modules: [], orphanLessons: [], hash: "", issues };

  if (!SLUG_RE.test(slug)) {
    issues.push({ level: "error", file: displayPath(abs), code: "course.slug", message: `nom de dossier « ${slug} » invalide : minuscules, chiffres et tirets uniquement (ex. python-debutant)` });
  }
  const raw = readText(yamlPath);
  if (raw === null) {
    issues.push({ level: "error", file, code: "course.missing", message: "course.yaml introuvable" });
    return result;
  }
  const yctx = { file };
  const src = readYaml(raw, yctx);
  issues.push(...src.issues);
  if (src.issues.length > 0) return result;
  const parsed = parseWith(courseSchema, src.value, src, yctx, "course.schema");
  issues.push(...parsed.issues);
  if (!parsed.data) return result;
  const data = parsed.data as CourseData;
  result.data = data;

  const lessonsDir = path.join(abs, "lessons");
  const present = listDir(lessonsDir).filter((f) => f.endsWith(".md"));
  const presentNames = new Set(present.map((f) => f.slice(0, -3)));
  const referenced = new Set<string>();
  const slugs = new Map<string, string>();
  const hashParts: string[] = [String(PIPELINE_VERSION), raw];

  data.modules.forEach((mod, mi) => {
    const loadedMod: LoadedModule = { title: mod.title, description: mod.description, lessons: [] };
    if (mod.lessons.length === 0) {
      issues.push({ level: "error", file, line: src.lineOf(["modules", mi]), code: "course.module.empty", message: `modules[${mi + 1}] « ${mod.title} » : aucune leçon listée` });
    }
    mod.lessons.forEach((name, li) => {
      const line = src.lineOf(["modules", mi, "lessons", li]);
      const fileName = name.replace(/\.md$/, "");
      if (referenced.has(fileName)) {
        issues.push({ level: "error", file, line, code: "course.lesson.duplicate", message: `leçon « ${fileName} » listée deux fois` });
        return;
      }
      referenced.add(fileName);
      if (!presentNames.has(fileName)) {
        issues.push({ level: "error", file, line, code: "course.lesson.missing", message: `leçon « ${fileName} » introuvable : le fichier ${displayPath(path.join(lessonsDir, fileName + ".md"))} n'existe pas` });
        return;
      }
      const lessonSlug = lessonSlugFromFileName(fileName);
      if (!SLUG_RE.test(lessonSlug)) {
        issues.push({ level: "error", file, line, code: "lesson.slug", message: `nom de fichier « ${fileName} » invalide : minuscules, chiffres et tirets (préfixe numérique optionnel : 01-introduction)` });
        return;
      }
      if (slugs.has(lessonSlug)) {
        issues.push({ level: "error", file, line, code: "lesson.slug.duplicate", message: `slug de leçon « ${lessonSlug} » en double (« ${slugs.get(lessonSlug)} » et « ${fileName} ») — le préfixe numérique ne fait pas partie du slug` });
        return;
      }
      slugs.set(lessonSlug, fileName);
      const lessonAbs = path.join(lessonsDir, fileName + ".md");
      const text = readText(lessonAbs) ?? "";
      hashParts.push(fileName, text);
      const lessonFile = displayPath(lessonAbs);
      const res = parseLesson(text, { file: lessonFile });
      issues.push(...res.issues);
      if (!res.meta) return;
      const lesson: LoadedLesson = { slug: lessonSlug, fileName, file: lessonFile, meta: res.meta, blocks: res.blocks };
      loadedMod.lessons.push(lesson);
    });
    result.modules.push(loadedMod);
  });

  result.orphanLessons = [...presentNames].filter((n) => !referenced.has(n));
  for (const name of result.orphanLessons) {
    issues.push({ level: "warning", file: displayPath(path.join(lessonsDir, name + ".md")), code: "course.lesson.orphan", message: `leçon non référencée dans course.yaml (modules[].lessons) : elle ne sera pas importée` });
  }

  // FAQ : rattachement à une leçon existante
  data.faq.forEach((f, fi) => {
    if (f.lesson && !slugs.has(f.lesson)) {
      issues.push({ level: "error", file, line: src.lineOf(["faq", fi, "lesson"]), code: "course.faq.lesson", message: `faq[${fi + 1}].lesson : leçon « ${f.lesson} » inconnue (utilisez le slug, sans préfixe numérique)` });
    }
  });

  result.hash = sha(...hashParts);
  return result;
}

/* --------------------------------- École --------------------------------- */

export function loadSchool(abs: string): LoadedSchool {
  const slug = path.basename(abs).replace(/\.ya?ml$/, "");
  const file = displayPath(abs);
  const issues: ContentIssue[] = [];
  const out: LoadedSchool = { slug, file, data: null, hash: "", issues };
  if (!SLUG_RE.test(slug)) issues.push({ level: "error", file, code: "school.slug", message: `nom de fichier « ${slug} » invalide : minuscules, chiffres et tirets` });
  const raw = readText(abs);
  if (raw === null) {
    issues.push({ level: "error", file, code: "school.missing", message: "fichier illisible" });
    return out;
  }
  const src = readYaml(raw, { file });
  issues.push(...src.issues);
  if (src.issues.length > 0) return out;
  const parsed = parseWith(schoolSchema, src.value, src, { file }, "school.schema");
  issues.push(...parsed.issues);
  if (parsed.data) {
    out.data = parsed.data as SchoolData;
    out.hash = sha(String(PIPELINE_VERSION), raw);
  }
  return out;
}

/* -------------------------------- Parcours -------------------------------- */

export function loadProgram(abs: string): LoadedProgram {
  const slug = path.basename(abs).replace(/\.ya?ml$/, "");
  const file = displayPath(abs);
  const issues: ContentIssue[] = [];
  const out: LoadedProgram = { slug, file, data: null, hash: "", issues, refLines: {} };
  if (!SLUG_RE.test(slug)) issues.push({ level: "error", file, code: "program.slug", message: `nom de fichier « ${slug} » invalide : minuscules, chiffres et tirets` });
  const raw = readText(abs);
  if (raw === null) {
    issues.push({ level: "error", file, code: "program.missing", message: "fichier illisible" });
    return out;
  }
  const src = readYaml(raw, { file });
  issues.push(...src.issues);
  if (src.issues.length > 0) return out;
  const parsed = parseWith(programSchema, src.value, src, { file }, "program.schema");
  issues.push(...parsed.issues);
  if (parsed.data) {
    const data = parsed.data as ProgramData;
    out.data = data;
    out.hash = sha(String(PIPELINE_VERSION), raw);
    data.groups.forEach((g, gi) => {
      g.courses.forEach((_c, ci) => {
        out.refLines[`${gi}.${ci}`] = src.lineOf(["groups", gi, "courses", ci, "course"]);
      });
    });
    out.refLines.school = src.lineOf(["school"]);
  }
  return out;
}

/* ---------------------------------- Tout ---------------------------------- */

export function loadAllContent(root: string = defaultContentRoot()): LoadedContent {
  const absRoot = path.resolve(root);
  const issues: ContentIssue[] = [];
  const content: LoadedContent = { root: absRoot, schools: [], programs: [], courses: [], issues };
  if (!isDir(absRoot)) {
    issues.push({ level: "error", file: displayPath(absRoot), code: "content.root", message: "dossier de contenu introuvable" });
    return content;
  }
  const yamls = (dirAbs: string) => listDir(dirAbs).filter((f) => /\.ya?ml$/.test(f)).map((f) => path.join(dirAbs, f));
  for (const f of yamls(path.join(absRoot, "schools"))) content.schools.push(loadSchool(f));
  for (const f of yamls(path.join(absRoot, "programs"))) content.programs.push(loadProgram(f));
  const coursesDir = path.join(absRoot, "courses");
  for (const name of listDir(coursesDir)) {
    const dir = path.join(coursesDir, name);
    if (!isDir(dir)) {
      if (!name.startsWith(".")) issues.push({ level: "warning", file: displayPath(dir), code: "content.stray", message: "fichier inattendu dans content/courses/ (seuls les dossiers de cours sont lus)" });
      continue;
    }
    if (name.startsWith(".") || name.startsWith("_")) continue;
    if (!existsSync(path.join(dir, "course.yaml"))) {
      issues.push({ level: "error", file: displayPath(dir), code: "course.missing", message: "dossier de cours sans course.yaml" });
      continue;
    }
    content.courses.push(loadCourse(dir));
  }
  return content;
}
