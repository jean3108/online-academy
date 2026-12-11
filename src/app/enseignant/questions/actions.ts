"use server";
/** Actions de la boîte de réception des questions (enseignant). Chaque action vérifie `canManageCourse` sur le cours de la question. */
import { desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { draftAnswer } from "@/lib/ai/answer-draft";
import { loadSourceLessons } from "@/lib/ai/context";
import { getProviderInfo } from "@/lib/ai/providers";
import { AiError } from "@/lib/ai/types";
import { assertQuota, logGeneration } from "@/lib/ai/usage";
import { canManageCourse, getCurrentUser, isTeacher } from "@/lib/auth";
import { newId } from "@/lib/ids";

const idSchema = z.string().min(1).max(100);
type Fail = { ok: false; error: string };
export type ActionResult<T = object> = ({ ok: true } & T) | Fail;

async function loadForManager(questionId: string) {
  const user = await getCurrentUser();
  if (!user || !isTeacher(user)) return { ok: false, error: "Connectez-vous avec un compte enseignant." } as const;
  const id = idSchema.safeParse(questionId);
  if (!id.success) return { ok: false, error: "Question introuvable." } as const;
  const [question] = await db.select().from(s.questions).where(eq(s.questions.id, id.data)).limit(1);
  if (!question) return { ok: false, error: "Question introuvable." } as const;
  if (!(await canManageCourse(user, question.courseId))) return { ok: false, error: "Vous ne gérez pas ce cours." } as const;
  return { ok: true, user, question } as const;
}

const bodySchema = z.string().trim().min(2, "Écrivez votre réponse.").max(10_000, "La réponse est trop longue (10 000 caractères maximum).");

export async function replyAction(questionId: string, body: string): Promise<ActionResult> {
  const ctx = await loadForManager(questionId);
  if (!ctx.ok) return ctx;
  const text = bodySchema.safeParse(body);
  if (!text.success) return { ok: false, error: text.error.issues[0]!.message };
  const { user, question } = ctx;
  if (question.status === "closed") return { ok: false, error: "Cette question est clôturée : rouvrez-la pour répondre." };
  await db.transaction(async (tx) => {
    await tx.insert(s.answers).values({ id: newId(), questionId: question.id, authorId: user.id, body: text.data, isInstructor: true });
    await tx
      .update(s.questions)
      .set({ status: "answered", answerCount: sql`${s.questions.answerCount} + 1`, updatedAt: new Date() })
      .where(eq(s.questions.id, question.id));
    if (question.authorId !== user.id) {
      await tx.insert(s.notifications).values({
        id: newId(),
        userId: question.authorId,
        type: "answer",
        title: "Un enseignant a répondu à votre question",
        body: question.title.slice(0, 200),
        url: "/mes-questions",
      });
    }
  });
  revalidatePath("/enseignant/questions");
  return { ok: true };
}

export async function acceptAnswerAction(answerId: string): Promise<ActionResult> {
  const id = idSchema.safeParse(answerId);
  if (!id.success) return { ok: false, error: "Réponse introuvable." };
  const [answer] = await db.select().from(s.answers).where(eq(s.answers.id, id.data)).limit(1);
  if (!answer) return { ok: false, error: "Réponse introuvable." };
  const ctx = await loadForManager(answer.questionId);
  if (!ctx.ok) return ctx;
  const next = !answer.isAccepted;
  await db.transaction(async (tx) => {
    await tx.update(s.answers).set({ isAccepted: false }).where(eq(s.answers.questionId, answer.questionId));
    if (next) await tx.update(s.answers).set({ isAccepted: true, updatedAt: new Date() }).where(eq(s.answers.id, answer.id));
  });
  revalidatePath("/enseignant/questions");
  return { ok: true };
}

export async function togglePinAction(questionId: string): Promise<ActionResult> {
  const ctx = await loadForManager(questionId);
  if (!ctx.ok) return ctx;
  await db.update(s.questions).set({ isPinned: !ctx.question.isPinned, updatedAt: new Date() }).where(eq(s.questions.id, ctx.question.id));
  revalidatePath("/enseignant/questions");
  return { ok: true };
}

export async function setQuestionStatusAction(questionId: string, status: "open" | "closed"): Promise<ActionResult> {
  const ctx = await loadForManager(questionId);
  if (!ctx.ok) return ctx;
  if (status !== "open" && status !== "closed") return { ok: false, error: "Statut invalide." };
  const next = status === "closed" ? "closed" : ctx.question.answerCount > 0 ? "answered" : "open";
  await db.update(s.questions).set({ status: next, updatedAt: new Date() }).where(eq(s.questions.id, ctx.question.id));
  revalidatePath("/enseignant/questions");
  return { ok: true };
}

const faqSchema = z.object({
  question: z.string().trim().min(5, "La question de la FAQ est trop courte.").max(300, "La question de la FAQ est trop longue (300 caractères)."),
  answer: z.string().trim().min(5, "La réponse de la FAQ est trop courte.").max(10_000),
});

/** Crée une entrée de FAQ du cours à partir d'une question (texte relu/reformulé par l'enseignant). */
export async function promoteToFaqAction(questionId: string, input: { question: string; answer: string }): Promise<ActionResult<{ faqId: string }>> {
  const ctx = await loadForManager(questionId);
  if (!ctx.ok) return ctx;
  const parsed = faqSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]!.message };
  const [existing] = await db.select({ id: s.faqs.id }).from(s.faqs).where(eq(s.faqs.sourceQuestionId, ctx.question.id)).limit(1);
  if (existing) return { ok: false, error: "Cette question a déjà été promue en FAQ." };
  const [last] = await db
    .select({ position: s.faqs.position })
    .from(s.faqs)
    .where(eq(s.faqs.courseId, ctx.question.courseId))
    .orderBy(desc(s.faqs.position))
    .limit(1);
  const id = newId();
  await db.insert(s.faqs).values({
    id,
    courseId: ctx.question.courseId,
    lessonId: ctx.question.lessonId,
    question: parsed.data.question,
    answer: parsed.data.answer,
    position: (last?.position ?? -1) + 1,
    sourceQuestionId: ctx.question.id,
  });
  revalidatePath("/enseignant/questions");
  revalidatePath(`/enseignant/cours/${ctx.question.courseId}/faq`);
  return { ok: true, faqId: id };
}

