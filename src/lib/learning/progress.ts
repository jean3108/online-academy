/**
 * Progression, inscriptions et fin de cours (module serveur, appelé par les actions et les pages).
 * Règle de complétion d'un cours : toutes les leçons publiées terminées ET tous les quiz `graded`/`final`
 * publiés du cours réussis au moins une fois.
 */
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { awardXp, XP } from "@/lib/gamification";
import { newCode, newId } from "@/lib/ids";
import { notify } from "@/lib/notifications";

/** Inscrit (idempotent) un utilisateur à un cours publié. Renvoie `true` si une inscription a été créée. */
export async function enrollUser(userId: string, courseId: string, opts: { programId?: string | null; schoolId?: string | null } = {}): Promise<boolean> {
  const [existing] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.courseId, courseId))).limit(1);
  if (existing) return false;
  const inserted = await db
    .insert(s.enrollments)
    .values({ id: newId(), userId, courseId, programId: opts.programId ?? null, schoolId: opts.schoolId ?? null })
    .onConflictDoNothing()
    .returning({ id: s.enrollments.id });
  if (inserted.length === 0) return false;
  await db.update(s.courses).set({ enrollmentCount: sql`${s.courses.enrollmentCount} + 1` }).where(eq(s.courses.id, courseId));
  return true;
}

export interface ProgressResult {
  pct: number;
  completedLessons: number;
  totalLessons: number;
  courseCompleted: boolean;
  /** Vrai si le cours vient d'être terminé par cet appel. */
  justCompleted: boolean;
  certificateId: string | null;
}

/** Recalcule la progression d'une inscription ; termine le cours (certificat, XP, notification) si les conditions sont remplies. */
export async function recomputeProgress(userId: string, courseId: string): Promise<ProgressResult> {
  const [enrollment] = await db.select().from(s.enrollments).where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.courseId, courseId))).limit(1);
  const lessons = await db.select({ id: s.lessons.id }).from(s.lessons).where(and(eq(s.lessons.courseId, courseId), eq(s.lessons.status, "published")));
  const done = lessons.length
    ? await db
        .select({ id: s.lessonProgress.lessonId })
        .from(s.lessonProgress)
        .where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.courseId, courseId), eq(s.lessonProgress.status, "completed"), inArray(s.lessonProgress.lessonId, lessons.map((l) => l.id))))
    : [];
  const total = lessons.length;
  const pct = total === 0 ? 0 : Math.round((done.length / total) * 100);
  const result: ProgressResult = { pct, completedLessons: done.length, totalLessons: total, courseCompleted: enrollment?.status === "completed", justCompleted: false, certificateId: null };
  if (!enrollment) return result;

  const gated = await db
    .select({ id: s.quizzes.id, kind: s.quizzes.kind })
    .from(s.quizzes)
    .where(and(eq(s.quizzes.courseId, courseId), eq(s.quizzes.status, "published"), inArray(s.quizzes.kind, ["graded", "final"])));
  let quizzesOk = true;
  const best: number[] = [];
  if (gated.length) {
    const attempts = await db
      .select({ quizId: s.quizAttempts.quizId, passed: s.quizAttempts.passed, score: s.quizAttempts.score })
      .from(s.quizAttempts)
      .where(and(eq(s.quizAttempts.userId, userId), inArray(s.quizAttempts.quizId, gated.map((q) => q.id))));
    for (const q of gated) {
      const mine = attempts.filter((a) => a.quizId === q.id);
      if (!mine.some((a) => a.passed)) quizzesOk = false;
      if (mine.length) best.push(Math.max(...mine.map((a) => a.score)));
    }
  }

  const complete = total > 0 && done.length === total && quizzesOk;
  const alreadyCompleted = enrollment.status === "completed";
  await db
    .update(s.enrollments)
    .set({
      progressPct: complete ? 100 : Math.min(pct, 99),
      status: complete ? "completed" : "active",
      completedAt: complete ? (enrollment.completedAt ?? new Date()) : null,
    })
    .where(eq(s.enrollments.id, enrollment.id));
  result.pct = complete ? 100 : Math.min(pct, 99);
  result.courseCompleted = complete;
  if (!complete) return result;

  const certificateId = await ensureCourseCertificate(userId, courseId, enrollment.schoolId, best.length ? Math.round(best.reduce((a, b) => a + b, 0) / best.length) : null);
  result.certificateId = certificateId;
  if (!alreadyCompleted) {
    result.justCompleted = true;
    const [course] = await db.select({ title: s.courses.title, slug: s.courses.slug }).from(s.courses).where(eq(s.courses.id, courseId)).limit(1);
    await awardXp(userId, "course_completed", XP.courseCompleted, courseId);
    await notify(userId, { type: "certificate", title: "Cours terminé : votre certificat est prêt", body: course?.title ?? null, url: `/certificats/${certificateId}` });
    await checkProgramCompletion(userId, courseId);
  }
  return result;
}

