"use server";
/**
 * Actions serveur de l'étudiant : inscription, complétion, favoris, temps passé, notes, avis, classes.
 * Chaque action : authentifie, autorise (inscription / propriété), valide (zod), revalide.
 */
import { and, avg, count, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser, getCurrentUser } from "@/lib/auth";
import { awardXp, touchStreak } from "@/lib/gamification";
import { newId } from "@/lib/ids";
import { getLessonAccess } from "./access";
import { enrollUser, markLessonCompleted, recomputeProgress } from "./progress";

const idSchema = z.string().min(1).max(100);

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

/* ------------------------------------------------------------------ */
/* Inscription                                                          */
/* ------------------------------------------------------------------ */

/** S'inscrire (gratuitement) à un cours publié. Idempotent. */
export async function enrollInCourse(courseId: string): Promise<ActionResult<{ slug: string; firstLessonSlug: string | null }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(courseId);
  if (!id.success) return { ok: false, error: "Cours invalide." };
  const [course] = await db.select({ id: s.courses.id, slug: s.courses.slug, status: s.courses.status }).from(s.courses).where(eq(s.courses.id, id.data)).limit(1);
  if (!course || course.status !== "published") return { ok: false, error: "Ce cours n'est pas ouvert aux inscriptions." };
  await enrollUser(user.id, course.id, { schoolId: user.schoolId });
  const [first] = await db
    .select({ slug: s.lessons.slug })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(and(eq(s.lessons.courseId, course.id), eq(s.lessons.status, "published")))
    .orderBy(s.modules.position, s.lessons.position)
    .limit(1);
  revalidatePath("/mes-cours");
  revalidatePath("/tableau-de-bord");
  return { ok: true, slug: course.slug, firstLessonSlug: first?.slug ?? null };
}

/* ------------------------------------------------------------------ */
/* Complétion, favoris, temps passé                                     */
/* ------------------------------------------------------------------ */

export interface CompleteResult {
  newlyCompleted: boolean;
  pct: number;
  courseCompleted: boolean;
  justCompleted: boolean;
  certificateId: string | null;
}

export async function completeLessonAction(lessonId: string): Promise<ActionResult<CompleteResult>> {
  const user = await requireUser();
  const id = idSchema.safeParse(lessonId);
  if (!id.success) return { ok: false, error: "Leçon invalide." };
  const access = await getLessonAccess(user, id.data);
  if (!access || !access.enrolled) return { ok: false, error: "Inscrivez-vous au cours pour suivre votre progression." };
  const { newlyCompleted, progress } = await markLessonCompleted(user.id, access.lesson);
  revalidatePath(`/apprendre/${access.course.slug}`, "layout");
  revalidatePath("/tableau-de-bord");
  revalidatePath("/mes-cours");
  return { ok: true, newlyCompleted, pct: progress.pct, courseCompleted: progress.courseCompleted, justCompleted: progress.justCompleted, certificateId: progress.certificateId };
}

export async function uncompleteLessonAction(lessonId: string): Promise<ActionResult<{ pct: number }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(lessonId);
  if (!id.success) return { ok: false, error: "Leçon invalide." };
  const access = await getLessonAccess(user, id.data);
  if (!access || !access.enrolled) return { ok: false, error: "Leçon introuvable." };
  await db
    .update(s.lessonProgress)
    .set({ status: "started", completedAt: null, updatedAt: new Date() })
    .where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, access.lesson.id)));
  const progress = await recomputeProgress(user.id, access.course.id);
  revalidatePath(`/apprendre/${access.course.slug}`, "layout");
  revalidatePath("/tableau-de-bord");
  revalidatePath("/mes-cours");
  return { ok: true, pct: progress.pct };
}

export async function toggleBookmarkAction(lessonId: string): Promise<ActionResult<{ bookmarked: boolean }>> {
  const user = await requireUser();
  const id = idSchema.safeParse(lessonId);
  if (!id.success) return { ok: false, error: "Leçon invalide." };
  const access = await getLessonAccess(user, id.data);
  if (!access) return { ok: false, error: "Leçon introuvable." };
  const where = and(eq(s.bookmarks.userId, user.id), eq(s.bookmarks.lessonId, access.lesson.id));
  const [existing] = await db.select().from(s.bookmarks).where(where).limit(1);
  if (existing) await db.delete(s.bookmarks).where(where);
  else await db.insert(s.bookmarks).values({ userId: user.id, lessonId: access.lesson.id }).onConflictDoNothing();
  revalidatePath("/mes-cours");
  return { ok: true, bookmarked: !existing };
}

