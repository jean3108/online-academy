"use server";
/**
 * Actions Questions / Réponses. Règles de sécurité :
 * - une question privée n'est visible/modifiable que par son auteur et les gestionnaires du cours ;
 * - on ne répond que si l'on peut voir la question ET que l'on est inscrit au cours (ou gestionnaire) ;
 * - ids et rôles ne sont jamais crus : tout est rechargé en base.
 */
import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, requireUser } from "@/lib/auth";
import { awardXp, XP } from "@/lib/gamification";
import { newId } from "@/lib/ids";
import { notify } from "@/lib/notifications";
import { canViewQuestion } from "./queries";

const idSchema = z.string().min(1).max(100);
const titleSchema = z.string().trim().min(5, "Le titre doit faire au moins 5 caractères.").max(200, "Le titre est trop long (200 caractères maximum).");
const bodySchema = z.string().trim().min(5, "Votre message est trop court.").max(10_000, "Votre message est trop long (10 000 caractères maximum).");

export type QaResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Données invalides.";

async function canParticipate(user: s.User, courseId: string): Promise<{ manager: boolean; ok: boolean }> {
  const manager = await canManageCourse(user, courseId);
  if (manager) return { manager, ok: true };
  const [en] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, courseId))).limit(1);
  return { manager, ok: Boolean(en) };
}

async function revalidateQa(courseId: string) {
  const [c] = await db.select({ slug: s.courses.slug }).from(s.courses).where(eq(s.courses.id, courseId)).limit(1);
  if (c) revalidatePath(`/apprendre/${c.slug}`, "layout");
  revalidatePath("/mes-questions");
  revalidatePath("/tableau-de-bord");
}

async function loadQuestion(id: string) {
  const [q] = await db.select().from(s.questions).where(eq(s.questions.id, id)).limit(1);
  return q ?? null;
}

const NOT_FOUND = { ok: false as const, error: "Cette question est introuvable." };

export async function askQuestionAction(input: { courseId: string; lessonId?: string | null; title: string; body: string; visibility: "public" | "private" }): Promise<QaResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = z
    .object({ courseId: idSchema, lessonId: idSchema.nullish(), title: titleSchema, body: bodySchema, visibility: z.enum(["public", "private"]) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const d = parsed.data;
  const { ok } = await canParticipate(user, d.courseId);
  if (!ok) return { ok: false, error: "Inscrivez-vous au cours pour poser une question." };
  if (d.lessonId) {
    const [l] = await db.select({ id: s.lessons.id }).from(s.lessons).where(and(eq(s.lessons.id, d.lessonId), eq(s.lessons.courseId, d.courseId))).limit(1);
    if (!l) return { ok: false, error: "Leçon introuvable dans ce cours." };
  }
  const id = newId();
  await db.insert(s.questions).values({ id, courseId: d.courseId, lessonId: d.lessonId ?? null, authorId: user.id, title: d.title, body: d.body, visibility: d.visibility });
  await awardXp(user.id, "question", 0, id);
  await revalidateQa(d.courseId);
  return { ok: true, id };
}

async function recount(questionId: string) {
  const [a] = await db.select({ n: count() }).from(s.answers).where(eq(s.answers.questionId, questionId));
  const [acc] = await db.select({ n: count() }).from(s.answers).where(and(eq(s.answers.questionId, questionId), eq(s.answers.isAccepted, true)));
  await db.update(s.questions).set({ answerCount: a?.n ?? 0, status: (acc?.n ?? 0) > 0 ? "answered" : "open", updatedAt: new Date() }).where(eq(s.questions.id, questionId));
}

export async function answerQuestionAction(input: { questionId: string; body: string }): Promise<QaResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = z.object({ questionId: idSchema, body: bodySchema }).safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const q = await loadQuestion(parsed.data.questionId);
  if (!q) return NOT_FOUND;
  const { manager, ok } = await canParticipate(user, q.courseId);
  if (!ok || !canViewQuestion(q, user.id, manager)) return NOT_FOUND;
  const id = newId();
  await db.insert(s.answers).values({ id, questionId: q.id, authorId: user.id, body: parsed.data.body, isInstructor: manager });
  await recount(q.id);
  if (q.authorId !== user.id) {
    const [course] = await db.select({ slug: s.courses.slug }).from(s.courses).where(eq(s.courses.id, q.courseId)).limit(1);
    const [lesson] = q.lessonId ? await db.select({ slug: s.lessons.slug }).from(s.lessons).where(eq(s.lessons.id, q.lessonId)).limit(1) : [];
    const base = course ? (lesson ? `/apprendre/${course.slug}/${lesson.slug}` : `/mes-questions`) : "/mes-questions";
    await notify(q.authorId, {
      type: "answer",
      title: `${manager ? "Un enseignant a répondu" : `${user.name} a répondu`} à votre question`,
      body: q.title,
      url: base.startsWith("/apprendre") ? `${base}?onglet=questions&portee=cours&question=${q.id}` : base,
    });
  }
  await revalidateQa(q.courseId);
  return { ok: true, id };
}

