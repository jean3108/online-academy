/**
 * Import de content/ en base (idempotent). Utilisé par scripts/content-sync.ts et par la page d'administration.
 *
 * Principes :
 *  - les ids existants sont conservés (recherche par slug / clé) : la progression des étudiants n'est jamais cassée ;
 *  - un cours dont le `sourceHash` n'a pas changé est ignoré ; un cours modifié dans l'application (`appEditedAt`) n'est
 *    jamais écrasé sans `force` ;
 *  - tout est regroupé en `db.batch(...)` (une transaction et un aller-retour réseau par cours) : indispensable face à Turso en HTTP.
 */
import { createHash } from "node:crypto";
import { and, asc, eq, inArray, isNotNull, isNull, or } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { db as defaultDb, type DB } from "../../db";
import * as s from "../../db/schema";
import type { Block } from "../blocks/types";
import { newId } from "../ids";
import { loadAllContent } from "./load";
import { validateContent } from "./validate";
import type { ContentIssue, LoadedContent, LoadedCourse, LoadedProgram, LoadedSchool } from "./types";

export interface SyncOptions {
  /** Dossier content/ (défaut : `<cwd>/content`). */
  root?: string;
  /** Ré-importe tout et écrase aussi les cours modifiés dans l'application. */
  force?: boolean;
  /** Ne synchroniser qu'un cours (écoles et parcours ignorés). */
  course?: string;
  /** Calcule le plan sans rien écrire. */
  dryRun?: boolean;
  database?: DB;
  onProgress?: (message: string) => void;
}

export type SyncStatus = "created" | "updated" | "unchanged" | "skipped" | "error";
export interface SyncItem {
  kind: "school" | "course" | "program";
  slug: string;
  status: SyncStatus;
  reason?: string;
  /** Nombre de leçons / quiz / FAQ pour un cours. */
  stats?: { modules: number; lessons: number; quizzes: number; faqs: number; removedLessons: number; removedQuizzes: number };
}
export interface SyncSummary {
  items: SyncItem[];
  counts: Record<SyncStatus, number>;
  issues: ContentIssue[];
  /** Cours importés depuis des fichiers mais absents de content/ (conservés en base). */
  missingFromFiles: string[];
  batches: number;
  durationMs: number;
  dryRun: boolean;
}

type Batchable = [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]];

