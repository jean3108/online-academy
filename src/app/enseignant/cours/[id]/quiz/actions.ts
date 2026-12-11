"use server";
/** Actions serveur de l'éditeur de quiz enseignant : création, enregistrement, duplication, suppression. */
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { Block } from "@/lib/blocks/types";
import { checkQuestion } from "@/lib/ai/validate";
import { canManageCourse, getCurrentUser, isTeacher } from "@/lib/auth";
import { newId } from "@/lib/ids";
import { questionsSchema, quizSettingsSchema } from "@/lib/quiz/types";

const idSchema = z.string().min(1).max(100);

async function authorizeCourse(courseId: string) {
  const user = await getCurrentUser();
  if (!user || !isTeacher(user)) return { ok: false, error: "Connectez-vous avec un compte enseignant." } as const;
  if (!(await canManageCourse(user, courseId))) return { ok: false, error: "Vous ne pouvez pas modifier ce cours." } as const;
  return { ok: true, user } as const;
}

async function loadQuiz(quizId: string) {
  const [quiz] = await db.select().from(s.quizzes).where(eq(s.quizzes.id, quizId)).limit(1);
  return quiz ?? null;
}

const createSchema = z.object({
  title: z.string().trim().min(1, "Donnez un titre au quiz.").max(160),
  kind: z.enum(["practice", "graded", "final"]).default("practice"),
});

/** Crée un quiz brouillon puis ouvre l'éditeur. Utilisé comme `<form action={createQuizAction.bind(null, courseId)}>`. */
export async function createQuizAction(courseId: string, formData: FormData): Promise<void> {
  const course = idSchema.safeParse(courseId);
  if (!course.success) redirect("/enseignant/cours");
  const auth = await authorizeCourse(course.data);
  if (!auth.ok) redirect("/tableau-de-bord");
  const parsed = createSchema.safeParse({ title: formData.get("title") ?? "", kind: formData.get("kind") ?? "practice" });
  if (!parsed.success) redirect(`/enseignant/cours/${course.data}/quiz?erreur=titre`);
  const id = newId();
  await db.insert(s.quizzes).values({
    id,
    courseId: course.data,
    title: parsed.data.title,
    kind: parsed.data.kind,
    questions: [],
    settings: parsed.data.kind === "practice" ? { feedback: "immediate" } : { passingScore: 70, feedback: "end" },
    status: "draft",
    createdBy: auth.user.id,
  });
  revalidatePath(`/enseignant/cours/${course.data}/quiz`);
  redirect(`/enseignant/cours/${course.data}/quiz/${id}`);
}

const saveSchema = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire.").max(160),
  description: z.string().max(2000).nullable().optional(),
  kind: z.enum(["practice", "graded", "final"]),
  status: z.enum(["draft", "published"]),
  settings: quizSettingsSchema,
  questions: questionsSchema,
  lessonId: idSchema.nullable(),
});

export type SaveQuizResult = { ok: true; savedAt: string } | { ok: false; error: string };

function withQuizBlock(blocks: Block[], quizId: string): Block[] {
  if (blocks.some((b) => b.type === "quiz" && b.quizId === quizId)) return blocks;
  return [...blocks, { id: newId(), type: "quiz", quizId }];
}
const withoutQuizBlock = (blocks: Block[], quizId: string): Block[] => blocks.filter((b) => !(b.type === "quiz" && b.quizId === quizId));

