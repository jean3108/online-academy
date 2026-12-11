"use server";
/**
 * Actions serveur de l'assistant IA de création de quiz (panneau latéral de l'éditeur).
 * Chaque action : authentifie, autorise (`canManageCourse`), valide (zod), applique le quota, journalise.
 */
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, getCurrentUser, isTeacher } from "@/lib/auth";
import { newId } from "@/lib/ids";
import { questionSchema, questionTypes, type QuizQuestion } from "@/lib/quiz/types";
import { loadSourceLessons } from "./context";
import { getProviderInfo } from "./providers";
import { generateQuestions, refineQuestion, type RefineMode } from "./quiz-gen";
import { loadAssistantThread, type AssistantResult } from "./thread";
import { AiError, type ChatMessage, type ProviderInfo } from "./types";
import { assertQuota, getQuota, logGeneration } from "./usage";

const idSchema = z.string().min(1).max(100);
const sourceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("course") }),
  z.object({ kind: z.literal("module"), moduleId: idSchema }),
  z.object({ kind: z.literal("lessons"), lessonIds: z.array(idSchema).min(1).max(100) }),
  z.object({ kind: z.literal("text"), text: z.string().min(40, "Collez un texte d'au moins 40 caractères.").max(40_000) }),
]);
const paramsSchema = z.object({
  count: z.number().int().min(1).max(15),
  types: z.array(z.enum(questionTypes)).min(1),
  mix: z.object({ facile: z.number().min(0).max(10), moyen: z.number().min(0).max(10), difficile: z.number().min(0).max(10) }),
  level: z.enum(["memorisation", "comprehension", "application"]),
  instruction: z.string().trim().max(1500).optional(),
});
const strList = z.array(z.string().max(2000)).max(200);

const generateInput = z.object({
  quizId: idSchema,
  source: sourceSchema,
  params: paramsSchema,
  accepted: strList.default([]),
  rejected: strList.default([]),
  existing: strList.default([]),
  /** Itération globale : `true` quand le message libre prolonge la conversation en cours. */
  continueThread: z.boolean().default(false),
});

export interface ProviderBadge {
  label: string;
  real: boolean;
  model: string | null;
}
export type AssistantActionResult =
  | {
      ok: true;
      proposals: QuizQuestion[];
      notes: string[];
      assistantMessage: string;
      userMessage: string;
      generationId: string;
      provider: ProviderBadge;
      quotaRemaining: number | null;
    }
  | { ok: false; error: string; code?: AiError["code"] };

const badge = (p: ProviderInfo): ProviderBadge => ({ label: p.label, real: p.real, model: p.model });

async function authorize(quizId: string) {
  const user = await getCurrentUser();
  if (!user || !isTeacher(user)) return { ok: false, error: "Connectez-vous avec un compte enseignant." } as const;
  const [quiz] = await db.select().from(s.quizzes).where(eq(s.quizzes.id, quizId)).limit(1);
  if (!quiz) return { ok: false, error: "Ce quiz est introuvable." } as const;
  if (!(await canManageCourse(user, quiz.courseId))) return { ok: false, error: "Vous ne pouvez pas modifier ce cours." } as const;
  return { ok: true, user, quiz } as const;
}

function describeRequest(p: z.infer<typeof paramsSchema>, instruction: string | undefined, source: z.infer<typeof sourceSchema>): string {
  const src = source.kind === "course" ? "tout le cours" : source.kind === "module" ? "un module" : source.kind === "lessons" ? `${source.lessonIds.length} leçon(s)` : "un texte collé";
  return instruction ? instruction : `${p.count} question(s) à partir de ${src}`;
}

