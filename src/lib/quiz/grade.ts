/**
 * Notation des quiz — fonctions PURES, utilisables côté serveur (action `submitQuizAttempt`)
 * comme côté navigateur (quiz d'entraînement à correction immédiate).
 *
 * - `gradeQuestion` / `gradeQuiz` : note une réponse / une tentative complète ;
 * - `sanitizeQuestionsForClient` : version « joueur » des questions, SANS réponses ni explications ;
 * - `seededShuffle` : mélange déterministe (même graine → même ordre), pour que l'ordre des questions
 *   et des choix soit stable entre deux rendus d'une même tentative.
 */
import { z } from "zod";
import type { QuestionType, QuizAnswer, QuizAnswers, QuizQuestion, QuizSettings } from "./types";

/* ------------------------------------------------------------------ */
/* Constantes & mode de correction                                      */
/* ------------------------------------------------------------------ */

export const DEFAULT_PASSING_SCORE = 70;

export type QuizKind = "practice" | "graded" | "final";
export type QuizFeedbackMode = "immediate" | "end" | "never";

/**
 * Mode de correction effectif d'un quiz.
 * Un quiz noté ou final n'est JAMAIS corrigé question par question : cela imposerait d'envoyer
 * les réponses au navigateur. Il est donc ramené à 'end' si l'enseignant a demandé 'immediate'.
 */
export function resolveFeedbackMode(kind: QuizKind, settings: QuizSettings | null | undefined): QuizFeedbackMode {
  const wanted = settings?.feedback;
  if (kind === "practice") return wanted ?? "immediate";
  return wanted === "never" ? "never" : "end";
}

export function resolvePassingScore(settings: QuizSettings | null | undefined): number {
  const value = settings?.passingScore;
  return typeof value === "number" && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : DEFAULT_PASSING_SCORE;
}

/* ------------------------------------------------------------------ */
/* Mélange déterministe                                                 */
/* ------------------------------------------------------------------ */

