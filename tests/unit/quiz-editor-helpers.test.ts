import { describe, expect, it } from "vitest";
import { convertQuestionType, createBlankQuestion, moveItem } from "@/components/quiz-editor/helpers";
import { questionTypes } from "@/lib/quiz/types";
import { checkQuestion } from "@/lib/ai/validate";

describe("éditeur de quiz — aides", () => {
  it("crée une question vide pour chacun des 7 types, invalide tant qu'elle n'est pas remplie", () => {
    for (const t of questionTypes) {
      const q = createBlankQuestion(t);
      expect(q.type).toBe(t);
      expect(checkQuestion(q).length).toBeGreaterThan(0); // énoncé vide au minimum
    }
  });
  it("conserve l'énoncé en changeant de type et ramène à un seul choix correct", () => {
    const q = createBlankQuestion("multiple");
    if (q.type !== "multiple") throw new Error();
    q.prompt = "Enoncé";
    q.choices.forEach((c) => (c.correct = true));
    const single = convertQuestionType(q, "single");
    expect(single.prompt).toBe("Enoncé");
    if (single.type === "single") expect(single.choices.filter((c) => c.correct)).toHaveLength(1);
    expect(convertQuestionType(q, "truefalse").type).toBe("truefalse");
  });
  it("déplace un élément", () => {
    expect(moveItem([1, 2, 3, 4], 0, 2)).toEqual([2, 3, 1, 4]);
    expect(moveItem([1, 2], 5, 0)).toEqual([1, 2]);
  });
});