/** Brouillon de réponse (IA ou extraits de la leçon en mode démonstration). Rien n'est publié : l'enseignant relit puis envoie. */
export async function suggestAnswerAction(questionId: string): Promise<ActionResult<{ draft: string; provider: string; real: boolean }>> {
  const ctx = await loadForManager(questionId);
  if (!ctx.ok) return ctx;
  const { user, question } = ctx;
  const provider = getProviderInfo();
  try {
    await assertQuota(user, provider);
    let lessons = question.lessonId ? await loadSourceLessons(question.courseId, { kind: "lessons", lessonIds: [question.lessonId] }) : [];
    if (lessons.length === 0) lessons = (await loadSourceLessons(question.courseId, { kind: "course" })).slice(0, 12);
    const res = await draftAnswer({ question: { title: question.title, body: question.body }, lessons, provider });
    await logGeneration({
      userId: user.id,
      courseId: question.courseId,
      lessonId: question.lessonId,
      kind: "faq",
      provider,
      messages: [{ role: "user", content: `${question.title}\n${question.body.slice(0, 1500)}` }, { role: "assistant", content: res.answer }],
      result: { questionId: question.id },
      usage: res.usage,
    });
    return { ok: true, draft: res.answer, provider: provider.label, real: provider.real };
  } catch (e) {
    if (e instanceof AiError) return { ok: false, error: e.message };
    return { ok: false, error: "Impossible de générer un brouillon pour l'instant." };
  }
}
