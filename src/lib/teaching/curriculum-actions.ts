"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq, max } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { newId, slugify } from "@/lib/ids";
import { ActionError, batch, courseOrThrow, run, touchCourse, touchCourseStmt, type ActionResult } from "./access";
import { lessonKindField } from "./schemas";

function refresh(courseId: string) {
  revalidatePath(`/enseignant/cours/${courseId}/programme`);
}

async function uniqueLessonSlug(courseId: string, title: string): Promise<string> {
  const root = slugify(title) || "lecon";
  const rows = await db.select({ slug: s.lessons.slug }).from(s.lessons).where(eq(s.lessons.courseId, courseId));
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(root)) return root;
  for (let i = 2; i < 500; i++) {
    const c = `${root.slice(0, 74)}-${i}`;
    if (!taken.has(c)) return c;
  }
  return `${root.slice(0, 66)}-${newId().slice(0, 8)}`;
}

const titleField = z.string().trim().min(2, "Le titre est trop court.").max(160, "Le titre est trop long (160 caractères maximum).");

export async function addModuleAction(courseId: string, title: string): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const t = titleField.parse(title);
    const [m] = await db.select({ v: max(s.modules.position) }).from(s.modules).where(eq(s.modules.courseId, courseId));
    const id = newId();
    await db.insert(s.modules).values({ id, courseId, title: t, position: (m?.v ?? -1) + 1 });
    await touchCourse(course);
    refresh(courseId);
    return { id };
  });
}

export async function renameModuleAction(courseId: string, moduleId: string, title: string): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const t = titleField.parse(title);
    const res = await db.update(s.modules).set({ title: t }).where(and(eq(s.modules.id, moduleId), eq(s.modules.courseId, courseId)));
    if (!res.rowsAffected) throw new ActionError("Module introuvable.");
    await touchCourse(course);
    refresh(courseId);
    return {};
  });
}

/** Supprime un module ; ses leçons sont supprimées avec lui (cascade). */
export async function deleteModuleAction(courseId: string, moduleId: string): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const [mod] = await db.select().from(s.modules).where(and(eq(s.modules.id, moduleId), eq(s.modules.courseId, courseId))).limit(1);
    if (!mod) throw new ActionError("Module introuvable.");
    await db.delete(s.modules).where(eq(s.modules.id, moduleId));
    await touchCourse(course);
    refresh(courseId);
    return {};
  });
}

export async function addLessonAction(
  courseId: string,
  moduleId: string,
  input: { title: string; kind?: string },
): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const title = titleField.parse(input.title);
    const kind = lessonKindField.parse(input.kind ?? "lesson");
    const [mod] = await db.select({ id: s.modules.id }).from(s.modules).where(and(eq(s.modules.id, moduleId), eq(s.modules.courseId, courseId))).limit(1);
    if (!mod) throw new ActionError("Module introuvable.");
    const [m] = await db.select({ v: max(s.lessons.position) }).from(s.lessons).where(eq(s.lessons.moduleId, moduleId));
    const id = newId();
    await db.insert(s.lessons).values({
      id,
      courseId,
      moduleId,
      slug: await uniqueLessonSlug(courseId, title),
      title,
      kind,
      position: (m?.v ?? -1) + 1,
      blocks: [],
      status: "draft",
    });
    await touchCourse(course);
    refresh(courseId);
    return { id };
  });
}

export async function duplicateLessonAction(courseId: string, lessonId: string): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const [lesson] = await db.select().from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId))).limit(1);
    if (!lesson) throw new ActionError("Leçon introuvable.");
    const siblings = await db
      .select({ id: s.lessons.id, position: s.lessons.position })
      .from(s.lessons)
      .where(eq(s.lessons.moduleId, lesson.moduleId))
      .orderBy(asc(s.lessons.position));
    const id = newId();
    const slug = await uniqueLessonSlug(courseId, `${lesson.slug}-copie`);
    const stmts = [
      db.insert(s.lessons).values({
        ...lesson,
        id,
        slug,
        title: `${lesson.title} (copie)`,
        status: "draft",
        position: lesson.position + 1,
        blocks: lesson.blocks.map((b) => ({ ...b, id: newId() })),
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      ...siblings.filter((x) => x.position > lesson.position).map((x) => db.update(s.lessons).set({ position: x.position + 1 }).where(eq(s.lessons.id, x.id))),
      touchCourseStmt(course),
    ];
    await batch(stmts);
    refresh(courseId);
    return { id };
  });
}

export async function deleteLessonAction(courseId: string, lessonId: string): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const res = await db.delete(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId)));
    if (!res.rowsAffected) throw new ActionError("Leçon introuvable.");
    await touchCourse(course);
    refresh(courseId);
    return {};
  });
}

/** Bascule rapide de l'aperçu gratuit ou du statut d'une leçon depuis le programme. */
export async function setLessonFlagsAction(
  courseId: string,
  lessonId: string,
  flags: { isPreview?: boolean; status?: "draft" | "published" },
): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const patch = z
      .object({ isPreview: z.boolean().optional(), status: z.enum(["draft", "published"]).optional() })
      .parse(flags);
    if (!Object.keys(patch).length) return {};
    const res = await db.update(s.lessons).set(patch).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId)));
    if (!res.rowsAffected) throw new ActionError("Leçon introuvable.");
    await touchCourse(course);
    refresh(courseId);
    return {};
  });
}

const layoutSchema = z.array(z.object({ id: z.string().min(1), lessonIds: z.array(z.string().min(1)) })).max(200);

/**
 * Enregistre l'ordre complet du programme : ordre des modules, et pour chacun l'ordre de ses leçons
 * (une leçon peut changer de module). Les identifiants sont vérifiés : ils doivent appartenir au cours.
 */
export async function saveCurriculumLayoutAction(courseId: string, layout: { id: string; lessonIds: string[] }[]): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const data = layoutSchema.parse(layout);
    const [mods, less] = await Promise.all([
      db.select({ id: s.modules.id }).from(s.modules).where(eq(s.modules.courseId, courseId)),
      db.select({ id: s.lessons.id }).from(s.lessons).where(eq(s.lessons.courseId, courseId)),
    ]);
    const modIds = new Set(mods.map((m) => m.id));
    const lessonIds = new Set(less.map((l) => l.id));
    const seenLessons = new Set<string>();
    for (const m of data) {
      if (!modIds.has(m.id)) throw new ActionError("Module inconnu dans cet ordre.");
      for (const lid of m.lessonIds) {
        if (!lessonIds.has(lid) || seenLessons.has(lid)) throw new ActionError("Leçon inconnue ou en double dans cet ordre.");
        seenLessons.add(lid);
      }
    }
    if (data.length !== modIds.size || seenLessons.size !== lessonIds.size) throw new ActionError("L'ordre est incomplet : rechargez la page puis réessayez.");
    const stmts = [
      ...data.map((m, i) => db.update(s.modules).set({ position: i }).where(eq(s.modules.id, m.id))),
      ...data.flatMap((m) => m.lessonIds.map((lid, j) => db.update(s.lessons).set({ moduleId: m.id, position: j }).where(eq(s.lessons.id, lid)))),
      touchCourseStmt(course),
    ];
    await batch(stmts);
    refresh(courseId);
    return {};
  });
}
