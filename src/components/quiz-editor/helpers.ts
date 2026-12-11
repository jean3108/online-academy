import { newId } from "@/lib/ids";
import type { QuestionType, QuizQuestion } from "@/lib/quiz/types";

/** Question vide valide d'un type donné. */
export function createBlankQuestion(type: QuestionType): QuizQuestion {
  const base = { id: newId(), prompt: "", points: 1 };
  switch (type) {
    case "single":
    case "multiple":
      return {
        ...base,
        type,
        choices: [
          { id: "c1", text: "", correct: true },
          { id: "c2", text: "", correct: false },
          { id: "c3", text: "", correct: false },
        ],
      };
    case "truefalse":
      return { ...base, type, answer: true };
    case "short":
      return { ...base, type, answers: [""] };
    case "numeric":
      return { ...base, type, answer: 0, tolerance: 0 };
    case "ordering":
      return { ...base, type, items: ["", "", ""] };
    case "matching":
      return {
        ...base,
        type,
        pairs: [
          { left: "", right: "" },
          { left: "", right: "" },
        ],
      };
  }
}

/** Change le type d'une question en conservant l'énoncé, l'explication, les points, la difficulté et les tags. */
export function convertQuestionType(q: QuizQuestion, type: QuestionType): QuizQuestion {
  if (q.type === type) return q;
  const blank = createBlankQuestion(type);
  const common = { id: q.id, prompt: q.prompt, points: q.points, explanation: q.explanation, difficulty: q.difficulty, tags: q.tags };
  const converted = { ...blank, ...stripUndefined(common) } as QuizQuestion;
  // single <-> multiple : on garde les choix.
  if ((q.type === "single" || q.type === "multiple") && (type === "single" || type === "multiple")) {
    const choices = q.choices.map((c) => ({ ...c }));
    if (type === "single") {
      let seen = false;
      for (const c of choices) {
        if (c.correct && !seen) seen = true;
        else c.correct = false;
      }
    }
    return { ...converted, choices } as QuizQuestion;
  }
  return converted;
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** Courte description d'une question pour la liste (première ligne de l'énoncé, sans Markdown lourd). */
export function summarizePrompt(q: QuizQuestion, max = 110): string {
  const line = q.prompt
    .split("\n")
    .map((l) => l.replace(/[#>*`_]/g, "").trim())
    .find(Boolean);
  const text = line ?? "(énoncé vide)";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function duplicateQuestion(q: QuizQuestion): QuizQuestion {
  return { ...structuredClone(q), id: newId() };
}

/** Déplace l'élément `from` vers l'index `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return [...list];
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item!);
  return copy;
}
