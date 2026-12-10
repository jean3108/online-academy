/**
 * Types des quiz (colonne JSON `quizzes.questions`). CONTRAT partagé entre l'import de contenu,
 * le lecteur de quiz étudiant, l'éditeur enseignant et la génération par IA.
 */
import { z } from "zod";

export const questionTypes = ["single", "multiple", "truefalse", "short", "numeric", "ordering", "matching"] as const;
export const difficulties = ["facile", "moyen", "difficile"] as const;

const qBase = {
  id: z.string().min(1),
  /** Énoncé en Markdown (peut contenir du code). */
  prompt: z.string().min(1),
  /** Explication affichée après réponse (Markdown). */
  explanation: z.string().optional(),
  points: z.number().positive().default(1),
  difficulty: z.enum(difficulties).optional(),
  tags: z.array(z.string()).optional(),
};

const choice = z.object({
  id: z.string().min(1),
  /** Markdown en ligne. */
  text: z.string().min(1),
  correct: z.boolean().default(false),
  /** Retour spécifique à ce choix (pourquoi c'est juste/faux). */
  feedback: z.string().optional(),
});

/** QCM à réponse unique. */
export const singleQuestion = z.object({ ...qBase, type: z.literal("single"), choices: z.array(choice).min(2) });
/** QCM à réponses multiples. */
export const multipleQuestion = z.object({ ...qBase, type: z.literal("multiple"), choices: z.array(choice).min(2) });
export const trueFalseQuestion = z.object({ ...qBase, type: z.literal("truefalse"), answer: z.boolean() });
/** Réponse courte : comparaison insensible à la casse/espaces avec `answers` (ou regex si `regex: true`). */
export const shortQuestion = z.object({
  ...qBase,
  type: z.literal("short"),
  answers: z.array(z.string()).min(1),
  regex: z.boolean().optional(),
  caseSensitive: z.boolean().optional(),
  placeholder: z.string().optional(),
});
export const numericQuestion = z.object({
  ...qBase,
  type: z.literal("numeric"),
  answer: z.number(),
  tolerance: z.number().nonnegative().default(0),
  unit: z.string().optional(),
});
/** Remettre des éléments dans le bon ordre (`items` est donné dans l'ordre correct). */
export const orderingQuestion = z.object({ ...qBase, type: z.literal("ordering"), items: z.array(z.string()).min(2) });
/** Associer chaque élément de gauche à son élément de droite. */
export const matchingQuestion = z.object({
  ...qBase,
  type: z.literal("matching"),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(2),
});

export const questionSchema = z.discriminatedUnion("type", [
  singleQuestion,
  multipleQuestion,
  trueFalseQuestion,
  shortQuestion,
  numericQuestion,
  orderingQuestion,
  matchingQuestion,
]);
export const questionsSchema = z.array(questionSchema);

export type QuizQuestion = z.infer<typeof questionSchema>;
export type QuestionType = QuizQuestion["type"];

export const quizSettingsSchema = z.object({
  /** Score minimal de réussite en % (défaut 70). */
  passingScore: z.number().min(0).max(100).optional(),
  shuffleQuestions: z.boolean().optional(),
  shuffleChoices: z.boolean().optional(),
  /** Nombre maximal de tentatives (absent = illimité). */
  maxAttempts: z.number().int().positive().optional(),
  /** Limite de temps en minutes. */
  timeLimitMinutes: z.number().positive().optional(),
  /** 'immediate' : correction après chaque question ; 'end' : à la fin ; 'never' : score seulement. */
  feedback: z.enum(["immediate", "end", "never"]).optional(),
});
export type QuizSettings = z.infer<typeof quizSettingsSchema>;

/**
 * Réponses d'une tentative, indexées par id de question :
 * - single: id du choix ; multiple: ids des choix ; truefalse: boolean ; short: string ; numeric: number ;
 * - ordering: items dans l'ordre choisi ; matching: { [left]: right }.
 */
export type QuizAnswer = string | string[] | boolean | number | Record<string, string> | null;
export type QuizAnswers = Record<string, QuizAnswer>;

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single: "Choix unique",
  multiple: "Choix multiples",
  truefalse: "Vrai / Faux",
  short: "Réponse courte",
  numeric: "Réponse numérique",
  ordering: "Remise en ordre",
  matching: "Association",
};
