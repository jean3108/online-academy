/**
 * Génération de questions de quiz (assistant enseignant, quiz à la volée) : IA si disponible, sinon générateur hors-ligne.
 * Toute sortie de modèle est validée question par question (`normalizeQuestion`) ; les questions invalides sont écartées.
 */
import { z } from "zod";
import { newId } from "@/lib/ids";
import type { QuizQuestion } from "@/lib/quiz/types";
import { lessonsToPrompt } from "./context";
import { generateOfflineQuestions } from "./offline";
import { generateObject, getProviderInfo } from "./providers";
import { AiError, LEVEL_LABELS, type ChatMessage, type ProviderInfo, type QuestionGenParams, type SourceLesson, type TokenUsage } from "./types";
import { normalizeQuestion } from "./validate";

export const FORMAT_GUIDE = `Formats JSON des questions (champ "type") — tous incluent "prompt" (Markdown), "explanation" (Markdown, pourquoi c'est la bonne réponse), "difficulty" ("facile"|"moyen"|"difficile") et "points" (1) :
- "single" : QCM à UNE seule bonne réponse. "choices": [{"text": "...", "correct": true|false, "feedback": "pourquoi ce choix est juste/faux"}] (3 à 5 choix, exactement un "correct": true).
- "multiple" : QCM à plusieurs bonnes réponses (même structure, au moins un et pas tous "correct": true).
- "truefalse" : "answer": true|false.
- "short" : réponse courte. "answers": ["réponse acceptée", "variante"] (comparaison insensible à la casse).
- "numeric" : "answer": nombre, "tolerance": nombre (0 si exact), "unit": "unité optionnelle".
- "ordering" : "items": [éléments dans l'ORDRE CORRECT] (3 à 6 éléments distincts).
- "matching" : "pairs": [{"left": "...", "right": "..."}] (3 à 5 paires, éléments de gauche distincts).`;

export const QUIZ_SYSTEM = `Tu es un concepteur pédagogique expert en informatique. Tu rédiges des questions de quiz en FRANÇAIS (vouvoiement), exactes, sans ambiguïté, fondées UNIQUEMENT sur le contenu fourni.
Règles : une seule notion par question ; distracteurs plausibles (erreurs courantes), jamais absurdes ni « toutes les réponses ci-dessus » ; pas de piège de formulation ; code dans des blocs Markdown \`\`\`langage ; ne reproduis pas les questions déjà présentes ou rejetées ; varie les types demandés.
${FORMAT_GUIDE}`;

const rawListSchema = z.object({ questions: z.array(z.unknown()).min(1) });
const rawOneSchema = z.object({ question: z.unknown() });

export interface GenerateRequest {
  lessons: SourceLesson[];
  params: QuestionGenParams;
  /** Énoncés à ne pas reproduire (questions du quiz, acceptées, rejetées). */
  avoid: string[];
  accepted?: string[];
  rejected?: string[];
  history?: ChatMessage[];
  seed: string;
  bank?: QuizQuestion[];
  provider?: ProviderInfo;
}

export interface GenerateResult {
  questions: QuizQuestion[];
  notes: string[];
  usage: TokenUsage;
  provider: ProviderInfo;
  /** Message utilisateur envoyé au modèle (pour l'historique). */
  prompt: string;
}

const list = (items: string[] | undefined, max = 25) => (items?.length ? items.slice(-max).map((p) => `- ${p.replace(/\s+/g, " ").slice(0, 200)}`).join("\n") : "(aucune)");

