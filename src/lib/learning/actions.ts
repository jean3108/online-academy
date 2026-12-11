"use server";
/**
 * Actions serveur de persistance du moteur de leçon : tentatives de quiz, résultats d'exercices / mini-jeux,
 * révisions de cartes mémoire. Chaque action recharge les données de référence en base : on ne fait jamais
 * confiance au navigateur pour le barème, les bonnes réponses ou l'appartenance d'un bloc à une leçon.
 */
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, getCurrentUser } from "@/lib/auth";
import { awardXp, XP } from "@/lib/gamification";
import { revalidatePath } from "next/cache";
import { getLessonAccess, isEnrolled } from "./access";
import { markLessonCompleted, recomputeProgress } from "./progress";
import { newId } from "@/lib/ids";
import { gradeQuiz, quizAnswersSchema, resolveFeedbackMode, resolvePassingScore, toScoreOnly } from "@/lib/quiz/grade";
import { quizSettingsSchema } from "@/lib/quiz/types";
import { dueDate, INITIAL_CARD_STATE, nextCardState } from "./sm2";
import type { ExerciseSaveResult, FlashcardReviewResult, QuizSubmitResult } from "./types";

const idSchema = z.string().min(1).max(100);

/* ------------------------------------------------------------------ */
/* Quiz                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Note une tentative de quiz côté serveur et l'enregistre si l'utilisateur est connecté.
 * - Le quiz est rechargé en base : le navigateur ne fournit QUE ses réponses ;
 * - `maxAttempts` est vérifié pour les utilisateurs connectés ;
 * - mode 'never' : seul le score est renvoyé ; mode 'end' : correction détaillée ;
 * - `options.preview` (réservé aux gestionnaires du cours) : aucune persistance ni limite de tentatives.
 */
export async function submitQuizAttempt(
  quizId: string,
  answers: unknown,
  durationSec?: number,
  options?: { preview?: boolean },
): Promise<QuizSubmitResult> {
  const id = idSchema.safeParse(quizId);
  const parsedAnswers = quizAnswersSchema.safeParse(answers);
  if (!id.success || !parsedAnswers.success) return { ok: false, error: "Réponses invalides. Rechargez la page et réessayez.", code: "invalid" };

  const [quiz] = await db.select().from(s.quizzes).where(eq(s.quizzes.id, id.data)).limit(1);
  if (!quiz) return { ok: false, error: "Ce quiz est introuvable.", code: "not_found" };

  const user = await getCurrentUser();
  const manager = await canManageCourse(user, quiz.courseId);
  if (quiz.status !== "published" && !manager) return { ok: false, error: "Ce quiz n'est pas disponible.", code: "not_found" };
  const preview = options?.preview === true && manager;

  const parsedSettings = quizSettingsSchema.safeParse(quiz.settings ?? {});
  const settings = parsedSettings.success ? parsedSettings.data : {};
  const feedback = resolveFeedbackMode(quiz.kind, settings);
  const passingScore = resolvePassingScore(settings);

  let attemptsUsed = 0;
  const persist = Boolean(user) && !preview;
  if (user && persist) {
    const [row] = await db
      .select({ n: count() })
      .from(s.quizAttempts)
      .where(and(eq(s.quizAttempts.quizId, quiz.id), eq(s.quizAttempts.userId, user.id)));
    attemptsUsed = row?.n ?? 0;
    if (settings.maxAttempts && attemptsUsed >= settings.maxAttempts) {
      return { ok: false, error: "Vous avez utilisé toutes vos tentatives pour ce quiz.", code: "max_attempts" };
    }
  }

  const grade = gradeQuiz(quiz.questions, parsedAnswers.data, { passingScore });

  if (user && persist) {
    const duration = typeof durationSec === "number" && Number.isFinite(durationSec) ? Math.min(Math.max(0, Math.round(durationSec)), 86_400) : null;
    await db.insert(s.quizAttempts).values({
      id: newId(),
      quizId: quiz.id,
      userId: user.id,
      answers: parsedAnswers.data,
      score: grade.score,
      passed: grade.passed,
      durationSec: duration,
      completedAt: new Date(),
    });
    attemptsUsed += 1;
    await afterQuizAttempt(user, quiz, grade.passed, grade.score);
  }

  const base = {
    ok: true as const,
    score: grade.score,
    earned: grade.earned,
    total: grade.total,
    passed: grade.passed,
    passingScore,
    correctCount: feedback === "never" ? 0 : grade.correctCount,
    questionCount: grade.questionCount,
    saved: persist && Boolean(user),
    attemptsUsed,
    attemptsLeft: settings.maxAttempts ? Math.max(0, settings.maxAttempts - attemptsUsed) : null,
  };
  if (feedback === "never") {
    const scoreOnly = toScoreOnly(grade);
    return { ...base, score: scoreOnly.score };
  }
  return { ...base, results: grade.results };
}

