import { describe, expect, it } from "vitest";
import {
  gradeQuestion,
  gradeQuiz,
  normalizeShortAnswer,
  parseNumericAnswer,
  quizAnswersSchema,
  resolveFeedbackMode,
  sanitizeQuestionsForClient,
  seededShuffle,
} from "../../src/lib/quiz/grade";
import type { QuizQuestion } from "../../src/lib/quiz/types";

const single: QuizQuestion = {
  id: "q1", type: "single", prompt: "?", points: 1, explanation: "Parce que.",
  choices: [{ id: "a", text: "A", correct: false, feedback: "non" }, { id: "b", text: "B", correct: true }],
};
const multiple: QuizQuestion = {
  id: "q2", type: "multiple", prompt: "?", points: 2,
  choices: [{ id: "a", text: "A", correct: true }, { id: "b", text: "B", correct: true }, { id: "c", text: "C", correct: false }, { id: "d", text: "D", correct: false }],
};
const ordering: QuizQuestion = { id: "q3", type: "ordering", prompt: "?", points: 4, items: ["un", "deux", "trois", "quatre"] };
const matching: QuizQuestion = {
  id: "q4", type: "matching", prompt: "?", points: 3,
  pairs: [{ left: "x", right: "1" }, { left: "y", right: "2" }, { left: "z", right: "3" }],
};

describe("gradeQuestion", () => {
  it("single", () => {
    expect(gradeQuestion(single, "b").correct).toBe(true);
    expect(gradeQuestion(single, "a").earned).toBe(0);
    expect(gradeQuestion(single, "zzz").earned).toBe(0);
    expect(gradeQuestion(single, undefined).answered).toBe(false);
  });
  it("multiple : crédit partiel sans points négatifs", () => {
    expect(gradeQuestion(multiple, ["a", "b"]).earned).toBe(2);
    expect(gradeQuestion(multiple, ["a"]).earned).toBe(1);
    expect(gradeQuestion(multiple, ["a", "c"]).earned).toBe(0);
    expect(gradeQuestion(multiple, ["c", "d"]).earned).toBe(0);
    expect(gradeQuestion(multiple, ["a", "b", "c"]).earned).toBe(1);
    expect(gradeQuestion(multiple, ["a", "b", "c"]).partial).toBe(true);
    expect(gradeQuestion(multiple, "a" as never).earned).toBe(0);
  });
  it("truefalse", () => {
    const q: QuizQuestion = { id: "t", type: "truefalse", prompt: "?", points: 1, answer: false };
    expect(gradeQuestion(q, false).correct).toBe(true);
    expect(gradeQuestion(q, true).correct).toBe(false);
    expect(gradeQuestion(q, "false" as never).correct).toBe(false);
  });
  it("short : casse, accents, espaces", () => {
    const q: QuizQuestion = { id: "s", type: "short", prompt: "?", points: 1, answers: ["Élève", "étudiant"] };
    expect(gradeQuestion(q, "  ELEVE ").correct).toBe(true);
    expect(gradeQuestion(q, "etudiant").correct).toBe(true);
    expect(gradeQuestion(q, "prof").correct).toBe(false);
    expect(gradeQuestion(q, "").correct).toBe(false);
    expect(gradeQuestion({ ...q, caseSensitive: true } as QuizQuestion, "eleve").correct).toBe(false);
  });
  it("short : regex ancrée et motif invalide", () => {
    const q = { id: "r", type: "short", prompt: "?", points: 1, answers: ["py(thon)?\\s*3"], regex: true } as QuizQuestion;
    expect(gradeQuestion(q, "Python 3").correct).toBe(true);
    expect(gradeQuestion(q, "xpython 3").correct).toBe(false);
    const bad = { ...q, answers: ["(["] } as QuizQuestion;
    expect(() => gradeQuestion(bad, "([")).not.toThrow();
  });
  it("numeric : virgule, tolérance, flottants", () => {
    const q: QuizQuestion = { id: "n", type: "numeric", prompt: "?", points: 1, answer: 3.14, tolerance: 0.01 };
    expect(gradeQuestion(q, "3,14").correct).toBe(true);
    expect(gradeQuestion(q, 3.15).correct).toBe(true);
    expect(gradeQuestion(q, 3.2).correct).toBe(false);
    expect(gradeQuestion(q, "abc").answered).toBe(false);
    expect(gradeQuestion({ ...q, answer: 0.3, tolerance: 0 } as QuizQuestion, 0.1 + 0.2).correct).toBe(true);
    expect(gradeQuestion(q, Number.NaN).correct).toBe(false);
  });
  it("ordering : crédit proportionnel", () => {
    expect(gradeQuestion(ordering, ["un", "deux", "trois", "quatre"]).correct).toBe(true);
    expect(gradeQuestion(ordering, ["un", "deux", "quatre", "trois"]).earned).toBe(2);
    expect(gradeQuestion(ordering, ["quatre", "trois", "deux", "un"]).earned).toBe(0);
    expect(gradeQuestion(ordering, ["un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"]).earned).toBeLessThan(4);
    expect(gradeQuestion(ordering, []).answered).toBe(false);
  });
  it("matching : crédit proportionnel et clés piégées", () => {
    expect(gradeQuestion(matching, { x: "1", y: "2", z: "3" }).correct).toBe(true);
    const half = gradeQuestion(matching, { x: "1", y: "3", z: "2" });
    expect(half.earned).toBe(1);
    expect(half.pairCorrectness).toEqual({ x: true, y: false, z: false });
    expect(gradeQuestion(matching, { constructor: "1", __proto__: "2" } as never).earned).toBe(0);
    expect(gradeQuestion(matching, null).earned).toBe(0);
  });
});