export function buildGenerationPrompt(req: GenerateRequest): string {
  const { params } = req;
  const mix = params.mix;
  return [
    `Rédige ${params.count} question(s) de quiz.`,
    `Types autorisés : ${params.types.join(", ")}.`,
    `Répartition de difficulté souhaitée (poids) : facile ${mix.facile}, moyen ${mix.moyen}, difficile ${mix.difficile}.`,
    `Niveau visé : ${LEVEL_LABELS[params.level]}.`,
    params.instruction ? `Consigne de l'enseignant : ${params.instruction}` : "",
    `Questions déjà ACCEPTÉES (ne pas répéter) :\n${list(req.accepted)}`,
    `Questions REJETÉES par l'enseignant (ne pas reproposer, éviter ce style) :\n${list(req.rejected)}`,
    `Autres énoncés existants (ne pas répéter) :\n${list(req.avoid)}`,
    `Réponds par {"questions": [ ... ]}.`,
    `CONTENU SOURCE :\n${lessonsToPrompt(req.lessons)}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function dedupe(questions: QuizQuestion[], avoid: string[]): QuizQuestion[] {
  const key = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const seen = new Set(avoid.map(key));
  return questions.filter((q) => {
    const k = key(q.prompt);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function generateQuestions(req: GenerateRequest): Promise<GenerateResult> {
  const provider = req.provider ?? getProviderInfo();
  const zero: TokenUsage = { inputTokens: 0, outputTokens: 0 };
  const prompt = buildGenerationPrompt(req);
  if (!provider.real) {
    const r = generateOfflineQuestions(req.lessons, {
      count: req.params.count,
      types: req.params.types,
      mix: req.params.mix,
      level: req.params.level,
      instruction: req.params.instruction,
      seed: req.seed,
      avoid: [...req.avoid, ...(req.rejected ?? []), ...(req.accepted ?? [])],
      bank: req.bank,
    });
    const questions = dedupe(r.questions, []);
    if (questions.length === 0) throw new AiError(r.notes[0] ?? "Aucune question n'a pu être fabriquée.", "empty");
    return { questions, notes: r.notes, usage: zero, provider, prompt };
  }

  const history = (req.history ?? []).slice(-8);
  const res = await generateObject({
    provider,
    system: QUIZ_SYSTEM,
    messages: [...history, { role: "user", content: prompt }],
    schema: rawListSchema,
    maxTokens: Math.min(16000, 1200 + req.params.count * 700),
  });
  const valid: QuizQuestion[] = [];
  const problems: string[] = [];
  for (const raw of res.object.questions) {
    const n = normalizeQuestion(raw);
    if (n.ok) valid.push({ ...n.question, id: newId() });
    else problems.push(n.error);
  }
  const questions = dedupe(valid, [...req.avoid, ...(req.rejected ?? [])]).slice(0, req.params.count);
  if (questions.length === 0) throw new AiError(`Le modèle n'a produit aucune question valide (${problems[0] ?? "réponse vide"}). Réessayez.`, "invalid");
  const notes: string[] = [];
  if (questions.length < req.params.count) notes.push(`${questions.length} question(s) valides sur ${req.params.count} demandées.`);
  if (problems.length) notes.push(`${problems.length} proposition(s) invalide(s) écartée(s) automatiquement.`);
  return { questions, notes, usage: res.usage, provider, prompt };
}

export type RefineMode = "regenerate" | "harder" | "easier" | "rephrase" | "distractors";

export const REFINE_LABELS: Record<RefineMode, string> = {
  regenerate: "Régénérer cette question",
  harder: "Plus difficile",
  easier: "Plus facile",
  rephrase: "Reformuler",
  distractors: "Améliorer les distracteurs",
};

const REFINE_INSTRUCTIONS: Record<RefineMode, string> = {
  regenerate: "Propose une NOUVELLE question différente sur la même notion (même type de préférence), sans reprendre l'énoncé.",
  harder: "Rends la question plus difficile (raisonnement, cas limite, distracteurs plus proches) en gardant le même type et la même notion.",
  easier: "Rends la question plus facile (énoncé plus direct, distracteurs plus clairement faux) en gardant le même type et la même notion.",
  rephrase: "Reformule l'énoncé, les choix et l'explication avec d'autres mots sans changer la notion testée ni la bonne réponse.",
  distractors: "Améliore les mauvaises réponses : distracteurs plausibles basés sur des erreurs courantes. Ne change pas la bonne réponse. Si le type n'a pas de distracteurs, améliore l'explication.",
};

export async function refineQuestion(opts: {
  question: QuizQuestion;
  mode: RefineMode;
  lessons: SourceLesson[];
  avoid: string[];
  seed: string;
  provider?: ProviderInfo;
}): Promise<{ question: QuizQuestion; usage: TokenUsage; provider: ProviderInfo; note?: string }> {
  const provider = opts.provider ?? getProviderInfo();
  const { question, mode } = opts;
  if (!provider.real) {
    // Mode démonstration : on tire une autre question de même type/difficulté cible.
    if (mode === "rephrase") throw new AiError("Reformuler nécessite un modèle d'IA : ce mode n'est pas disponible en mode démonstration.", "unsupported");
    const target = mode === "harder" ? "difficile" : mode === "easier" ? "facile" : (question.difficulty ?? "moyen");
    const r = generateOfflineQuestions(opts.lessons, {
      count: 1,
      types: mode === "distractors" ? [question.type] : [question.type, "single", "truefalse", "short"],
      mix: { facile: target === "facile" ? 1 : 0, moyen: target === "moyen" ? 1 : 0, difficile: target === "difficile" ? 1 : 0 },
      level: "comprehension",
      seed: opts.seed,
      avoid: [...opts.avoid, question.prompt],
    });
    const q = r.questions[0];
    if (!q) throw new AiError("Aucune autre question n'a pu être fabriquée à partir de ce contenu.", "empty");
    return { question: q, usage: { inputTokens: 0, outputTokens: 0 }, provider, note: "Mode démonstration : une autre question a été tirée du contenu." };
  }
  const res = await generateObject({
    provider,
    system: QUIZ_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Question actuelle (JSON) :\n${JSON.stringify(question)}\n\nConsigne : ${REFINE_INSTRUCTIONS[mode]}\n\nÉnoncés à ne pas reprendre :\n${list(opts.avoid, 15)}\n\nRéponds par {"question": { ... }}.\n\nCONTENU SOURCE :\n${lessonsToPrompt(opts.lessons, 12_000)}`,
      },
    ],
    schema: rawOneSchema,
    maxTokens: 2500,
  });
  const n = normalizeQuestion(res.object.question);
  if (!n.ok) throw new AiError(`Le modèle a renvoyé une question invalide (${n.error}). Réessayez.`, "invalid");
  return { question: { ...n.question, id: newId() }, usage: res.usage, provider };
}
