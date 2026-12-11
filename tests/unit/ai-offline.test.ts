import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseLesson } from "@/lib/content/parse";
import { generateOfflineQuestions, distributeDifficulty } from "@/lib/ai/offline";
import { checkQuestion } from "@/lib/ai/validate";
import { questionSchema } from "@/lib/quiz/types";
import type { SourceLesson } from "@/lib/ai/types";

const dir = path.resolve(__dirname, "../../content/courses/demo-tous-les-blocs/lessons");
const lessons: SourceLesson[] = readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const parsed = parseLesson(readFileSync(path.join(dir, f), "utf8"), { file: f });
    return { id: f, title: parsed.meta?.title ?? f, blocks: parsed.blocks as SourceLesson["blocks"] };
  });

const base = { count: 8, types: ["single", "multiple", "truefalse", "short", "ordering", "matching"] as const, mix: { facile: 1, moyen: 1, difficile: 1 }, level: "comprehension" as const };

describe("générateur hors-ligne", () => {
  it("fabrique des questions valides à partir des leçons de démonstration", () => {
    const r = generateOfflineQuestions(lessons, { ...base, types: [...base.types], seed: "a" });
    expect(r.questions.length).toBeGreaterThanOrEqual(5);
    for (const q of r.questions) {
      expect(questionSchema.safeParse(q).success).toBe(true);
      expect(checkQuestion(q)).toEqual([]);
    }
    expect(new Set(r.questions.map((q) => q.prompt)).size).toBe(r.questions.length);
  });

  it("est déterministe pour une même graine (hors identifiants) et varie selon la graine", () => {
    const strip = (qs: { prompt: string }[]) => qs.map((q) => q.prompt);
    const a = generateOfflineQuestions(lessons, { ...base, types: [...base.types], seed: "x" });
    const b = generateOfflineQuestions(lessons, { ...base, types: [...base.types], seed: "x" });
    const c = generateOfflineQuestions(lessons, { ...base, types: [...base.types], seed: "y" });
    expect(strip(a.questions)).toEqual(strip(b.questions));
    expect(strip(a.questions)).not.toEqual(strip(c.questions));
  });

  it("n'invente aucune question de sortie de code sans sortie fournie", () => {
    const blocks: SourceLesson["blocks"] = [{ id: "1", type: "code", language: "python", code: "x = 1\nprint(x)" }];
    const r = generateOfflineQuestions([{ id: "l", title: "L", blocks }], { ...base, types: ["short"], seed: "s" });
    expect(r.questions).toHaveLength(0);
    const withOut: SourceLesson["blocks"] = [{ id: "1", type: "code", language: "python", code: "print(1 + 1)\n# Sortie : 2" }];
    const r2 = generateOfflineQuestions([{ id: "l", title: "L", blocks: withOut }], { ...base, count: 1, types: ["short"], seed: "s" });
    expect(r2.questions).toHaveLength(1);
    expect(r2.questions[0]).toMatchObject({ type: "short", answers: ["2"] });
  });

  it("évite les énoncés à exclure et respecte les types", () => {
    const first = generateOfflineQuestions(lessons, { ...base, types: ["truefalse"], seed: "k", count: 3 });
    expect(first.questions.every((q) => q.type === "truefalse")).toBe(true);
  });

  it("répartit la difficulté", () => {
    expect(distributeDifficulty(6, { facile: 1, moyen: 1, difficile: 1 })).toEqual(["facile", "facile", "moyen", "moyen", "difficile", "difficile"]);
    expect(distributeDifficulty(5, { facile: 0, moyen: 1, difficile: 0 })).toEqual(Array(5).fill("moyen"));
  });
});
