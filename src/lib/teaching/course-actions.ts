"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { newId, slugify } from "@/lib/ids";
import { ActionError, batch, audit, courseOrThrow, run, teacherOrThrow, touchCourse, type ActionResult } from "./access";
import { courseInfoSchema, levelField, type CourseInfoInput } from "./schemas";
import { getPublishChecks } from "./publish";

async function uniqueCourseSlug(base: string): Promise<string> {
  const root = slugify(base) || "cours";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root.slice(0, 74)}-${i + 1}`;
    const [hit] = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.slug, candidate)).limit(1);
    if (!hit) return candidate;
  }
  return `${root.slice(0, 66)}-${newId().slice(0, 8)}`;
}

const createSchema = z.object({
  title: z.string().trim().min(3, "Le titre doit contenir au moins 3 caractères.").max(120, "Le titre est trop long."),
  level: levelField.default("debutant"),
  emoji: z.string().trim().max(8).optional(),
  category: z.string().trim().max(60).optional(),
});

/** Crée un cours brouillon avec un premier module, puis redirige vers son programme. */
export async function createCourseAction(input: { title: string; level?: string; emoji?: string; category?: string }): Promise<ActionResult<{ id: string }>> {
  const result = await run(async () => {
    const user = await teacherOrThrow();
    const data = createSchema.parse(input);
    const id = newId();
    const slug = await uniqueCourseSlug(data.title);
    await batch([
      db.insert(s.courses).values({
        id,
        slug,
        title: data.title,
        level: data.level,
        emoji: data.emoji || null,
        category: data.category || null,
        authorId: user.id,
        status: "draft",
        source: "app",
      }),
      db.insert(s.modules).values({ id: newId(), courseId: id, title: "Module 1", position: 0 }),
    ]);
    await audit(user.id, "course.create", "course", id);
    revalidatePath("/enseignant/cours");
    return { id };
  });
  if (result.ok) redirect(`/enseignant/cours/${result.id}/programme`);
  return result;
}

/** Met à jour les informations générales. */
export async function updateCourseInfoAction(courseId: string, input: CourseInfoInput): Promise<ActionResult<{ slug: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const data = courseInfoSchema.parse(input);
    const [clash] = await db
      .select({ id: s.courses.id })
      .from(s.courses)
      .where(and(eq(s.courses.slug, data.slug), ne(s.courses.id, courseId)))
      .limit(1);
    if (clash) throw new ActionError("Cet identifiant d'URL est déjà utilisé par un autre cours.");
    await db
      .update(s.courses)
      .set({
        title: data.title,
        slug: data.slug,
        subtitle: data.subtitle,
        description: data.description,
        level: data.level,
        durationHours: data.durationHours,
        category: data.category,
        emoji: data.emoji,
        tags: data.tags,
        objectives: data.objectives,
        prerequisites: data.prerequisites,
      })
      .where(eq(s.courses.id, courseId));
    await touchCourse(course);
    revalidatePath(`/enseignant/cours/${courseId}`, "layout");
    revalidatePath("/enseignant/cours");
    revalidatePath(`/cours/${course.slug}`);
    return { slug: data.slug };
  });
}

/** Publie, dépublie (retour en brouillon) ou archive un cours. La publication exige les contrôles bloquants. */
export async function setCourseStatusAction(courseId: string, status: s.PublishStatus): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    if (!["draft", "published", "archived"].includes(status)) throw new ActionError("Statut invalide.");
    if (status === "published") {
      const failing = (await getPublishChecks(courseId)).filter((c) => c.blocking && !c.ok);
      if (failing.length) throw new ActionError(`Publication impossible : ${failing.map((c) => c.label.toLowerCase()).join(" ; ")}.`);
    }
    await db
      .update(s.courses)
      .set({ status, publishedAt: status === "published" ? (course.publishedAt ?? new Date()) : course.publishedAt })
      .where(eq(s.courses.id, courseId));
    await touchCourse(course);
    revalidatePath("/enseignant", "layout");
    revalidatePath("/cours");
    revalidatePath(`/cours/${course.slug}`);
    return {};
  });
}

/** Duplique un cours (modules, leçons, quiz, FAQ) en brouillon dont l'utilisateur devient l'auteur. */
export async function duplicateCourseAction(courseId: string): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { user, course } = await courseOrThrow(courseId);
    const [mods, less, quizRows, faqRows] = await Promise.all([
      db.select().from(s.modules).where(eq(s.modules.courseId, courseId)),
      db.select().from(s.lessons).where(eq(s.lessons.courseId, courseId)),
      db.select().from(s.quizzes).where(eq(s.quizzes.courseId, courseId)),
      db.select().from(s.faqs).where(eq(s.faqs.courseId, courseId)),
    ]);
    const newCourseId = newId();
    const slug = await uniqueCourseSlug(`${course.slug}-copie`);
    const moduleMap = new Map(mods.map((m) => [m.id, newId()]));
    const lessonMap = new Map(less.map((l) => [l.id, newId()]));
    const quizMap = new Map(quizRows.map((q) => [q.id, newId()]));
    const stmts = [
      db.insert(s.courses).values({
        ...course,
        id: newCourseId,
        slug,
        title: `${course.title} (copie)`,
        status: "draft",
        authorId: user.id,
        source: "app",
        sourceHash: null,
        appEditedAt: null,
        ratingAvg: null,
        ratingCount: 0,
        enrollmentCount: 0,
        publishedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      ...mods.map((m) => db.insert(s.modules).values({ ...m, id: moduleMap.get(m.id)!, courseId: newCourseId })),
      ...less.map((l) =>
        db.insert(s.lessons).values({
          ...l,
          id: lessonMap.get(l.id)!,
          courseId: newCourseId,
          moduleId: moduleMap.get(l.moduleId)!,
          blocks: l.blocks.map((b) => (b.type === "quiz" && quizMap.has(b.quizId) ? { ...b, quizId: quizMap.get(b.quizId)! } : b)),
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      ...quizRows.map((q) =>
        db.insert(s.quizzes).values({
          ...q,
          id: quizMap.get(q.id)!,
          courseId: newCourseId,
          lessonId: q.lessonId ? (lessonMap.get(q.lessonId) ?? null) : null,
          key: null,
          createdBy: user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
      ...faqRows.map((f) =>
        db.insert(s.faqs).values({ ...f, id: newId(), courseId: newCourseId, lessonId: f.lessonId ? (lessonMap.get(f.lessonId) ?? null) : null, sourceQuestionId: null }),
      ),
    ];
    await batch(stmts);
    await audit(user.id, "course.duplicate", "course", newCourseId, { from: courseId });
    revalidatePath("/enseignant/cours");
    return { id: newCourseId };
  });
}

/** Supprime définitivement un cours (cascade : modules, leçons, quiz, inscriptions…). Confirmation par le titre exigée. */
export async function deleteCourseAction(courseId: string, confirmTitle: string): Promise<ActionResult> {
  return run(async () => {
    const { user, course } = await courseOrThrow(courseId);
    if (confirmTitle.trim() !== course.title.trim()) throw new ActionError("Le titre saisi ne correspond pas : suppression annulée.");
    await db.delete(s.courses).where(eq(s.courses.id, courseId));
    await audit(user.id, "course.delete", "course", courseId, { title: course.title, slug: course.slug });
    revalidatePath("/enseignant", "layout");
    revalidatePath("/cours");
    return {};
  });
}

/** Ajoute un co-enseignant par e-mail (le compte doit être enseignant ou admin). */
export async function addCoTeacherAction(courseId: string, email: string): Promise<ActionResult<{ userId: string; name: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const parsed = z.string().trim().toLowerCase().email("Adresse e-mail invalide.").parse(email);
    const [target] = await db.select().from(s.users).where(eq(s.users.email, parsed)).limit(1);
    if (!target || target.disabledAt) throw new ActionError("Aucun compte actif ne correspond à cette adresse.");
    if (target.role === "student") throw new ActionError("Ce compte est un compte étudiant : un administrateur doit d'abord lui donner le rôle enseignant.");
    if (target.id === course.authorId) throw new ActionError("Cette personne est déjà l'auteur du cours.");
    await db.insert(s.courseTeachers).values({ courseId, userId: target.id }).onConflictDoNothing();
    await touchCourse(course);
    revalidatePath(`/enseignant/cours/${courseId}`);
    return { userId: target.id, name: target.name };
  });
}

export async function removeCoTeacherAction(courseId: string, userId: string): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    await db.delete(s.courseTeachers).where(and(eq(s.courseTeachers.courseId, courseId), eq(s.courseTeachers.userId, userId)));
    await touchCourse(course);
    revalidatePath(`/enseignant/cours/${courseId}`);
    return {};
  });
}