/**
 * Effets de bord d'une tentative enregistrée : XP, série, badges, et complétion automatique de la leçon
 * (leçon de type quiz dont le quiz est réussi) pour un étudiant inscrit. Un échec ici n'invalide pas la tentative.
 */
async function afterQuizAttempt(user: s.User, quiz: s.Quiz, passed: boolean, score: number): Promise<void> {
  try {
    if (!(await isEnrolled(user.id, quiz.courseId))) return; // pas d'XP ni de progression hors inscription
    if (passed) {
      await awardXp(user.id, "quiz", XP.quizPassed, quiz.id);
      if (score >= 100) await awardXp(user.id, "quiz_perfect", XP.quizPerfect, quiz.id);
    } else {
      await awardXp(user.id, "quiz_try", 0, quiz.id);
    }
    if (quiz.lessonId) {
      const access = await getLessonAccess(user, quiz.lessonId);
      if (access?.enrolled && access.lesson.status === "published") {
        if (passed && access.lesson.kind === "quiz") await markLessonCompleted(user.id, access.lesson);
        else await recomputeProgress(user.id, access.course.id);
        revalidatePath(`/apprendre/${access.course.slug}`, "layout");
      }
    }
  } catch (error) {
    console.error("[learning] effets de bord du quiz", error);
  }
}

/* ------------------------------------------------------------------ */
/* Exercices et mini-jeux                                               */
/* ------------------------------------------------------------------ */

const SOLVABLE_TYPES = new Set(["exercise", "parsons", "match", "fill"]);

const exerciseInputSchema = z.object({
  lessonId: idSchema,
  blockId: idSchema,
  solved: z.boolean(),
  code: z.string().max(20_000).optional(),
});

/**
 * Enregistre une tentative d'exercice / de mini-jeu. Un exercice déjà réussi le reste (on n'efface jamais
 * une réussite). Le résultat est calculé dans le navigateur (exécution du code de l'étudiant) : il sert à la
 * progression, pas à la certification. Sans connexion : rien n'est enregistré (`saved: false`).
 */
