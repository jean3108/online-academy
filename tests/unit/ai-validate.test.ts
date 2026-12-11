import { describe, expect, it } from "vitest";
import { extractJson, parseWithSchema } from "@/lib/ai/json";
import { checkQuestion, normalizeQuestion } from "@/lib/ai/validate";
import { z } from "zod";

describe("extractJson", () => {
  it("lit un bloc ```json", () => {
    expect(extractJson('Voici :\n```json\n{"a": 1}\n```\nBonne chance')).toEqual({ a: 1 });
  });
  it("lit un objet entouré de texte et tolère les virgules finales", () => {
    expect(extractJson('Réponse : {"a": [1, 2,], "b": "x}"} fin')).toEqual({ a: [1, 2], b: "x}" });
  });
  it("échoue proprement", () => {
    expect(() => extractJson("pas de json")).toThrow();
  });
});

describe("parseWithSchema", () => {
  const schema = z.object({ n: z.number() });
  it("renvoie une erreur exploitable pour une relance de réparation", () => {
    const r = parseWithSchema('{"n": "x"}', schema);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("n");
  });
  it("valide", () => {
    expect(parseWithSchema('{"n": 3}', schema)).toEqual({ ok: true, value: { n: 3 } });
  });
});

describe("normalizeQuestion / checkQuestion", () => {
  it("accepte une question valide et complète les champs manquants", () => {
    const r = normalizeQuestion({ type: "single", prompt: "Q ?", choices: [{ text: "a", correct: true }, { text: "b" }] });
    expect(r.ok).toBe(true);
    if (r.ok && r.question.type === "single") {
      expect(r.question.choices.map((c) => c.id)).toEqual(["c1", "c2"]);
      expect(r.question.points).toBe(1);
    }
  });
  it("refuse un QCM à choix unique avec deux bonnes réponses", () => {
    const r = normalizeQuestion({ type: "single", prompt: "Q ?", choices: [{ text: "a", correct: true }, { text: "b", correct: true }] });
    expect(r.ok).toBe(false);
  });
  it("refuse un type inconnu, un ordre ambigu et une regex invalide", () => {
    expect(normalizeQuestion({ type: "essay", prompt: "x" }).ok).toBe(false);
    expect(normalizeQuestion({ type: "ordering", prompt: "x", items: ["a", "a"] }).ok).toBe(false);
    expect(normalizeQuestion({ type: "short", prompt: "x", answers: ["("], regex: true }).ok).toBe(false);
  });
  it("convertit une réponse numérique textuelle", () => {
    const r = normalizeQuestion({ type: "numeric", prompt: "x", answer: "3,5" });
    expect(r.ok && r.question.type === "numeric" && r.question.answer).toBe(3.5);
  });
  it("signale un vrai/faux sans problème", () => {
    expect(checkQuestion({ id: "1", type: "truefalse", prompt: "p", answer: true, points: 1 })).toEqual([]);
  });
});
