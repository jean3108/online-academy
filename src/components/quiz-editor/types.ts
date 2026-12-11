import type { QuizQuestion, QuizSettings } from "@/lib/quiz/types";

export type QuizKindValue = "practice" | "graded" | "final";

export interface EditorQuiz {
  title: string;
  description: string;
  kind: QuizKindValue;
  status: "draft" | "published";
  settings: QuizSettings;
  questions: QuizQuestion[];
  lessonId: string | null;
}

export interface LessonOption {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
}

export interface QuizStats {
  attempts: number;
  students: number;
  avgScore: number | null;
  passRate: number | null;
  avgDurationSec: number | null;
  /** Taux de réussite (0–100) par identifiant de question ; `null` si aucune réponse. */
  perQuestion: Record<string, { successRate: number | null; answered: number }>;
}

export interface AssistantInit {
  provider: { label: string; real: boolean; model: string | null };
  quotaRemaining: number | null;
  thread: {
    generationId: string;
    messages: { role: "user" | "assistant"; content: string }[];
    proposals: QuizQuestion[];
    accepted: string[];
    rejected: string[];
  } | null;
}
