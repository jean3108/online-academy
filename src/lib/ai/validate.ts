/**
 * Contrôles métier des questions de quiz (au-delà du schéma zod) et normalisation des questions
 * produites par un modèle. Pur (aucune dépendance serveur) : utilisable par l'éditeur côté navigateur.
 */
import { newId } from "@/lib/ids";
import { questionSchema, type QuizQuestion } from "@/lib/quiz/types";

/** Liste des problèmes (en français) empêchant d'enregistrer la question. Vide = valide. */
export function checkQuestion(q: QuizQuestion): string[] {
  const errors: string[] = [];
  if (!q.prompt.trim()) errors.push("L'énoncé est vide.");
  if (!(q.points > 0)) errors.push("Le nombre de points doit être positif.");
  switch (q.type) {
    case "single":
    case "multiple": {
      if (q.choices.length < 2) errors.push("Il faut au moins deux choix.");
      if (q.choices.some((c) => !c.text.trim())) errors.push("Un choix est vide.");
      const correct = q.choices.filter((c) => c.correct).length;
      if (q.type === "single" && correct !== 1) errors.push("Un QCM à choix unique doit avoir exactement une bonne réponse.");
      if (q.type === "multiple" && correct < 1) errors.push("Cochez au moins une bonne réponse.");
      if (q.type === "multiple" && correct === q.choices.length) errors.push("Tous les choix sont corrects : ajoutez au moins un choix faux.");
      const texts = q.choices.map((c) => c.text.trim().toLowerCase());
      if (new Set(texts).size !== texts.length) errors.push("Deux choix sont identiques.");
      break;
    }
    case "truefalse":
      break;
    case "short": {
      const answers = q.answers.map((a) => a.trim()).filter(Boolean);
      if (answers.length === 0) errors.push("Indiquez au moins une réponse acceptée.");
      if (q.regex) {
        for (const a of answers) {
          try {
            new RegExp(a);
          } catch {
            errors.push(`L'expression régulière « ${a} » est invalide.`);
          }
        }
      }
      break;
    }
    case "numeric":
      if (!Number.isFinite(q.answer)) errors.push("La réponse numérique est invalide.");
      if (q.tolerance < 0) errors.push("La tolérance ne peut pas être négative.");
      break;
    case "ordering": {
      const items = q.items.map((i) => i.trim());
      if (items.length < 2) errors.push("Il faut au moins deux éléments à ordonner.");
      if (items.some((i) => !i)) errors.push("Un élément est vide.");
      if (new Set(items).size !== items.length) errors.push("Deux éléments sont identiques (l'ordre serait ambigu).");
      break;
    }
    case "matching": {
      if (q.pairs.length < 2) errors.push("Il faut au moins deux paires.");
      if (q.pairs.some((p) => !p.left.trim() || !p.right.trim())) errors.push("Une paire est incomplète.");
      const lefts = q.pairs.map((p) => p.left.trim());
      if (new Set(lefts).size !== lefts.length) errors.push("Deux éléments de gauche sont identiques.");
      break;
    }
  }
  return errors;
}

type Loose = Record<string, unknown>;
const isObj = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);

/** Convertit une sortie brute de modèle en question valide, ou explique pourquoi elle est refusée. */
export function normalizeQuestion(raw: unknown): { ok: true; question: QuizQuestion } | { ok: false; error: string } {
  if (!isObj(raw)) return { ok: false, error: "Question non conforme." };
  const q: Loose = { ...raw };
  q.id = typeof q.id === "string" && q.id ? q.id : newId();
  if (typeof q.prompt === "string") q.prompt = q.prompt.trim();
  if (typeof q.points !== "number") q.points = 1;
  if (q.difficulty != null && !["facile", "moyen", "difficile"].includes(String(q.difficulty))) delete q.difficulty;
  if (Array.isArray(q.choices)) {
    q.choices = q.choices.map((c, i) => {
      if (typeof c === "string") return { id: `c${i + 1}`, text: c, correct: false };
      if (isObj(c)) return { ...c, id: `c${i + 1}`, correct: c.correct === true };
      return c;
    });
  }
  if (q.type === "numeric") {
    if (typeof q.tolerance !== "number") q.tolerance = 0;
    if (typeof q.answer === "string") q.answer = Number(String(q.answer).replace(",", "."));
  }
  if (q.type === "short" && typeof q.answers === "string") q.answers = [q.answers];
  for (const key of ["explanation", "unit", "placeholder"]) if (q[key] === null || q[key] === "") delete q[key];
  if (q.tags != null && !Array.isArray(q.tags)) delete q.tags;
  const parsed = questionSchema.safeParse(q);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { ok: false, error: `${i?.path.join(".") || "question"} : ${i?.message ?? "invalide"}` };
  }
  const problems = checkQuestion(parsed.data);
  if (problems.length) return { ok: false, error: problems[0]! };
  return { ok: true, question: parsed.data };
}
