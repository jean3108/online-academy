"use server";

import { revalidatePath } from "next/cache";
import { and, avg, count, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { announcements, answers, courses, faqs, questions, reviews } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { fieldErrorsOf } from "@/lib/auth/validation";
import { newId } from "@/lib/ids";
import { logAudit } from "./audit";
import { fail, ok, str, type ActionResult } from "./result";

/* ------------------------------ FAQ du site ------------------------------ */

const faqSchema = z.object({
  question: z.string().trim().min(5, "Posez la question en au moins 5 caractères.").max(300),
  answer: z.string().trim().min(5, "Rédigez une réponse.").max(8000),
});

const siteFaq = isNull(faqs.courseId);

export async function saveFaq(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const id = str(form, "id");
  const parsed = faqSchema.safeParse({ question: str(form, "question"), answer: (form.get("answer") as string | null) ?? "" });
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrorsOf(parsed.error));
  if (id) {
    const res = await db.update(faqs).set({ ...parsed.data, updatedAt: new Date() }).where(and(eq(faqs.id, id), siteFaq));
    if (res.rowsAffected === 0) return fail("Question introuvable.");
    await logAudit(admin.id, "faq.updated", "faq", id);
  } else {
    const [{ n }] = await db.select({ n: count() }).from(faqs).where(siteFaq);
    const newFaqId = newId();
    await db.insert(faqs).values({ id: newFaqId, courseId: null, position: n, ...parsed.data });
    await logAudit(admin.id, "faq.created", "faq", newFaqId);
  }
  revalidatePath("/admin/faq");
  revalidatePath("/faq");
  revalidatePath("/");
  return ok(id ? "Question enregistrée." : "Question ajoutée.");
}

export async function deleteFaq(faqId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const res = await db.delete(faqs).where(and(eq(faqs.id, String(faqId)), siteFaq));
  if (res.rowsAffected === 0) return fail("Question introuvable.");
  await logAudit(admin.id, "faq.deleted", "faq", String(faqId));
  revalidatePath("/admin/faq");
  revalidatePath("/faq");
  return ok("Question supprimée.");
}

/** Déplace une question d'un cran (`-1` vers le haut, `1` vers le bas) et renumérote la liste. */
export async function moveFaq(faqId: string, direction: number): Promise<ActionResult> {
  const admin = await requireRole("admin");
  if (direction !== -1 && direction !== 1) return fail("Direction invalide.");
  const rows = await db.select({ id: faqs.id }).from(faqs).where(siteFaq).orderBy(faqs.position, faqs.createdAt);
  const index = rows.findIndex((r) => r.id === faqId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return ok();
  const ids = rows.map((r) => r.id);
  [ids[index], ids[target]] = [ids[target], ids[index]];
  for (const [position, id] of ids.entries()) await db.update(faqs).set({ position }).where(eq(faqs.id, id));
  await logAudit(admin.id, "faq.reordered", "faq", faqId, { direction });
  revalidatePath("/admin/faq");
  revalidatePath("/faq");
  return ok();
}

/* -------------------------------- Annonces -------------------------------- */

const announcementSchema = z.object({
  title: z.string().trim().min(3, "Donnez un titre.").max(160),
  body: z.string().trim().min(3, "Rédigez le message.").max(4000),
});

export async function createAnnouncement(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = announcementSchema.safeParse({ title: str(form, "title"), body: (form.get("body") as string | null) ?? "" });
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrorsOf(parsed.error));
  const id = newId();
  await db.insert(announcements).values({ id, authorId: admin.id, courseId: null, cohortId: null, ...parsed.data });
  await logAudit(admin.id, "announcement.created", "announcement", id, { title: parsed.data.title });
  revalidatePath("/admin/annonces");
  return ok("Annonce publiée.");
}

export async function deleteAnnouncement(announcementId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const res = await db.delete(announcements).where(and(eq(announcements.id, String(announcementId)), isNull(announcements.courseId), isNull(announcements.cohortId)));
  if (res.rowsAffected === 0) return fail("Annonce introuvable.");
  await logAudit(admin.id, "announcement.deleted", "announcement", String(announcementId));
  revalidatePath("/admin/annonces");
  return ok("Annonce supprimée.");
}

/* ------------------------------- Modération ------------------------------- */

export async function deleteQuestionAsAdmin(questionId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [q] = await db.select({ id: questions.id, title: questions.title, courseId: questions.courseId }).from(questions).where(eq(questions.id, String(questionId))).limit(1);
  if (!q) return fail("Question introuvable.");
  await db.delete(questions).where(eq(questions.id, q.id));
  await logAudit(admin.id, "moderation.question_deleted", "question", q.id, { title: q.title, courseId: q.courseId });
  revalidatePath("/admin/moderation");
  return ok("Question supprimée.");
}

export async function deleteAnswerAsAdmin(answerId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [a] = await db.select({ id: answers.id, questionId: answers.questionId }).from(answers).where(eq(answers.id, String(answerId))).limit(1);
  if (!a) return fail("Réponse introuvable.");
  await db.delete(answers).where(eq(answers.id, a.id));
  await db
    .update(questions)
    .set({ answerCount: sql`(select count(*) from ${answers} where ${answers.questionId} = ${a.questionId})` })
    .where(eq(questions.id, a.questionId));
  await logAudit(admin.id, "moderation.answer_deleted", "answer", a.id, { questionId: a.questionId });
  revalidatePath("/admin/moderation");
  return ok("Réponse supprimée.");
}

export async function deleteReviewAsAdmin(reviewId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [r] = await db.select({ id: reviews.id, courseId: reviews.courseId }).from(reviews).where(eq(reviews.id, String(reviewId))).limit(1);
  if (!r) return fail("Avis introuvable.");
  await db.delete(reviews).where(eq(reviews.id, r.id));
  const [agg] = await db.select({ avg: avg(reviews.rating), n: count() }).from(reviews).where(eq(reviews.courseId, r.courseId));
  await db
    .update(courses)
    .set({ ratingAvg: agg.n > 0 && agg.avg !== null ? Number(agg.avg) : null, ratingCount: agg.n })
    .where(eq(courses.id, r.courseId));
  await logAudit(admin.id, "moderation.review_deleted", "review", r.id, { courseId: r.courseId });
  revalidatePath("/admin/moderation");
  return ok("Avis supprimé.");
}
