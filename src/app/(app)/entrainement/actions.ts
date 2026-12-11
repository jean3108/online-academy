"use server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { buildPracticeQuiz } from "@/lib/ai/practice";
import { AiError } from "@/lib/ai/types";
import { getCurrentUser } from "@/lib/auth";
import { buildQuizRenderData } from "@/lib/learning/render-data";
import type { QuizRenderData } from "@/lib/learning/types";

const inputSchema = z.object({
  target: z.string().min(1).max(100),
  count: z.number().int().min(3).max(15),
  difficulty: z.enum(["facile", "moyen", "difficile", "mixte"]),
});

export type StartPracticeResult =
  | { ok: true; quiz: QuizRenderData; courseTitle: string; provider: { label: string; real: boolean }; notes: string[] }
  | { ok: false; error: string };

/** Génère un quiz d'entraînement à la volée pour l'étudiant connecté (IA si disponible, sinon banque du cours + générateur hors-ligne). */
export async function startPracticeAction(raw: unknown): Promise<StartPracticeResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Connectez-vous pour vous entraîner." };
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Réglages invalides." };
  try {
    const built = await buildPracticeQuiz({ user, ...parsed.data });
    const [quiz] = await db.select().from(s.quizzes).where(eq(s.quizzes.id, built.quizId)).limit(1);
    const [course] = await db.select({ title: s.courses.title }).from(s.courses).where(eq(s.courses.id, built.courseId)).limit(1);
    if (!quiz) return { ok: false, error: "Le quiz n'a pas pu être créé." };
    return {
      ok: true,
      quiz: buildQuizRenderData(quiz, [], `${user.id}:${quiz.id}`),
      courseTitle: course?.title ?? "",
      provider: { label: built.provider.label, real: built.provider.real },
      notes: built.notes,
    };
  } catch (e) {
    if (e instanceof AiError) return { ok: false, error: e.message };
    console.error("[entrainement]", e instanceof Error ? e.message : e);
    return { ok: false, error: "Une erreur est survenue. Réessayez dans un instant." };
  }
}