export async function saveExerciseResult(input: { lessonId: string; blockId: string; solved: boolean; code?: string }): Promise<ExerciseSaveResult> {
  const parsed = exerciseInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Données invalides." };
  const { lessonId, blockId, solved, code } = parsed.data;

  const user = await getCurrentUser();
  if (!user) return { ok: true, saved: false, solved, attempts: 0 };

  const [lesson] = await db.select({ id: s.lessons.id, courseId: s.lessons.courseId, blocks: s.lessons.blocks }).from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
  const block = lesson?.blocks.find((b) => b.id === blockId);
  if (!lesson || !block || !SOLVABLE_TYPES.has(block.type)) return { ok: false, error: "Exercice introuvable." };

  const where = and(eq(s.exerciseResults.userId, user.id), eq(s.exerciseResults.lessonId, lessonId), eq(s.exerciseResults.blockId, blockId));
  const [existing] = await db.select().from(s.exerciseResults).where(where).limit(1);
  const now = new Date();
  const firstSolve = solved && !existing?.solved && (await isEnrolled(user.id, lesson.courseId));
  if (existing) {
    const nowSolved = existing.solved || solved;
    await db
      .update(s.exerciseResults)
      .set({
        solved: nowSolved,
        attempts: existing.attempts + 1,
        lastCode: code ?? existing.lastCode,
        solvedAt: existing.solvedAt ?? (solved ? now : null),
        updatedAt: now,
      })
      .where(where);
    if (firstSolve) await awardXp(user.id, "exercise", block.type === "exercise" ? XP.exercise : XP.game, `${lessonId}:${blockId}`);
    return { ok: true, saved: true, solved: nowSolved, attempts: existing.attempts + 1 };
  }
  await db.insert(s.exerciseResults).values({
    userId: user.id,
    lessonId,
    blockId,
    solved,
    attempts: 1,
    lastCode: code ?? null,
    solvedAt: solved ? now : null,
    updatedAt: now,
  });
  if (firstSolve) await awardXp(user.id, "exercise", block.type === "exercise" ? XP.exercise : XP.game, `${lessonId}:${blockId}`);
  return { ok: true, saved: true, solved, attempts: 1 };
}

/* ------------------------------------------------------------------ */
/* Cartes mémoire                                                       */
/* ------------------------------------------------------------------ */

const reviewInputSchema = z.object({
  lessonId: idSchema,
  blockId: idSchema,
  index: z.number().int().min(0).max(999),
  rating: z.enum(["again", "hard", "good", "easy"]),
});

/** Enregistre l'auto-évaluation d'une carte et planifie sa prochaine révision (type SM-2). */
export async function reviewFlashcard(input: { lessonId: string; blockId: string; index: number; rating: "again" | "hard" | "good" | "easy" }): Promise<FlashcardReviewResult> {
  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Données invalides." };
  const { lessonId, blockId, index, rating } = parsed.data;

  const now = new Date();
  const user = await getCurrentUser();
  if (!user) {
    const next = nextCardState(INITIAL_CARD_STATE, rating);
    return { ok: true, saved: false, intervalDays: next.intervalDays, dueAt: dueDate(now, next.intervalDays).toISOString() };
  }

  const [lesson] = await db.select({ courseId: s.lessons.courseId, blocks: s.lessons.blocks }).from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
  const block = lesson?.blocks.find((b) => b.id === blockId);
  if (!lesson || !block || block.type !== "flashcards" || index >= block.cards.length) return { ok: false, error: "Carte introuvable." };

  const cardKey = `${lessonId}:${blockId}:${index}`;
  const where = and(eq(s.flashcardReviews.userId, user.id), eq(s.flashcardReviews.cardKey, cardKey));
  const [existing] = await db.select().from(s.flashcardReviews).where(where).limit(1);
  const next = nextCardState(existing ? { ease: existing.ease, intervalDays: existing.intervalDays, reps: existing.reps } : INITIAL_CARD_STATE, rating);
  const dueAt = dueDate(now, next.intervalDays);
  if (existing) {
    await db.update(s.flashcardReviews).set({ ...next, dueAt, updatedAt: now }).where(where);
  } else {
    await db.insert(s.flashcardReviews).values({ userId: user.id, cardKey, courseId: lesson.courseId, ...next, dueAt, updatedAt: now });
  }
  // 1 XP « carte » par carte et par jour (idempotent par type + référence).
  if (await isEnrolled(user.id, lesson.courseId)) await awardXp(user.id, "flashcard", XP.flashcard, `${cardKey}:${new Date().toISOString().slice(0, 10)}`);
  revalidatePath("/revisions");
  return { ok: true, saved: true, intervalDays: next.intervalDays, dueAt: dueAt.toISOString() };
}
