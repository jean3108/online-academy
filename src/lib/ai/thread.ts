/** Lecture de l'historique d'itération de l'assistant (table `ai_generations`). Serveur uniquement. */
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { questionSchema, type QuizQuestion } from "@/lib/quiz/types";
import type { ChatMessage } from "./types";

export interface AssistantResult {
  quizId: string;
  threadId: string;
  proposals: QuizQuestion[];
  accepted: string[];
  rejected: string[];
  notes?: string[];
}

export interface AssistantThread {
  generationId: string;
  threadId: string;
  messages: ChatMessage[];
  proposals: QuizQuestion[];
  accepted: string[];
  rejected: string[];
}

function parseResult(raw: unknown): AssistantResult | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.quizId !== "string" || typeof r.threadId !== "string") return null;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const proposals = (Array.isArray(r.proposals) ? r.proposals : []).flatMap((p) => {
    const parsed = questionSchema.safeParse(p);
    return parsed.success ? [parsed.data] : [];
  });
  return { quizId: r.quizId, threadId: r.threadId, proposals, accepted: strings(r.accepted), rejected: strings(r.rejected), notes: strings(r.notes) };
}

function parseMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((m) => {
    if (typeof m !== "object" || m === null) return [];
    const { role, content } = m as { role?: unknown; content?: unknown };
    return (role === "user" || role === "assistant") && typeof content === "string" ? [{ role, content }] : [];
  });
}

/** Dernier échange de l'enseignant avec l'assistant pour ce quiz (ou `null`). */
export async function loadAssistantThread(userId: string, courseId: string, quizId: string): Promise<AssistantThread | null> {
  const rows = await db
    .select()
    .from(s.aiGenerations)
    .where(and(eq(s.aiGenerations.userId, userId), eq(s.aiGenerations.courseId, courseId), eq(s.aiGenerations.kind, "quiz")))
    .orderBy(desc(s.aiGenerations.createdAt))
    .limit(40);
  for (const row of rows) {
    const result = parseResult(row.result);
    if (result?.quizId === quizId) {
      return {
        generationId: row.id,
        threadId: result.threadId,
        messages: parseMessages(row.messages),
        proposals: result.proposals,
        accepted: result.accepted,
        rejected: result.rejected,
      };
    }
  }
  return null;
}
