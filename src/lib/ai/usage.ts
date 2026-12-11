/** Quotas quotidiens, réglages (`siteSettings.ai`) et journalisation (`ai_generations`). Serveur uniquement. */
import { and, eq, gte, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { newId } from "@/lib/ids";
import { AiError, type ProviderInfo, type TokenUsage } from "./types";

const settingsSchema = z.object({
  /** Nombre maximal d'appels à un vrai modèle par utilisateur et par jour (UTC). */
  dailyLimits: z
    .object({ student: z.number().int().min(0).optional(), teacher: z.number().int().min(0).optional(), admin: z.number().int().min(0).optional() })
    .optional(),
  /** Désactive le tuteur IA sans toucher aux autres usages. */
  tutorEnabled: z.boolean().optional(),
});

export const DEFAULT_DAILY_LIMITS = { student: 30, teacher: 120, admin: 300 } as const;

export interface AiSettings {
  dailyLimits: Record<s.Role, number>;
  tutorEnabled: boolean;
}

export async function getAiSettings(): Promise<AiSettings> {
  const [row] = await db.select().from(s.siteSettings).where(eq(s.siteSettings.key, "ai")).limit(1);
  const parsed = settingsSchema.safeParse(row?.value ?? {});
  const v = parsed.success ? parsed.data : {};
  return {
    dailyLimits: { ...DEFAULT_DAILY_LIMITS, ...(v.dailyLimits ?? {}) } as Record<s.Role, number>,
    tutorEnabled: v.tutorEnabled ?? true,
  };
}

function startOfUtcDay(d = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export interface QuotaState {
  used: number;
  limit: number;
  remaining: number;
}

/** Appels à un vrai modèle consommés aujourd'hui (le mode démonstration ne compte pas). */
export async function getQuota(user: Pick<s.User, "id" | "role">): Promise<QuotaState> {
  const settings = await getAiSettings();
  const [row] = await db
    .select({ n: sql<number>`count(*)` })
    .from(s.aiGenerations)
    .where(and(eq(s.aiGenerations.userId, user.id), gte(s.aiGenerations.createdAt, startOfUtcDay()), ne(s.aiGenerations.provider, "offline")));
  const used = Number(row?.n ?? 0);
  const limit = settings.dailyLimits[user.role] ?? DEFAULT_DAILY_LIMITS.student;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

/** Lève une `AiError('quota')` si le quota du jour est épuisé (sans effet en mode démonstration). */
export async function assertQuota(user: Pick<s.User, "id" | "role">, provider: ProviderInfo): Promise<void> {
  if (!provider.real) return;
  const q = await getQuota(user);
  if (q.remaining <= 0) {
    throw new AiError(`Vous avez atteint votre limite quotidienne de ${q.limit} appels à l'IA. Elle sera rétablie demain.`, "quota");
  }
}

export interface LogInput {
  userId: string;
  courseId?: string | null;
  lessonId?: string | null;
  kind: "quiz" | "practice" | "tutor" | "faq" | "lesson";
  provider: ProviderInfo;
  messages: unknown[];
  result?: unknown;
  usage?: TokenUsage;
}

export async function logGeneration(input: LogInput): Promise<string> {
  const id = newId();
  await db.insert(s.aiGenerations).values({
    id,
    userId: input.userId,
    courseId: input.courseId ?? null,
    lessonId: input.lessonId ?? null,
    kind: input.kind,
    provider: input.provider.id,
    model: input.provider.model,
    messages: input.messages,
    result: input.result ?? null,
    inputTokens: input.usage?.inputTokens ?? null,
    outputTokens: input.usage?.outputTokens ?? null,
  });
  return id;
}
