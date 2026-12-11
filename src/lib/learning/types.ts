/**
 * Types partagés (serveur + navigateur) du moteur de leçon. Aucune dépendance serveur ici :
 * ce module peut être importé par des composants "use client".
 */
import type { PlayerQuestion, QuestionResult, QuizFeedbackMode, QuizKind } from "@/lib/quiz/grade";
import type { QuizQuestion } from "@/lib/quiz/types";

export interface AttemptSummary {
  score: number;
  passed: boolean;
  /** Date ISO. */
  at: string;
  durationSec: number | null;
}

/** Quiz prêt à être joué dans le navigateur. */
export interface QuizRenderData {
  id: string;
  title: string;
  description?: string;
  kind: QuizKind;
  feedback: QuizFeedbackMode;
  passingScore: number;
  maxAttempts?: number;
  timeLimitMinutes?: number;
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
  /** Questions SANS réponses ni explications. */
  questions: PlayerQuestion[];
  /**
   * Questions complètes — fournies UNIQUEMENT pour un quiz d'entraînement à correction immédiate.
   * Pour un quiz noté ou final, ce champ est toujours absent : le client ne reçoit jamais les réponses.
   */
  answerKey?: QuizQuestion[];
  /** Tentatives enregistrées de l'utilisateur (de la plus récente à la plus ancienne). */
  attempts: AttemptSummary[];
}

export interface ExerciseState {
  solved: boolean;
  attempts: number;
  lastCode?: string | null;
}

export type LessonMode = "learn" | "preview";

/** Contexte d'affichage d'une leçon (`BlockRenderer`). Entièrement sérialisable. */
export interface LessonRenderContext {
  courseId: string;
  lessonId: string;
  userId?: string | null;
  mode: LessonMode;
  /** Quiz référencés par les blocs, indexés par id de quiz. */
  quizzes: Record<string, QuizRenderData>;
  /** Résultats d'exercices / mini-jeux, indexés par id de bloc. */
  exercises: Record<string, ExerciseState>;
  /** Cartes mémoire déjà révisées : clé `<lessonId>:<blockId>:<index>` → date d'échéance ISO. */
  flashcards: Record<string, { dueAt: string; reps: number }>;
}

export type QuizSubmitResult =
  | {
      ok: true;
      score: number;
      earned: number;
      total: number;
      passed: boolean;
      passingScore: number;
      correctCount: number;
      questionCount: number;
      /** Absent en mode 'never'. */
      results?: QuestionResult[];
      /** Vrai si la tentative a été enregistrée en base. */
      saved: boolean;
      attemptsUsed: number;
      attemptsLeft: number | null;
    }
  | { ok: false; error: string; code: "not_found" | "max_attempts" | "invalid" | "forbidden" };

export type ExerciseSaveResult = { ok: true; saved: boolean; solved: boolean; attempts: number } | { ok: false; error: string };

export type FlashcardRating = "again" | "hard" | "good" | "easy";
export type FlashcardReviewResult = { ok: true; saved: boolean; intervalDays: number; dueAt: string } | { ok: false; error: string };