/** Hachage FNV-1a 32 bits d'une graine (chaîne ou nombre). */
export function hashSeed(seed: string | number): number {
  const input = String(seed);
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Générateur pseudo-aléatoire mulberry32 : suite déterministe dans [0, 1). */
export function createRng(seed: string | number): () => number {
  let a = hashSeed(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mélange de Fisher-Yates déterministe. Ne modifie pas le tableau d'entrée. */
export function seededShuffle<T>(items: readonly T[], seed: string | number): T[] {
  const out = items.slice();
  const rng = createRng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

/** Mélange garantissant, quand c'est possible, un ordre différent de l'ordre d'origine. */
function shuffleAwayFrom(items: readonly string[], seed: string | number): string[] {
  let shuffled = seededShuffle(items, seed);
  for (let attempt = 1; attempt <= 4 && sameOrder(shuffled, items); attempt++) {
    shuffled = seededShuffle(items, `${seed}#${attempt}`);
  }
  if (sameOrder(shuffled, items) && items.length > 1) {
    // Dernier recours : rotation d'un cran (sans effet seulement si tous les éléments sont identiques).
    shuffled = [...items.slice(1), items[0]];
  }
  return shuffled;
}

/* ------------------------------------------------------------------ */
/* Questions « joueur » (sans réponses)                                 */
/* ------------------------------------------------------------------ */

interface PlayerQuestionBase {
  id: string;
  prompt: string;
  points: number;
  difficulty?: "facile" | "moyen" | "difficile";
}

export type PlayerQuestion =
  | (PlayerQuestionBase & { type: "single" | "multiple"; choices: { id: string; text: string }[] })
  | (PlayerQuestionBase & { type: "truefalse" })
  | (PlayerQuestionBase & { type: "short"; placeholder?: string })
  | (PlayerQuestionBase & { type: "numeric"; unit?: string })
  | (PlayerQuestionBase & { type: "ordering"; items: string[] })
  | (PlayerQuestionBase & { type: "matching"; lefts: string[]; rights: string[] });

export interface SanitizeOptions {
  /** Graine du mélange (ex. `userId:quizId:numéro de tentative`). */
  seed?: string | number;
  shuffleQuestions?: boolean;
  shuffleChoices?: boolean;
}

/**
 * Transforme les questions complètes en questions affichables par le navigateur :
 * aucune réponse, aucun retour par choix, aucune explication. Les éléments à ordonner et la colonne
 * de droite des associations sont toujours mélangés (leur ordre d'origine EST la réponse).
 */
export function sanitizeQuestionsForClient(questions: readonly QuizQuestion[], options: SanitizeOptions = {}): PlayerQuestion[] {
  const seed = options.seed ?? "quiz";
  const ordered = options.shuffleQuestions ? seededShuffle(questions, `${seed}:questions`) : questions;

  return ordered.map((q): PlayerQuestion => {
    const base: PlayerQuestionBase = { id: q.id, prompt: q.prompt, points: q.points ?? 1 };
    if (q.difficulty) base.difficulty = q.difficulty;

    switch (q.type) {
      case "single":
      case "multiple": {
        const choices = q.choices.map((c) => ({ id: c.id, text: c.text }));
        return {
          ...base,
          type: q.type,
          choices: options.shuffleChoices ? seededShuffle(choices, `${seed}:${q.id}:choices`) : choices,
        };
      }
      case "truefalse":
        return { ...base, type: "truefalse" };
      case "short":
        return q.placeholder ? { ...base, type: "short", placeholder: q.placeholder } : { ...base, type: "short" };
      case "numeric":
        return q.unit ? { ...base, type: "numeric", unit: q.unit } : { ...base, type: "numeric" };
      case "ordering":
        return { ...base, type: "ordering", items: shuffleAwayFrom(q.items, `${seed}:${q.id}:items`) };
      case "matching": {
        const lefts = q.pairs.map((p) => p.left);
        const rights = Array.from(new Set(q.pairs.map((p) => p.right)));
        return { ...base, type: "matching", lefts, rights: seededShuffle(rights, `${seed}:${q.id}:rights`) };
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* Validation des réponses reçues du navigateur                         */
/* ------------------------------------------------------------------ */

const answerValueSchema = z.union([
  z.string().max(2000),
  z.number().refine((n) => Number.isFinite(n), "Nombre invalide"),
  z.boolean(),
  z.array(z.string().max(2000)).max(100),
  z.record(z.string().max(2000), z.string().max(2000)).refine((r) => Object.keys(r).length <= 100, "Trop d'associations"),
  z.null(),
]);

/** Réponses d'une tentative telles qu'envoyées par le navigateur (bornées en taille). */
export const quizAnswersSchema: z.ZodType<QuizAnswers> = z
  .record(z.string().min(1).max(100), answerValueSchema)
  .refine((r) => Object.keys(r).length <= 500, "Trop de réponses");

/* ------------------------------------------------------------------ */
/* Normalisation                                                        */
/* ------------------------------------------------------------------ */

/** Supprime les diacritiques (é → e, ç → c…). */
export function stripAccents(input: string): string {
  return input.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/**
 * Normalise une réponse courte : espaces superflus retirés, apostrophes typographiques unifiées,
 * et — sauf `caseSensitive` — casse et accents ignorés.
 */
export function normalizeShortAnswer(input: string, caseSensitive = false): string {
  const cleaned = input
    .normalize("NFC")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[   ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return caseSensitive ? cleaned : stripAccents(cleaned).toLowerCase();
}

/** Convertit une saisie (« 3,14 », « 1 000 », 42) en nombre fini, ou `null`. */
export function parseNumericAnswer(input: unknown): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (typeof input !== "string") return null;
  const cleaned = input.replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

function matchesShort(q: Extract<QuizQuestion, { type: "short" }>, raw: string): boolean {
  const caseSensitive = q.caseSensitive === true;
  if (q.regex) {
    const candidate = raw.trim();
    return q.answers.some((pattern) => {
      try {
        return new RegExp(`^(?:${pattern})$`, caseSensitive ? "u" : "iu").test(candidate);
      } catch {
        // Motif invalide : repli sur une comparaison littérale.
        return normalizeShortAnswer(pattern, caseSensitive) === normalizeShortAnswer(candidate, caseSensitive);
      }
    });
  }
  const given = normalizeShortAnswer(raw, caseSensitive);
  return given.length > 0 && q.answers.some((expected) => normalizeShortAnswer(expected, caseSensitive) === given);
}

/* ------------------------------------------------------------------ */
/* Correction                                                           */
/* ------------------------------------------------------------------ */

export type QuestionCorrection =
  | { type: "single" | "multiple"; correctChoiceIds: string[]; choiceFeedback: Record<string, string> }
  | { type: "truefalse"; answer: boolean }
  | { type: "short"; answers: string[]; regex: boolean }
  | { type: "numeric"; answer: number; tolerance: number; unit?: string }
  | { type: "ordering"; items: string[] }
  | { type: "matching"; pairs: { left: string; right: string }[] };

export interface QuestionResult {
  questionId: string;
  type: QuestionType;
  /** Barème de la question. */
  points: number;
  /** Points obtenus (0 ≤ earned ≤ points), arrondis au centième. */
  earned: number;
  /** Vrai si la totalité des points est obtenue. */
  correct: boolean;
  /** Vrai si une partie seulement des points est obtenue. */
  partial: boolean;
  /** Faux si l'étudiant n'a rien répondu. */
  answered: boolean;
  /** `ordering` : pour chaque position de la réponse donnée, est-elle correcte ? */
  itemCorrectness?: boolean[];
  /** `matching` : pour chaque élément de gauche, l'association donnée est-elle correcte ? */
  pairCorrectness?: Record<string, boolean>;
  correction: QuestionCorrection;
  explanation?: string;
}

export interface QuizGrade {
  /** Score en pourcentage (0–100), arrondi au centième. */
  score: number;
  earned: number;
  total: number;
  passed: boolean;
  passingScore: number;
  correctCount: number;
  answeredCount: number;
  questionCount: number;
  results: QuestionResult[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Vrai si la réponse fournie n'est pas vide pour ce type de question. */
export function isAnswered(type: QuestionType, answer: QuizAnswer | undefined): boolean {
  if (answer === null || answer === undefined) return false;
  switch (type) {
    case "single":
      return typeof answer === "string" && answer.length > 0;
    case "multiple":
      return Array.isArray(answer) && answer.length > 0;
    case "truefalse":
      return typeof answer === "boolean";
    case "short":
      return typeof answer === "string" && answer.trim().length > 0;
    case "numeric":
      return parseNumericAnswer(answer) !== null;
    case "ordering":
      return Array.isArray(answer) && answer.length > 0;
    case "matching":
      return (
        typeof answer === "object" &&
        !Array.isArray(answer) &&
        Object.values(answer).some((v) => typeof v === "string" && v.length > 0)
      );
  }
}

function correctionOf(q: QuizQuestion): QuestionCorrection {
  switch (q.type) {
    case "single":
    case "multiple": {
      const choiceFeedback: Record<string, string> = {};
      for (const c of q.choices) if (c.feedback) choiceFeedback[c.id] = c.feedback;
      return { type: q.type, correctChoiceIds: q.choices.filter((c) => c.correct).map((c) => c.id), choiceFeedback };
    }
    case "truefalse":
      return { type: "truefalse", answer: q.answer };
    case "short":
      return { type: "short", answers: q.answers.slice(), regex: q.regex === true };
    case "numeric":
      return q.unit
        ? { type: "numeric", answer: q.answer, tolerance: q.tolerance ?? 0, unit: q.unit }
        : { type: "numeric", answer: q.answer, tolerance: q.tolerance ?? 0 };
    case "ordering":
      return { type: "ordering", items: q.items.slice() };
    case "matching":
      return { type: "matching", pairs: q.pairs.map((p) => ({ left: p.left, right: p.right })) };
  }
}

/**
 * Note UNE question. Ne lève jamais d'exception : une réponse mal formée vaut zéro.
 * Crédit partiel (jamais négatif) :
 * - `multiple` : (bons choix cochés − mauvais choix cochés) / nombre de bons choix ;
 * - `ordering` : proportion d'éléments à la bonne position ;
 * - `matching` : proportion d'associations correctes.
 */
export function gradeQuestion(q: QuizQuestion, answer: QuizAnswer | undefined): QuestionResult {
  const points = q.points ?? 1;
  const answered = isAnswered(q.type, answer);
  let ratio = 0;
  let itemCorrectness: boolean[] | undefined;
  let pairCorrectness: Record<string, boolean> | undefined;

  switch (q.type) {
    case "single": {
      if (typeof answer === "string") ratio = q.choices.some((c) => c.id === answer && c.correct) ? 1 : 0;
      break;
    }
    case "multiple": {
      const selected = new Set(Array.isArray(answer) ? answer.filter((v): v is string => typeof v === "string") : []);
      const correctIds = q.choices.filter((c) => c.correct).map((c) => c.id);
      const wrongIds = q.choices.filter((c) => !c.correct).map((c) => c.id);
      const good = correctIds.filter((id) => selected.has(id)).length;
      const bad = wrongIds.filter((id) => selected.has(id)).length;
      if (correctIds.length === 0) ratio = selected.size === 0 ? 1 : 0;
      else ratio = Math.max(0, (good - bad) / correctIds.length);
      break;
    }
    case "truefalse": {
      ratio = typeof answer === "boolean" && answer === q.answer ? 1 : 0;
      break;
    }
    case "short": {
      ratio = typeof answer === "string" && matchesShort(q, answer.slice(0, 2000)) ? 1 : 0;
      break;
    }
    case "numeric": {
      const value = parseNumericAnswer(answer);
      if (value !== null) {
        const tolerance = Math.abs(q.tolerance ?? 0);
        // Marge infime pour absorber les erreurs d'arrondi binaire (0,1 + 0,2 ≠ 0,3).
        const epsilon = 1e-9 * Math.max(1, Math.abs(q.answer));
        ratio = Math.abs(value - q.answer) <= tolerance + epsilon ? 1 : 0;
      }
      break;
    }
    case "ordering": {
      const given = Array.isArray(answer) ? answer : [];
      itemCorrectness = given.map((item, i) => i < q.items.length && item === q.items[i]);
      const good = itemCorrectness.filter(Boolean).length;
      // Une réponse plus longue que prévu ne peut pas rapporter plus de points.
      ratio = q.items.length > 0 ? good / Math.max(q.items.length, given.length) : 0;
      break;
    }
    case "matching": {
      const given = answer !== null && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
      pairCorrectness = {};
      let good = 0;
      for (const pair of q.pairs) {
        const ok = Object.prototype.hasOwnProperty.call(given, pair.left) && given[pair.left] === pair.right;
        pairCorrectness[pair.left] = ok;
        if (ok) good++;
      }
      ratio = q.pairs.length > 0 ? good / q.pairs.length : 0;
      break;
    }
  }

  const earned = round2(points * Math.min(1, Math.max(0, ratio)));
  const correct = ratio >= 1;
  const result: QuestionResult = {
    questionId: q.id,
    type: q.type,
    points,
    earned,
    correct,
    partial: !correct && earned > 0,
    answered,
    correction: correctionOf(q),
  };
  if (itemCorrectness) result.itemCorrectness = itemCorrectness;
  if (pairCorrectness) result.pairCorrectness = pairCorrectness;
  if (q.explanation) result.explanation = q.explanation;
  return result;
}

/** Note une tentative complète. Les questions sans réponse valent zéro. */
export function gradeQuiz(
  questions: readonly QuizQuestion[],
  answers: QuizAnswers | null | undefined,
  options: { passingScore?: number } = {},
): QuizGrade {
  const given = answers ?? {};
  const results = questions.map((q) =>
    gradeQuestion(q, Object.prototype.hasOwnProperty.call(given, q.id) ? given[q.id] : undefined),
  );
  const total = round2(results.reduce((sum, r) => sum + r.points, 0));
  const earned = round2(results.reduce((sum, r) => sum + r.earned, 0));
  const score = total > 0 ? round2((earned / total) * 100) : 0;
  const passingScore = options.passingScore ?? DEFAULT_PASSING_SCORE;
  return {
    score,
    earned,
    total,
    passed: questions.length > 0 && score >= passingScore,
    passingScore,
    correctCount: results.filter((r) => r.correct).length,
    answeredCount: results.filter((r) => r.answered).length,
    questionCount: questions.length,
    results,
  };
}

/** Résultat réduit au score (mode 'never' : aucune correction détaillée n'est communiquée). */
export type QuizScoreOnly = Omit<QuizGrade, "results">;

export function toScoreOnly(grade: QuizGrade): QuizScoreOnly {
  const { results: _results, ...rest } = grade;
  void _results;
  return rest;
}