/** Accepte (ou retire l'acceptation de) une réponse : réservé à l'auteur de la question et aux gestionnaires. */
export async function acceptAnswerAction(answerId: string): Promise<QaResult<{ accepted: boolean }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(answerId);
  if (!id.success) return { ok: false, error: "Réponse invalide." };
  const [a] = await db.select().from(s.answers).where(eq(s.answers.id, id.data)).limit(1);
  const q = a ? await loadQuestion(a.questionId) : null;
  if (!a || !q) return NOT_FOUND;
  const manager = await canManageCourse(user, q.courseId);
  if (!canViewQuestion(q, user.id, manager) || (q.authorId !== user.id && !manager)) return { ok: false, error: "Seul l'auteur de la question ou un enseignant peut accepter une réponse." };
  const becomes = !a.isAccepted;
  await db.update(s.answers).set({ isAccepted: false }).where(eq(s.answers.questionId, q.id));
  if (becomes) await db.update(s.answers).set({ isAccepted: true }).where(eq(s.answers.id, a.id));
  await recount(q.id);
  if (becomes && a.authorId !== user.id) {
    await awardXp(a.authorId, "answer_accepted", XP.answerAccepted, a.id);
    await notify(a.authorId, { type: "answer_accepted", title: "Votre réponse a été acceptée", body: q.title, url: "/profil" });
  }
  await revalidateQa(q.courseId);
  return { ok: true, accepted: becomes };
}

/** Vote « utile » (bascule). Interdit sur sa propre question et sur toute question invisible. */
export async function toggleVoteAction(questionId: string): Promise<QaResult<{ voted: boolean; count: number }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(questionId);
  if (!id.success) return NOT_FOUND;
  const q = await loadQuestion(id.data);
  if (!q) return NOT_FOUND;
  const { manager, ok } = await canParticipate(user, q.courseId);
  if (!ok || !canViewQuestion(q, user.id, manager)) return NOT_FOUND;
  if (q.authorId === user.id) return { ok: false, error: "Vous ne pouvez pas voter pour votre propre question." };
  const where = and(eq(s.questionVotes.questionId, q.id), eq(s.questionVotes.userId, user.id));
  const [existing] = await db.select().from(s.questionVotes).where(where).limit(1);
  if (existing) await db.delete(s.questionVotes).where(where);
  else await db.insert(s.questionVotes).values({ questionId: q.id, userId: user.id }).onConflictDoNothing();
  const [n] = await db.select({ n: count() }).from(s.questionVotes).where(eq(s.questionVotes.questionId, q.id));
  await db.update(s.questions).set({ upvoteCount: n?.n ?? 0 }).where(eq(s.questions.id, q.id));
  await revalidateQa(q.courseId);
  return { ok: true, voted: !existing, count: n?.n ?? 0 };
}

export async function togglePinAction(questionId: string): Promise<QaResult<{ pinned: boolean }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(questionId);
  if (!id.success) return NOT_FOUND;
  const q = await loadQuestion(id.data);
  if (!q) return NOT_FOUND;
  if (!(await canManageCourse(user, q.courseId))) return { ok: false, error: "Action réservée aux enseignants du cours." };
  await db.update(s.questions).set({ isPinned: !q.isPinned }).where(eq(s.questions.id, q.id));
  await revalidateQa(q.courseId);
  return { ok: true, pinned: !q.isPinned };
}

export async function editQuestionAction(input: { id: string; title: string; body: string }): Promise<QaResult> {
  const user = await requireUser();
  const parsed = z.object({ id: idSchema, title: titleSchema, body: bodySchema }).safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const q = await loadQuestion(parsed.data.id);
  if (!q || q.authorId !== user.id) return NOT_FOUND;
  await db.update(s.questions).set({ title: parsed.data.title, body: parsed.data.body, updatedAt: new Date() }).where(eq(s.questions.id, q.id));
  await revalidateQa(q.courseId);
  return { ok: true };
}

export async function deleteQuestionAction(questionId: string): Promise<QaResult> {
  const user = await requireUser();
  const id = idSchema.safeParse(questionId);
  if (!id.success) return NOT_FOUND;
  const q = await loadQuestion(id.data);
  if (!q) return NOT_FOUND;
  const manager = await canManageCourse(user, q.courseId);
  if (q.authorId !== user.id && !manager) return NOT_FOUND;
  await db.delete(s.questions).where(eq(s.questions.id, q.id));
  await revalidateQa(q.courseId);
  return { ok: true };
}

export async function editAnswerAction(input: { id: string; body: string }): Promise<QaResult> {
  const user = await requireUser();
  const parsed = z.object({ id: idSchema, body: bodySchema }).safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const [a] = await db.select().from(s.answers).where(eq(s.answers.id, parsed.data.id)).limit(1);
  if (!a || a.authorId !== user.id) return NOT_FOUND;
  const q = await loadQuestion(a.questionId);
  if (!q) return NOT_FOUND;
  await db.update(s.answers).set({ body: parsed.data.body, updatedAt: new Date() }).where(eq(s.answers.id, a.id));
  await revalidateQa(q.courseId);
  return { ok: true };
}

export async function deleteAnswerAction(answerId: string): Promise<QaResult> {
  const user = await requireUser();
  const id = idSchema.safeParse(answerId);
  if (!id.success) return NOT_FOUND;
  const [a] = await db.select().from(s.answers).where(eq(s.answers.id, id.data)).limit(1);
  const q = a ? await loadQuestion(a.questionId) : null;
  if (!a || !q) return NOT_FOUND;
  const manager = await canManageCourse(user, q.courseId);
  if (a.authorId !== user.id && !manager) return NOT_FOUND;
  await db.delete(s.answers).where(eq(s.answers.id, a.id));
  await recount(q.id);
  await revalidateQa(q.courseId);
  return { ok: true };
}