describe("gradeQuiz", () => {
  const qs = [single, multiple, ordering];
  it("score pondéré et réussite", () => {
    const all = gradeQuiz(qs, { q1: "b", q2: ["a", "b"], q3: ordering.type === "ordering" ? ordering.items : [] });
    expect(all.score).toBe(100);
    expect(all.passed).toBe(true);
    const none = gradeQuiz(qs, {});
    expect(none.score).toBe(0);
    expect(none.passed).toBe(false);
    expect(none.answeredCount).toBe(0);
  });
  it("seuil personnalisé et quiz vide", () => {
    const g = gradeQuiz([single, multiple], { q1: "b" }, { passingScore: 30 });
    expect(g.score).toBeCloseTo(33.33, 1);
    expect(g.passed).toBe(true);
    expect(gradeQuiz([], {}).passed).toBe(false);
    expect(gradeQuiz(qs, null).score).toBe(0);
  });
  it("ignore les réponses à des questions inconnues", () => {
    expect(gradeQuiz([single], { q1: "b", zz: "x" }).score).toBe(100);
  });
});

describe("sanitizeQuestionsForClient", () => {
  const all: QuizQuestion[] = [
    single, multiple, ordering, matching,
    { id: "t", type: "truefalse", prompt: "?", points: 1, answer: true, explanation: "secret" },
    { id: "s", type: "short", prompt: "?", points: 1, answers: ["secret"] },
    { id: "n", type: "numeric", prompt: "?", points: 1, answer: 4242, tolerance: 1, unit: "kg" },
  ];
  it("ne contient aucune réponse ni explication", () => {
    const json = JSON.stringify(sanitizeQuestionsForClient(all, { seed: "x", shuffleChoices: true, shuffleQuestions: true }));
    expect(json).not.toMatch(/"correct"|"answers?"|explanation|feedback|secret|4242|tolerance|Parce que/);
  });
  it("l'ordre des éléments à remettre est mélangé et déterministe", () => {
    const a = sanitizeQuestionsForClient([ordering], { seed: "s" })[0];
    const b = sanitizeQuestionsForClient([ordering], { seed: "s" })[0];
    expect(a).toEqual(b);
    expect(a.type === "ordering" && a.items.join()).not.toBe(ordering.type === "ordering" ? ordering.items.join() : "");
  });
  it("l'association expose lefts/rights sans lien entre eux", () => {
    const m = sanitizeQuestionsForClient([matching], { seed: "s" })[0];
    expect(m).toMatchObject({ type: "matching", lefts: ["x", "y", "z"] });
    expect(JSON.stringify(m)).not.toContain("pairs");
  });
});

describe("utilitaires", () => {
  it("seededShuffle est déterministe et sans mutation", () => {
    const src = [1, 2, 3, 4, 5, 6];
    expect(seededShuffle(src, "a")).toEqual(seededShuffle(src, "a"));
    expect(src).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...seededShuffle(src, "b")].sort()).toEqual(src);
  });
  it("normalizeShortAnswer / parseNumericAnswer", () => {
    expect(normalizeShortAnswer("  L’Été  ")).toBe("l'ete");
    expect(parseNumericAnswer("1 000,5")).toBe(1000.5);
    expect(parseNumericAnswer("1e3")).toBe(1000);
    expect(parseNumericAnswer("")).toBeNull();
    expect(parseNumericAnswer("12abc")).toBeNull();
    expect(parseNumericAnswer(Infinity)).toBeNull();
  });
  it("resolveFeedbackMode : un quiz noté n'est jamais corrigé question par question", () => {
    expect(resolveFeedbackMode("graded", { feedback: "immediate" })).toBe("end");
    expect(resolveFeedbackMode("final", undefined)).toBe("end");
    expect(resolveFeedbackMode("graded", { feedback: "never" })).toBe("never");
    expect(resolveFeedbackMode("practice", undefined)).toBe("immediate");
    expect(resolveFeedbackMode("practice", { feedback: "end" })).toBe("end");
  });
  it("quizAnswersSchema borne les entrées", () => {
    expect(quizAnswersSchema.safeParse({ a: "x", b: ["y"], c: true, d: 3, e: { l: "r" }, f: null }).success).toBe(true);
    expect(quizAnswersSchema.safeParse({ a: { nested: { deep: 1 } } }).success).toBe(false);
    expect(quizAnswersSchema.safeParse({ a: "x".repeat(3000) }).success).toBe(false);
    expect(quizAnswersSchema.safeParse("nope").success).toBe(false);
  });
});
