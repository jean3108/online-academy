import "server-only";
import { and, desc, eq, inArray, like } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { Block } from "@/lib/blocks/types";
import { quizSettingsSchema, type QuizSettings } from "@/lib/quiz/types";
import { resolveFeedbackMode, resolvePassingScore, sanitizeQuestionsForClient } from "@/lib/quiz/grade";
import type { AttemptSummary, ExerciseState, LessonMode, LessonRenderContext, QuizRenderData } from "./types";

type LessonLike = Pick<s.Lesson, "id" | "courseId" | "blocks">;

export function quizBlockIds(blocks: readonly Block[]): string[] {
  return Array.from(new Set(blocks.flatMap((b) => (b.type === "quiz" ? [b.quizId] : []))));
}

/**
 * Prépare un quiz pour le navigateur. Pour un quiz noté / final, aucune réponse n'est incluse.
 * `seed` rend l'ordre des questions stable pour un même utilisateur et un même nombre de tentatives.
 */
export function buildQuizRenderData(quiz: s.Quiz, attempts: AttemptSummary[], seed: string): QuizRenderData {
  const parsed = quizSettingsSchema.safeParse(quiz.settings ?? {});
  const settings: QuizSettings = parsed.success ? parsed.data : {};
  const feedback = resolveFeedbackMode(quiz.kind, settings);
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  const data: QuizRenderData = {
    id: quiz.id,
    title: quiz.title,
    kind: quiz.kind,
    feedback,
    passingScore: resolvePassingScore(settings),
    shuffleQuestions: settings.shuffleQuestions === true,
    shuffleChoices: settings.shuffleChoices === true,
    questions: sanitizeQuestionsForClient(questions, {
      seed,
      shuffleQuestions: settings.shuffleQuestions,
      shuffleChoices: settings.shuffleChoices,
    }),
    attempts,
  };
  if (quiz.description) data.description = quiz.description;
  if (settings.maxAttempts) data.maxAttempts = settings.maxAttempts;
  if (settings.timeLimitMinutes) data.timeLimitMinutes = settings.timeLimitMinutes;
  // Seul un quiz d'entraînement à correction immédiate reçoit sa grille de correction.
  if (quiz.kind === "practice" && feedback === "immediate") data.answerKey = questions;
  return data;
}

/**
 * Charge en une passe tout ce dont le rendu d'une leçon a besoin : quiz référencés (du MÊME cours uniquement),
 * tentatives de l'utilisateur, résultats d'exercices et état des cartes mémoire.
 */
export async function loadLessonRenderData(
  lesson: LessonLike,
  user: Pick<s.User, "id"> | null,
  mode: LessonMode = "learn",
): Promise<LessonRenderContext> {
  const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
  const ctx: LessonRenderContext = {
    courseId: lesson.courseId,
    lessonId: lesson.id,
    userId: user?.id ?? null,
    mode,
    quizzes: {},
    exercises: {},
    flashcards: {},
  };

  const quizIds = quizBlockIds(blocks);
  const hasFlashcards = blocks.some((b) => b.type === "flashcards");

  const [quizRows, attemptRows, exerciseRows, flashRows] = await Promise.all([
    quizIds.length
      ? db
          .select()
          .from(s.quizzes)
          .where(and(inArray(s.quizzes.id, quizIds), eq(s.quizzes.courseId, lesson.courseId)))
      : Promise.resolve([] as s.Quiz[]),
    user && quizIds.length
      ? db
          .select()
          .from(s.quizAttempts)
          .where(and(eq(s.quizAttempts.userId, user.id), inArray(s.quizAttempts.quizId, quizIds)))
          .orderBy(desc(s.quizAttempts.createdAt))
      : Promise.resolve([] as s.QuizAttempt[]),
    user
      ? db
          .select()
          .from(s.exerciseResults)
          .where(and(eq(s.exerciseResults.userId, user.id), eq(s.exerciseResults.lessonId, lesson.id)))
      : Promise.resolve([]),
    user && hasFlashcards
      ? db
          .select()
          .from(s.flashcardReviews)
          .where(and(eq(s.flashcardReviews.userId, user.id), like(s.flashcardReviews.cardKey, `${lesson.id}:%`)))
      : Promise.resolve([]),
  ]);

  const attemptsByQuiz = new Map<string, AttemptSummary[]>();
  for (const a of attemptRows) {
    const list = attemptsByQuiz.get(a.quizId) ?? [];
    list.push({ score: a.score, passed: a.passed, at: (a.completedAt ?? a.createdAt).toISOString(), durationSec: a.durationSec ?? null });
    attemptsByQuiz.set(a.quizId, list);
  }

  for (const quiz of quizRows) {
    // Un brouillon n'est visible que par la prévisualisation (l'éditeur enseignant).
    if (quiz.status !== "published" && mode !== "preview") continue;
    const attempts = attemptsByQuiz.get(quiz.id) ?? [];
    ctx.quizzes[quiz.id] = buildQuizRenderData(quiz, attempts, `${user?.id ?? "anon"}:${quiz.id}:${attempts.length}`);
  }

  for (const r of exerciseRows) {
    const state: ExerciseState = { solved: r.solved, attempts: r.attempts, lastCode: r.lastCode };
    ctx.exercises[r.blockId] = state;
  }
  for (const f of flashRows) ctx.flashcards[f.cardKey] = { dueAt: f.dueAt.toISOString(), reps: f.reps };

  return ctx;
}