export async function saveQuizAction(quizId: string, payload: unknown): Promise<SaveQuizResult> {
  const id = idSchema.safeParse(quizId);
  if (!id.success) return { ok: false, error: "Quiz introuvable." };
  const quiz = await loadQuiz(id.data);
  if (!quiz) return { ok: false, error: "Ce quiz est introuvable." };
  const auth = await authorizeCourse(quiz.courseId);
  if (!auth.ok) return auth;
  const parsed = saveSchema.safeParse(payload);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { ok: false, error: `Données invalides${i ? ` (${i.path.join(".")} : ${i.message})` : ""}.` };
  }
  const data = parsed.data;
  const ids = new Set<string>();
  for (const [n, q] of data.questions.entries()) {
    if (ids.has(q.id)) return { ok: false, error: `Question ${n + 1} : identifiant en double.` };
    ids.add(q.id);
    const problems = checkQuestion(q);
    if (problems.length) return { ok: false, error: `Question ${n + 1} : ${problems[0]}` };
  }
  if (data.status === "published" && data.questions.length === 0) return { ok: false, error: "Ajoutez au moins une question avant de publier." };
  if (data.status === "published" && data.kind !== "practice" && data.settings.feedback === "immediate") {
    data.settings.feedback = "end";
  }

  let lessonId: string | null = null;
  if (data.lessonId) {
    const [lesson] = await db
      .select({ id: s.lessons.id })
      .from(s.lessons)
      .where(and(eq(s.lessons.id, data.lessonId), eq(s.lessons.courseId, quiz.courseId)))
      .limit(1);
    if (!lesson) return { ok: false, error: "La leçon choisie n'appartient pas à ce cours." };
    lessonId = lesson.id;
  }

  await db.transaction(async (tx) => {
    if (quiz.lessonId && quiz.lessonId !== lessonId) {
      const [old] = await tx.select().from(s.lessons).where(eq(s.lessons.id, quiz.lessonId)).limit(1);
      if (old) await tx.update(s.lessons).set({ blocks: withoutQuizBlock(old.blocks, quiz.id), updatedAt: new Date() }).where(eq(s.lessons.id, old.id));
    }
    if (lessonId) {
      const [lesson] = await tx.select().from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
      if (lesson) {
        const next = withQuizBlock(lesson.blocks, quiz.id);
        if (next !== lesson.blocks) await tx.update(s.lessons).set({ blocks: next, updatedAt: new Date() }).where(eq(s.lessons.id, lessonId));
      }
    }
    await tx
      .update(s.quizzes)
      .set({
        title: data.title,
        description: data.description?.trim() ? data.description.trim() : null,
        kind: data.kind,
        status: data.status,
        settings: data.settings,
        questions: data.questions,
        lessonId,
        updatedAt: new Date(),
      })
      .where(eq(s.quizzes.id, quiz.id));
  });
  revalidatePath(`/enseignant/cours/${quiz.courseId}/quiz`);
  revalidatePath(`/enseignant/cours/${quiz.courseId}/quiz/${quiz.id}`);
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function duplicateQuizAction(quizId: string): Promise<{ ok: false; error: string } | never> {
  const quiz = await loadQuiz(idSchema.parse(quizId));
  if (!quiz) return { ok: false, error: "Ce quiz est introuvable." };
  const auth = await authorizeCourse(quiz.courseId);
  if (!auth.ok) return auth;
  const id = newId();
  await db.insert(s.quizzes).values({
    id,
    courseId: quiz.courseId,
    lessonId: null,
    title: `${quiz.title} (copie)`.slice(0, 160),
    description: quiz.description,
    kind: quiz.kind,
    questions: quiz.questions.map((q) => ({ ...structuredClone(q), id: newId() })),
    settings: quiz.settings,
    status: "draft",
    aiGenerated: quiz.aiGenerated,
    createdBy: auth.user.id,
  });
  revalidatePath(`/enseignant/cours/${quiz.courseId}/quiz`);
  redirect(`/enseignant/cours/${quiz.courseId}/quiz/${id}`);
}

export async function deleteQuizAction(quizId: string): Promise<{ ok: false; error: string } | never> {
  const quiz = await loadQuiz(idSchema.parse(quizId));
  if (!quiz) return { ok: false, error: "Ce quiz est introuvable." };
  const auth = await authorizeCourse(quiz.courseId);
  if (!auth.ok) return auth;
  await db.transaction(async (tx) => {
    const lessons = await tx.select().from(s.lessons).where(eq(s.lessons.courseId, quiz.courseId));
    for (const l of lessons) {
      if (l.blocks.some((b) => b.type === "quiz" && b.quizId === quiz.id)) {
        await tx.update(s.lessons).set({ blocks: withoutQuizBlock(l.blocks, quiz.id), updatedAt: new Date() }).where(eq(s.lessons.id, l.id));
      }
    }
    await tx.delete(s.quizzes).where(eq(s.quizzes.id, quiz.id));
  });
  revalidatePath(`/enseignant/cours/${quiz.courseId}/quiz`);
  redirect(`/enseignant/cours/${quiz.courseId}/quiz`);
}

/** Marque le quiz comme créé avec l'aide de l'IA (appelé quand des propositions IA sont acceptées). */
export async function markQuizAiGeneratedAction(quizId: string): Promise<void> {
  const quiz = await loadQuiz(idSchema.parse(quizId));
  if (!quiz || quiz.aiGenerated) return;
  const auth = await authorizeCourse(quiz.courseId);
  if (!auth.ok) return;
  await db.update(s.quizzes).set({ aiGenerated: true }).where(eq(s.quizzes.id, quiz.id));
}