const sha = (...parts: string[]) => createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 32);
const chunk = <T,>(arr: T[], n: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export async function syncContent(options: SyncOptions = {}): Promise<SyncSummary> {
  const started = Date.now();
  const db = options.database ?? defaultDb;
  const log = options.onProgress ?? (() => undefined);
  const force = options.force === true;
  const dryRun = options.dryRun === true;
  const items: SyncItem[] = [];
  let batches = 0;

  const run = async (stmts: BatchItem<"sqlite">[]) => {
    if (stmts.length === 0 || dryRun) return;
    batches++;
    await db.batch(stmts as Batchable);
  };

  const content: LoadedContent = loadAllContent(options.root);
  const report = validateContent(content, { course: options.course });
  const failedCourses = new Set(content.courses.filter((c) => c.issues.some((i) => i.level === "error")).map((c) => c.slug));

  /* ------------------------------ Auteur par défaut ------------------------------ */
  const [fallbackAuthor] = await db
    .select({ id: s.users.id })
    .from(s.users)
    .where(or(eq(s.users.role, "teacher"), eq(s.users.role, "admin")))
    .orderBy(asc(s.users.createdAt))
    .limit(1);
  const authorEmails = [...new Set(content.courses.map((c) => c.data?.authorEmail?.trim().toLowerCase()).filter((e): e is string => !!e))];
  const authorByEmail = new Map<string, string>();
  for (const part of chunk(authorEmails, 200)) {
    const rows = await db.select({ id: s.users.id, email: s.users.email }).from(s.users).where(inArray(s.users.email, part));
    for (const r of rows) authorByEmail.set(r.email.toLowerCase(), r.id);
  }

  /* ---------------------------------- Écoles ---------------------------------- */
  if (!options.course) {
    await syncSchools(content.schools);
  }

  async function syncSchools(schools: LoadedSchool[]) {
    const valid = schools.filter((x) => x.data && !x.issues.some((i) => i.level === "error"));
    for (const bad of schools.filter((x) => !valid.includes(x))) items.push({ kind: "school", slug: bad.slug, status: "error", reason: "fichier invalide (voir les erreurs)" });
    if (valid.length === 0) return;
    const existing = await db.select().from(s.schools);
    const bySlug = new Map(existing.map((r) => [r.slug, r]));
    const stmts: BatchItem<"sqlite">[] = [];
    for (const sc of valid) {
      const d = sc.data!;
      const values = {
        name: d.name,
        shortName: d.shortName ?? null,
        kind: d.kind ?? null,
        sector: d.sector ?? null,
        city: d.city ?? null,
        website: d.website ?? null,
        logoUrl: d.logoUrl ?? null,
        tagline: d.tagline ?? null,
        description: d.description ?? null,
        theme: d.theme ?? null,
        researchRef: d.researchRef ?? null,
        isPublic: d.isPublic,
      };
      const row = bySlug.get(sc.slug);
      if (!row) {
        stmts.push(db.insert(s.schools).values({ id: newId(), slug: sc.slug, ...values, source: "file" }));
        items.push({ kind: "school", slug: sc.slug, status: "created" });
        continue;
      }
      if (row.source !== "file" && !force) {
        items.push({ kind: "school", slug: sc.slug, status: "skipped", reason: "école créée dans l'application (utilisez --force pour l'écraser)" });
        continue;
      }
      const unchanged = row.source === "file" && (Object.keys(values) as (keyof typeof values)[]).every((k) => same(row[k], values[k]));
      if (unchanged) {
        items.push({ kind: "school", slug: sc.slug, status: "unchanged" });
        continue;
      }
      stmts.push(db.update(s.schools).set({ ...values, source: "file", updatedAt: new Date() }).where(eq(s.schools.id, row.id)));
      items.push({ kind: "school", slug: sc.slug, status: "updated" });
    }
    await run(stmts);
  }

  /* ----------------------------------- Cours ----------------------------------- */
  const targets = content.courses.filter((c) => !options.course || c.slug === options.course);
  const toProcess: LoadedCourse[] = [];
  for (const c of targets) {
    if (failedCourses.has(c.slug) || !c.data) {
      items.push({ kind: "course", slug: c.slug, status: "error", reason: "erreurs de validation (voir la liste)" });
    } else toProcess.push(c);
  }

  const existingCourses = new Map<string, typeof s.courses.$inferSelect>();
  for (const part of chunk(toProcess.map((c) => c.slug), 200)) {
    for (const r of await db.select().from(s.courses).where(inArray(s.courses.slug, part))) existingCourses.set(r.slug, r);
  }

  const todo: LoadedCourse[] = [];
  for (const c of toProcess) {
    const row = existingCourses.get(c.slug);
    if (!row) todo.push(c);
    else if (!force && row.appEditedAt) {
      items.push({ kind: "course", slug: c.slug, status: "skipped", reason: "modifié dans l'application (utilisez --force pour écraser)" });
    } else if (!force && row.source !== "file") {
      items.push({ kind: "course", slug: c.slug, status: "skipped", reason: "cours créé dans l'application avec le même slug (utilisez --force pour le remplacer)" });
    } else if (!force && row.sourceHash === c.hash) {
      items.push({ kind: "course", slug: c.slug, status: "unchanged" });
    } else todo.push(c);
  }

  // Éléments enfants existants des cours à mettre à jour (requêtes groupées)
  const existingIds = todo.map((c) => existingCourses.get(c.slug)?.id).filter((x): x is string => !!x);
  const kids = {
    modules: new Map<string, { id: string; position: number }[]>(),
    lessons: new Map<string, { id: string; slug: string }[]>(),
    quizzes: new Map<string, { id: string; key: string }[]>(),
    faqs: new Map<string, { id: string; question: string }[]>(),
  };
  const push = <T,>(m: Map<string, T[]>, k: string, v: T) => (m.get(k) ?? m.set(k, []).get(k)!).push(v);
  for (const part of chunk(existingIds, 100)) {
    for (const r of await db.select({ id: s.modules.id, courseId: s.modules.courseId, position: s.modules.position }).from(s.modules).where(inArray(s.modules.courseId, part)).orderBy(asc(s.modules.position))) push(kids.modules, r.courseId, r);
    for (const r of await db.select({ id: s.lessons.id, courseId: s.lessons.courseId, slug: s.lessons.slug }).from(s.lessons).where(inArray(s.lessons.courseId, part))) push(kids.lessons, r.courseId, r);
    for (const r of await db.select({ id: s.quizzes.id, courseId: s.quizzes.courseId, key: s.quizzes.key }).from(s.quizzes).where(and(inArray(s.quizzes.courseId, part), isNotNull(s.quizzes.key)))) push(kids.quizzes, r.courseId, { id: r.id, key: r.key! });
    for (const r of await db.select({ id: s.faqs.id, courseId: s.faqs.courseId, question: s.faqs.question }).from(s.faqs).where(and(inArray(s.faqs.courseId, part), isNull(s.faqs.sourceQuestionId)))) push(kids.faqs, r.courseId!, r);
  }

  for (const c of todo) {
    const data = c.data!;
    const row = existingCourses.get(c.slug);
    const courseId = row?.id ?? newId();
    const now = new Date();
    const email = data.authorEmail?.trim().toLowerCase();
    const emailAuthor = email ? authorByEmail.get(email) : undefined;
    const authorId = emailAuthor ?? row?.authorId ?? fallbackAuthor?.id ?? null;
    const stmts: BatchItem<"sqlite">[] = [];

    const courseValues = {
      title: data.title,
      subtitle: data.subtitle ?? null,
      description: data.description ?? null,
      level: data.level,
      durationHours: data.durationHours ?? null,
      category: data.category ?? null,
      emoji: data.emoji ?? null,
      coverUrl: data.coverUrl ?? null,
      tags: data.tags,
      objectives: data.objectives,
      prerequisites: data.prerequisites,
      status: data.status,
      authorId,
      source: "file" as const,
      sourceHash: c.hash,
      appEditedAt: null,
      updatedAt: now,
    };
    if (row) {
      stmts.push(db.update(s.courses).set({ ...courseValues, publishedAt: data.status === "published" ? (row.publishedAt ?? now) : row.publishedAt }).where(eq(s.courses.id, courseId)));
    } else {
      stmts.push(db.insert(s.courses).values({ id: courseId, slug: c.slug, ...courseValues, publishedAt: data.status === "published" ? now : null }));
    }

    // Modules : réutilisés par position
    const oldModules = kids.modules.get(courseId) ?? [];
    const newModules: (typeof s.modules.$inferInsert)[] = [];
    const moduleIds: string[] = [];
    c.modules.forEach((m, i) => {
      const old = oldModules[i];
      const id = old?.id ?? newId();
      moduleIds.push(id);
      const vals = { title: m.title, description: m.description ?? null, position: i };
      if (old) stmts.push(db.update(s.modules).set(vals).where(eq(s.modules.id, id)));
      else newModules.push({ id, courseId, ...vals });
    });
    for (const part of chunk(newModules, 50)) stmts.push(db.insert(s.modules).values(part));
    const staleModules = oldModules.slice(c.modules.length).map((m) => m.id);

    // Leçons : réutilisées par slug
    const oldLessons = new Map((kids.lessons.get(courseId) ?? []).map((l) => [l.slug, l.id]));
    const oldQuizzes = new Map((kids.quizzes.get(courseId) ?? []).map((q) => [q.key, q.id]));
    const lessonIds = new Map<string, string>();
    const newLessons: (typeof s.lessons.$inferInsert)[] = [];
    const newQuizzes: (typeof s.quizzes.$inferInsert)[] = [];
    const quizUpdates: BatchItem<"sqlite">[] = [];
    const keptQuizKeys = new Set<string>();
    const lessonStmts: BatchItem<"sqlite">[] = [];
    c.modules.forEach((m, mi) => {
      m.lessons.forEach((l, li) => {
        const old = oldLessons.get(l.slug);
        const lessonId = old ?? newId();
        lessonIds.set(l.slug, lessonId);
        const blocks: Block[] = l.blocks.map((b) => {
          if (b.type !== "quiz") return b;
          const key = `${c.slug}:${l.slug}:${b.id}`;
          keptQuizKeys.add(key);
          const existingQuizId = oldQuizzes.get(key);
          const quizId = existingQuizId ?? newId();
          const qv = {
            title: b.quiz.title,
            description: b.quiz.description ?? null,
            kind: b.quiz.kind,
            questions: b.quiz.questions,
            settings: b.quiz.settings,
            status: "published" as const,
            updatedAt: now,
          };
          if (existingQuizId) quizUpdates.push(db.update(s.quizzes).set({ ...qv, courseId, lessonId }).where(eq(s.quizzes.id, quizId)));
          else newQuizzes.push({ id: quizId, courseId, lessonId, key, ...qv, aiGenerated: false, createdBy: authorId });
          return { type: "quiz", id: b.id, quizId };
        });
        const vals = {
          moduleId: moduleIds[mi],
          title: l.meta.title,
          summary: l.meta.summary ?? null,
          kind: l.meta.kind,
          durationMinutes: l.meta.duration ?? null,
          position: li,
          blocks,
          isPreview: l.meta.preview,
          status: l.meta.status,
        };
        if (old) lessonStmts.push(db.update(s.lessons).set({ ...vals, updatedAt: now }).where(eq(s.lessons.id, lessonId)));
        else newLessons.push({ id: lessonId, courseId, slug: l.slug, ...vals });
      });
    });
    stmts.push(...lessonStmts);
    for (const part of chunk(newLessons, 20)) stmts.push(db.insert(s.lessons).values(part));
    stmts.push(...quizUpdates);
    for (const part of chunk(newQuizzes, 20)) stmts.push(db.insert(s.quizzes).values(part));

    const staleQuizIds = [...oldQuizzes].filter(([k]) => !keptQuizKeys.has(k)).map(([, id]) => id);
    const staleLessonIds = [...oldLessons].filter(([slug]) => !lessonIds.has(slug)).map(([, id]) => id);
    if (staleQuizIds.length) stmts.push(db.delete(s.quizzes).where(inArray(s.quizzes.id, staleQuizIds)));
    if (staleLessonIds.length) stmts.push(db.delete(s.lessons).where(inArray(s.lessons.id, staleLessonIds)));
    if (staleModules.length) stmts.push(db.delete(s.modules).where(inArray(s.modules.id, staleModules)));

    // FAQ : appariées par texte de question
    const oldFaqs = [...(kids.faqs.get(courseId) ?? [])];
    const newFaqs: (typeof s.faqs.$inferInsert)[] = [];
    const usedFaq = new Set<string>();
    data.faq.forEach((f, i) => {
      const idx = oldFaqs.findIndex((o) => !usedFaq.has(o.id) && o.question === f.q);
      const vals = { question: f.q, answer: f.a, position: i, lessonId: f.lesson ? (lessonIds.get(f.lesson) ?? null) : null };
      if (idx >= 0) {
        usedFaq.add(oldFaqs[idx].id);
        stmts.push(db.update(s.faqs).set({ ...vals, updatedAt: now }).where(eq(s.faqs.id, oldFaqs[idx].id)));
      } else newFaqs.push({ id: newId(), courseId, ...vals });
    });
    for (const part of chunk(newFaqs, 50)) stmts.push(db.insert(s.faqs).values(part));
    const staleFaqs = oldFaqs.filter((o) => !usedFaq.has(o.id)).map((o) => o.id);
    if (staleFaqs.length) stmts.push(db.delete(s.faqs).where(inArray(s.faqs.id, staleFaqs)));

    try {
      await run(stmts);
      items.push({
        kind: "course",
        slug: c.slug,
        status: row ? "updated" : "created",
        reason: email && !emailAuthor ? `authorEmail « ${email} » ne correspond à aucun utilisateur` : undefined,
        stats: { modules: c.modules.length, lessons: lessonIds.size, quizzes: keptQuizKeys.size, faqs: data.faq.length, removedLessons: staleLessonIds.length, removedQuizzes: staleQuizIds.length },
      });
      log(`cours ${c.slug} : ${row ? "mis à jour" : "créé"}`);
    } catch (err) {
      items.push({ kind: "course", slug: c.slug, status: "error", reason: `échec de l'écriture en base : ${err instanceof Error ? err.message : String(err)}` });
    }
  }

  /* ---------------------------------- Parcours ---------------------------------- */
  let missingFromFiles: string[] = [];
  if (!options.course) {
    await syncPrograms(content.programs);
    const fileCourses = await db.select({ slug: s.courses.slug }).from(s.courses).where(eq(s.courses.source, "file"));
    const known = new Set(content.courses.map((c) => c.slug));
    missingFromFiles = fileCourses.map((r) => r.slug).filter((slug) => !known.has(slug));
  }

  async function syncPrograms(programs: LoadedProgram[]) {
    const valid = programs.filter((p) => p.data && !p.issues.some((i) => i.level === "error"));
    for (const bad of programs.filter((p) => !valid.includes(p))) items.push({ kind: "program", slug: bad.slug, status: "error", reason: "fichier invalide (voir les erreurs)" });
    if (valid.length === 0) return;
    const refSlugs = [...new Set(valid.flatMap((p) => p.data!.groups.flatMap((g) => g.courses.map((c) => c.course))))];
    const courseId = new Map<string, string>();
    for (const part of chunk(refSlugs, 200)) for (const r of await db.select({ id: s.courses.id, slug: s.courses.slug }).from(s.courses).where(inArray(s.courses.slug, part))) courseId.set(r.slug, r.id);
    const schoolId = new Map((await db.select({ id: s.schools.id, slug: s.schools.slug }).from(s.schools)).map((r) => [r.slug, r.id]));
    const existing = new Map((await db.select().from(s.programs).where(inArray(s.programs.slug, valid.map((p) => p.slug)))).map((r) => [r.slug, r]));

    let stmts: BatchItem<"sqlite">[] = [];
    const flush = async () => {
      await run(stmts);
      stmts = [];
    };
    for (const p of valid) {
      const d = p.data!;
      const missing = d.groups.flatMap((g) => g.courses.map((c) => c.course)).filter((slug) => !courseId.has(slug));
      if (missing.length) {
        items.push({ kind: "program", slug: p.slug, status: "error", reason: `cours absents de la base : ${[...new Set(missing)].join(", ")}` });
        continue;
      }
      const sid = d.school ? schoolId.get(d.school) : undefined;
      if (d.school && !sid) {
        items.push({ kind: "program", slug: p.slug, status: "error", reason: `école « ${d.school} » absente de la base` });
        continue;
      }
      const sig = sha(p.hash, sid ?? "", ...d.groups.flatMap((g) => g.courses.map((c) => courseId.get(c.course)!)));
      const row = existing.get(p.slug);
      if (row && !force && row.source !== "file") {
        items.push({ kind: "program", slug: p.slug, status: "skipped", reason: "parcours créé dans l'application (utilisez --force pour l'écraser)" });
        continue;
      }
      if (row && !force && row.sourceHash === sig) {
        items.push({ kind: "program", slug: p.slug, status: "unchanged" });
        continue;
      }
      const id = row?.id ?? newId();
      const vals = {
        title: d.title,
        subtitle: d.subtitle ?? null,
        description: d.description ?? null,
        level: d.level ?? null,
        officialTitle: d.officialTitle ?? null,
        durationHours: d.durationHours ?? null,
        emoji: d.emoji ?? null,
        coverUrl: d.coverUrl ?? null,
        outcomes: d.outcomes,
        tags: d.tags,
        schoolId: sid ?? null,
        status: d.status,
        source: "file" as const,
        sourceHash: sig,
      };
      if (row) {
        stmts.push(db.update(s.programs).set({ ...vals, updatedAt: new Date() }).where(eq(s.programs.id, id)));
        stmts.push(db.delete(s.programCourses).where(eq(s.programCourses.programId, id)));
      } else stmts.push(db.insert(s.programs).values({ id, slug: p.slug, ...vals, createdBy: fallbackAuthor?.id ?? null }));
      const links: (typeof s.programCourses.$inferInsert)[] = [];
      let pos = 0;
      for (const g of d.groups) for (const ref of g.courses) links.push({ programId: id, courseId: courseId.get(ref.course)!, position: pos++, groupLabel: g.label, labelOverride: ref.label ?? null, isRequired: ref.required, note: ref.note ?? null });
      for (const part of chunk(links, 50)) stmts.push(db.insert(s.programCourses).values(part));
      items.push({ kind: "program", slug: p.slug, status: row ? "updated" : "created" });
      if (stmts.length > 150) await flush();
    }
    await flush();
  }

  const counts: Record<SyncStatus, number> = { created: 0, updated: 0, unchanged: 0, skipped: 0, error: 0 };
  for (const it of items) counts[it.status]++;
  return { items, counts, issues: report.issues, missingFromFiles, batches, durationMs: Date.now() - started, dryRun };
}