export async function generateProposalsAction(raw: unknown): Promise<AssistantActionResult> {
  const parsed = generateInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Paramètres invalides.", code: "invalid" };
  const input = parsed.data;
  const auth = await authorize(input.quizId);
  if (!auth.ok) return { ok: false, error: auth.error, code: "forbidden" };
  const { user, quiz } = auth;
  const provider = getProviderInfo();
  try {
    await assertQuota(user, provider);
    const lessons = await loadSourceLessons(quiz.courseId, input.source);
    if (lessons.length === 0) return { ok: false, error: "La source choisie ne contient aucune leçon exploitable.", code: "empty" };

    const previous = input.continueThread ? await loadAssistantThread(user.id, quiz.courseId, quiz.id) : null;
    const accepted = Array.from(new Set([...(previous?.accepted ?? []), ...input.accepted]));
    const rejected = Array.from(new Set([...(previous?.rejected ?? []), ...input.rejected]));
    const bankRows = await db
      .select({ questions: s.quizzes.questions })
      .from(s.quizzes)
      .where(and(eq(s.quizzes.courseId, quiz.courseId), eq(s.quizzes.kind, "practice"), ne(s.quizzes.id, quiz.id)));
    const bank = bankRows.flatMap((r) => (Array.isArray(r.questions) ? r.questions : [])).slice(0, 300);

    const res = await generateQuestions({
      lessons,
      params: input.params,
      avoid: input.existing,
      accepted,
      rejected,
      history: previous?.messages,
      seed: `${quiz.id}:${Date.now()}:${Math.random()}`,
      bank: input.source.kind === "text" ? [] : bank,
      provider,
    });
    const userMessage = describeRequest(input.params, input.params.instruction, input.source);
    const assistantMessage = `${res.questions.length} proposition(s) : ${res.questions.map((q) => q.prompt.split("\n")[0]!.slice(0, 80)).join(" / ")}`;
    const threadId = previous?.threadId ?? newId();
    const messages: ChatMessage[] = [
      ...(previous?.messages ?? []),
      { role: "user", content: res.prompt.slice(0, 3000) === res.prompt ? res.prompt : userMessage },
      { role: "assistant", content: assistantMessage },
    ];
    const result: AssistantResult = { quizId: quiz.id, threadId, proposals: res.questions, accepted, rejected, notes: res.notes };
    const generationId = await logGeneration({
      userId: user.id,
      courseId: quiz.courseId,
      kind: "quiz",
      provider: res.provider,
      messages: messages.map((m) => (m.role === "user" ? { ...m, content: m.content.slice(0, 3000) } : m)),
      result,
      usage: res.usage,
    });
    const q = provider.real ? await getQuota(user) : null;
    return {
      ok: true,
      proposals: res.questions,
      notes: res.notes,
      assistantMessage,
      userMessage,
      generationId,
      provider: badge(res.provider),
      quotaRemaining: q ? q.remaining : null,
    };
  } catch (e) {
    return fail(e);
  }
}

const refineInput = z.object({
  quizId: idSchema,
  question: z.unknown(),
  mode: z.enum(["regenerate", "harder", "easier", "rephrase", "distractors"]),
  source: sourceSchema,
  existing: strList.default([]),
});

export type RefineActionResult =
  | { ok: true; question: QuizQuestion; note?: string; provider: ProviderBadge; quotaRemaining: number | null }
  | { ok: false; error: string; code?: AiError["code"] };

export async function refineProposalAction(raw: unknown): Promise<RefineActionResult> {
  const parsed = refineInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Paramètres invalides.", code: "invalid" };
  const input = parsed.data;
  const q = questionSchema.safeParse(input.question);
  if (!q.success) return { ok: false, error: "La question à modifier est invalide.", code: "invalid" };
  const auth = await authorize(input.quizId);
  if (!auth.ok) return { ok: false, error: auth.error, code: "forbidden" };
  const { user, quiz } = auth;
  const provider = getProviderInfo();
  try {
    await assertQuota(user, provider);
    const lessons = await loadSourceLessons(quiz.courseId, input.source);
    if (lessons.length === 0) return { ok: false, error: "La source choisie ne contient aucune leçon exploitable.", code: "empty" };
    const res = await refineQuestion({
      question: q.data,
      mode: input.mode as RefineMode,
      lessons,
      avoid: input.existing,
      seed: `${quiz.id}:${Date.now()}:${Math.random()}`,
      provider,
    });
    await logGeneration({
      userId: user.id,
      courseId: quiz.courseId,
      kind: "quiz",
      provider: res.provider,
      messages: [{ role: "user", content: `Affiner (${input.mode}) : ${q.data.prompt.slice(0, 300)}` }],
      result: { quizId: quiz.id, threadId: `refine:${newId()}`, proposals: [res.question], accepted: [], rejected: [] },
      usage: res.usage,
    });
    const quota = provider.real ? await getQuota(user) : null;
    return { ok: true, question: res.question, note: res.note, provider: badge(res.provider), quotaRemaining: quota ? quota.remaining : null };
  } catch (e) {
    return fail(e);
  }
}

const decisionInput = z.object({ generationId: idSchema, accepted: strList, rejected: strList });

/** Mémorise les propositions acceptées / rejetées pour que l'IA ne les répète pas (même après rechargement). */
export async function recordDecisionsAction(raw: unknown): Promise<{ ok: boolean }> {
  const parsed = decisionInput.safeParse(raw);
  const user = await getCurrentUser();
  if (!parsed.success || !user || !isTeacher(user)) return { ok: false };
  const [row] = await db
    .select()
    .from(s.aiGenerations)
    .where(and(eq(s.aiGenerations.id, parsed.data.generationId), eq(s.aiGenerations.userId, user.id), eq(s.aiGenerations.kind, "quiz")))
    .limit(1);
  const result = row?.result as AssistantResult | null | undefined;
  if (!row || !result || typeof result !== "object") return { ok: false };
  await db
    .update(s.aiGenerations)
    .set({ result: { ...result, accepted: parsed.data.accepted, rejected: parsed.data.rejected }, updatedAt: new Date() })
    .where(eq(s.aiGenerations.id, row.id));
  return { ok: true };
}

function fail(e: unknown): { ok: false; error: string; code?: AiError["code"] } {
  if (e instanceof AiError) return { ok: false, error: e.message, code: e.code };
  console.error("[ai] erreur inattendue", e instanceof Error ? e.message : e);
  return { ok: false, error: "Une erreur inattendue est survenue. Réessayez." };
}