/**
 * Battement de présence : ajoute `seconds` (plafonné à 60) au temps passé, mémorise la dernière leçon vue.
 * Appelé à l'ouverture de la leçon (0 s) puis toutes les 30 s tant que l'onglet est visible.
 */
export async function heartbeatAction(lessonId: string, seconds: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const parsed = z.object({ id: idSchema, seconds: z.number().min(0).max(120) }).safeParse({ id: lessonId, seconds });
  if (!parsed.success) return;
  const access = await getLessonAccess(user, parsed.data.id);
  if (!access || !access.enrolled) return;
  const add = Math.round(Math.min(60, parsed.data.seconds));
  const now = new Date();
  const [existing] = await db.select({ t: s.lessonProgress.timeSpentSec }).from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, access.lesson.id))).limit(1);
  if (existing) {
    if (add > 0) await db.update(s.lessonProgress).set({ timeSpentSec: existing.t + add, updatedAt: now }).where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, access.lesson.id)));
  } else {
    await db.insert(s.lessonProgress).values({ userId: user.id, lessonId: access.lesson.id, courseId: access.course.id, status: "started", timeSpentSec: add, updatedAt: now }).onConflictDoNothing();
  }
  await db.update(s.enrollments).set({ lastLessonId: access.lesson.id, lastAccessAt: now }).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, access.course.id)));
  if (add > 0) await touchStreak(user.id);
}

/* ------------------------------------------------------------------ */
/* Notes personnelles                                                   */
/* ------------------------------------------------------------------ */

/** Enregistre (ou supprime si vide) la note de l'utilisateur sur une leçon : une note par leçon. */
export async function saveNoteAction(lessonId: string, body: string): Promise<ActionResult<{ savedAt: string }>> {
  const user = await requireUser();
  const parsed = z.object({ id: idSchema, body: z.string().max(20_000) }).safeParse({ id: lessonId, body });
  if (!parsed.success) return { ok: false, error: "Note trop longue (20 000 caractères maximum)." };
  const access = await getLessonAccess(user, parsed.data.id);
  if (!access) return { ok: false, error: "Leçon introuvable." };
  const where = and(eq(s.notes.userId, user.id), eq(s.notes.lessonId, access.lesson.id));
  const [existing] = await db.select({ id: s.notes.id }).from(s.notes).where(where).limit(1);
  const now = new Date();
  if (parsed.data.body.trim() === "") {
    if (existing) await db.delete(s.notes).where(where);
  } else if (existing) {
    await db.update(s.notes).set({ body: parsed.data.body, updatedAt: now }).where(where);
  } else {
    await db.insert(s.notes).values({ id: newId(), userId: user.id, courseId: access.course.id, lessonId: access.lesson.id, body: parsed.data.body });
    await awardXp(user.id, "note", 0, access.lesson.id); // met à jour la série et les badges (« première note »)
  }
  revalidatePath("/mes-notes");
  return { ok: true, savedAt: now.toISOString() };
}