async function ensureCourseCertificate(userId: string, courseId: string, enrollmentSchoolId: string | null, score: number | null): Promise<string> {
  const [existing] = await db.select({ id: s.certificates.id }).from(s.certificates).where(and(eq(s.certificates.userId, userId), eq(s.certificates.courseId, courseId))).limit(1);
  if (existing) return existing.id;
  const [[user], [course]] = await Promise.all([
    db.select({ name: s.users.name, schoolId: s.users.schoolId }).from(s.users).where(eq(s.users.id, userId)).limit(1),
    db.select({ title: s.courses.title, hours: s.courses.durationHours }).from(s.courses).where(eq(s.courses.id, courseId)).limit(1),
  ]);
  const schoolId = enrollmentSchoolId ?? user?.schoolId ?? null;
  const [school] = schoolId ? await db.select({ name: s.schools.name }).from(s.schools).where(eq(s.schools.id, schoolId)).limit(1) : [];
  const id = newCode(12);
  await db.insert(s.certificates).values({ id, userId, courseId, schoolId, data: { studentName: user?.name ?? "Étudiant", title: course?.title ?? "Cours", hours: course?.hours ?? null, score, schoolName: school?.name ?? null } });
  return id;
}

/** Si le cours terminé ferme un parcours auquel l'étudiant est inscrit, marque le parcours terminé et émet son certificat. */
async function checkProgramCompletion(userId: string, courseId: string): Promise<void> {
  const links = await db.select({ programId: s.programCourses.programId }).from(s.programCourses).where(eq(s.programCourses.courseId, courseId));
  for (const { programId } of links) {
    const [pe] = await db.select().from(s.programEnrollments).where(and(eq(s.programEnrollments.userId, userId), eq(s.programEnrollments.programId, programId))).limit(1);
    if (!pe || pe.completedAt) continue;
    const required = await db.select({ courseId: s.programCourses.courseId }).from(s.programCourses).where(and(eq(s.programCourses.programId, programId), eq(s.programCourses.isRequired, true)));
    if (required.length === 0) continue;
    const completed = await db
      .select({ courseId: s.enrollments.courseId })
      .from(s.enrollments)
      .where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.status, "completed"), inArray(s.enrollments.courseId, required.map((r) => r.courseId))));
    if (completed.length < required.length) continue;
    await db.update(s.programEnrollments).set({ completedAt: new Date() }).where(and(eq(s.programEnrollments.userId, userId), eq(s.programEnrollments.programId, programId)));
    const [[program], [user]] = await Promise.all([
      db.select({ title: s.programs.title, officialTitle: s.programs.officialTitle, hours: s.programs.durationHours, schoolId: s.programs.schoolId }).from(s.programs).where(eq(s.programs.id, programId)).limit(1),
      db.select({ name: s.users.name, schoolId: s.users.schoolId }).from(s.users).where(eq(s.users.id, userId)).limit(1),
    ]);
    if (!program) continue;
    const schoolId = program.schoolId ?? user?.schoolId ?? null;
    const [school] = schoolId ? await db.select({ name: s.schools.name }).from(s.schools).where(eq(s.schools.id, schoolId)).limit(1) : [];
    const id = newCode(12);
    await db.insert(s.certificates).values({ id, userId, programId, schoolId, data: { studentName: user?.name ?? "Étudiant", title: program.officialTitle ?? program.title, hours: program.hours ?? null, score: null, schoolName: school?.name ?? null } });
    await notify(userId, { type: "certificate", title: "Parcours terminé : votre certificat est prêt", body: program.title, url: `/certificats/${id}` });
  }
}

/**
 * Marque une leçon comme terminée pour un utilisateur déjà autorisé (XP + progression du cours).
 * `lesson` doit avoir été chargée et vérifiée par l'appelant (publication, accès).
 */
export async function markLessonCompleted(userId: string, lesson: { id: string; courseId: string }): Promise<{ newlyCompleted: boolean; progress: ProgressResult }> {
  const now = new Date();
  const [existing] = await db.select().from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.lessonId, lesson.id))).limit(1);
  const newlyCompleted = existing?.status !== "completed";
  if (!existing) {
    await db.insert(s.lessonProgress).values({ userId, lessonId: lesson.id, courseId: lesson.courseId, status: "completed", completedAt: now, updatedAt: now }).onConflictDoNothing();
  } else if (newlyCompleted) {
    await db.update(s.lessonProgress).set({ status: "completed", completedAt: now, updatedAt: now }).where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.lessonId, lesson.id)));
  }
  if (newlyCompleted) await awardXp(userId, "lesson", XP.lesson, lesson.id);
  const progress = await recomputeProgress(userId, lesson.courseId);
  return { newlyCompleted, progress };
}