export async function deleteNoteAction(noteId: string): Promise<ActionResult> {
  const user = await requireUser();
  const id = idSchema.safeParse(noteId);
  if (!id.success) return { ok: false, error: "Note invalide." };
  await db.delete(s.notes).where(and(eq(s.notes.id, id.data), eq(s.notes.userId, user.id)));
  revalidatePath("/mes-notes");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Avis                                                                 */
/* ------------------------------------------------------------------ */

const reviewSchema = z.object({ courseId: idSchema, rating: z.number().int().min(1).max(5), comment: z.string().trim().max(2000).optional() });

/** Note un cours (1–5 + commentaire) à partir de 30 % de progression ; recalcule la moyenne du cours. */
export async function submitReviewAction(input: { courseId: string; rating: number; comment?: string }): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Choisissez une note de 1 à 5 (commentaire : 2 000 caractères maximum)." };
  const { courseId, rating, comment } = parsed.data;
  const [enrollment] = await db.select().from(s.enrollments).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, courseId))).limit(1);
  if (!enrollment) return { ok: false, error: "Seuls les étudiants inscrits peuvent noter ce cours." };
  if (enrollment.status !== "completed" && enrollment.progressPct < 30) return { ok: false, error: "Vous pourrez donner votre avis à partir de 30 % de progression." };
  const now = new Date();
  const [existing] = await db.select({ id: s.reviews.id }).from(s.reviews).where(and(eq(s.reviews.courseId, courseId), eq(s.reviews.userId, user.id))).limit(1);
  if (existing) await db.update(s.reviews).set({ rating, comment: comment || null, updatedAt: now }).where(eq(s.reviews.id, existing.id));
  else await db.insert(s.reviews).values({ id: newId(), courseId, userId: user.id, rating, comment: comment || null });
  const [agg] = await db.select({ avg: avg(s.reviews.rating), n: count() }).from(s.reviews).where(eq(s.reviews.courseId, courseId));
  await db
    .update(s.courses)
    .set({ ratingAvg: agg?.avg ? Math.round(Number(agg.avg) * 10) / 10 : null, ratingCount: agg?.n ?? 0 })
    .where(eq(s.courses.id, courseId));
  await awardXp(user.id, "review", 0, courseId);
  revalidatePath("/mes-cours");
  revalidatePath("/cours");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Classes                                                              */
/* ------------------------------------------------------------------ */

const codeSchema = z.string().trim().min(4).max(24).regex(/^[A-Za-z0-9]+$/);

/** Rejoindre une classe par son code : membre, école de l'étudiant, inscription aux cours de la classe (et du parcours). */
export async function joinCohortAction(code: string): Promise<ActionResult<{ cohortId: string; name: string }>> {
  const user = await requireUser();
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return { ok: false, error: "Code de classe invalide." };
  const [cohort] = await db.select().from(s.cohorts).where(eq(s.cohorts.joinCode, parsed.data.toUpperCase())).limit(1);
  if (!cohort || cohort.archivedAt) return { ok: false, error: "Cette classe n'existe pas ou n'accepte plus de nouveaux membres." };
  await db.insert(s.cohortMembers).values({ cohortId: cohort.id, userId: user.id }).onConflictDoNothing();
  const schoolId = cohort.schoolId ?? user.schoolId;
  if (cohort.schoolId && user.schoolId !== cohort.schoolId) await db.update(s.users).set({ schoolId: cohort.schoolId }).where(eq(s.users.id, user.id));

  const direct = await db.select({ courseId: s.cohortCourses.courseId }).from(s.cohortCourses).where(eq(s.cohortCourses.cohortId, cohort.id));
  const courseIds = new Set(direct.map((c) => c.courseId));
  if (cohort.programId) {
    const pc = await db.select({ courseId: s.programCourses.courseId }).from(s.programCourses).where(eq(s.programCourses.programId, cohort.programId));
    pc.forEach((c) => courseIds.add(c.courseId));
    await db.insert(s.programEnrollments).values({ userId: user.id, programId: cohort.programId }).onConflictDoNothing();
  }
  if (courseIds.size > 0) {
    const published = await db.select({ id: s.courses.id }).from(s.courses).where(and(inArray(s.courses.id, [...courseIds]), eq(s.courses.status, "published")));
    for (const c of published) await enrollUser(user.id, c.id, { schoolId, programId: cohort.programId });
  }
  revalidatePath("/", "layout");
  return { ok: true, cohortId: cohort.id, name: cohort.name };
}

/** Quitte une classe (les inscriptions aux cours sont conservées). */
export async function leaveCohortAction(cohortId: string): Promise<ActionResult> {
  const user = await requireUser();
  const id = idSchema.safeParse(cohortId);
  if (!id.success) return { ok: false, error: "Classe invalide." };
  await db.delete(s.cohortMembers).where(and(eq(s.cohortMembers.cohortId, id.data), eq(s.cohortMembers.userId, user.id)));
  revalidatePath("/mes-classes");
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Préférences : classement                                             */
/* ------------------------------------------------------------------ */

/** Affiche ou retire l'utilisateur du classement public. */
export async function setLeaderboardVisibilityAction(visible: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const prefs = { ...(user.preferences ?? {}), leaderboardOptOut: !visible };
  await db.update(s.users).set({ preferences: prefs, updatedAt: new Date() }).where(eq(s.users.id, user.id));
  revalidatePath("/classement");
  return { ok: true };
}
