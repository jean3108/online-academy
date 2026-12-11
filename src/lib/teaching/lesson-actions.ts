"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { blocksSchema, type Block } from "@/lib/blocks/types";
import { newId } from "@/lib/ids";
import { loadLessonRenderData } from "@/lib/learning/render-data";
import type { LessonRenderContext } from "@/lib/learning/types";
import { ActionError, courseOrThrow, run, touchCourseStmt, type ActionResult } from "./access";
import { lessonMetaSchema, type LessonMetaInput } from "./schemas";

const MAX_BLOCKS_BYTES = 600_000;

export interface SaveLessonInput {
  meta: LessonMetaInput;
  blocks: unknown;
  /** Horodatage (ms) de la version que l'éditeur a chargée : protège contre l'écrasement par un autre onglet. */
  expectedUpdatedAt: number;
}

/**
 * Enregistre une leçon (métadonnées + blocs). Les blocs sont validés avec `blocksSchema`, les quiz référencés
 * doivent appartenir au même cours. Renvoie le nouvel horodatage de version.
 */
export async function saveLessonAction(courseId: string, lessonId: string, input: SaveLessonInput): Promise<ActionResult<{ updatedAt: number; blocks: Block[] }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const [lesson] = await db.select().from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId))).limit(1);
    if (!lesson) throw new ActionError("Leçon introuvable.");
    if (lesson.updatedAt.getTime() !== input.expectedUpdatedAt) {
      throw new ActionError("Cette leçon a été modifiée ailleurs (autre onglet ou co-enseignant). Rechargez la page pour récupérer la dernière version.");
    }
    const meta = lessonMetaSchema.parse(input.meta);
    const parsed = blocksSchema.safeParse(input.blocks);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const idx = typeof issue?.path[0] === "number" ? ` (bloc ${issue.path[0] + 1})` : "";
      throw new ActionError(`Bloc invalide${idx} : ${issue?.message ?? "contenu incorrect"}.`);
    }
    const blocks = parsed.data;
    if (JSON.stringify(blocks).length > MAX_BLOCKS_BYTES) throw new ActionError("La leçon est trop volumineuse (600 Ko maximum).");
    const ids = blocks.map((b) => b.id);
    if (new Set(ids).size !== ids.length) throw new ActionError("Deux blocs ont le même identifiant : rechargez l'éditeur.");
    const quizIds = [...new Set(blocks.flatMap((b) => (b.type === "quiz" && b.quizId ? [b.quizId] : [])))];
    if (quizIds.length) {
      const found = await db.select({ id: s.quizzes.id }).from(s.quizzes).where(and(eq(s.quizzes.courseId, courseId), inArray(s.quizzes.id, quizIds)));
      if (found.length !== quizIds.length) throw new ActionError("Un bloc Quiz référence un quiz qui n'appartient pas à ce cours.");
    }
    const [clash] = await db
      .select({ id: s.lessons.id })
      .from(s.lessons)
      .where(and(eq(s.lessons.courseId, courseId), eq(s.lessons.slug, meta.slug), ne(s.lessons.id, lessonId)))
      .limit(1);
    if (clash) throw new ActionError("Cet identifiant d'URL est déjà utilisé par une autre leçon du cours.");

    const updatedAt = new Date();
    await db.batch([
      db
        .update(s.lessons)
        .set({
          title: meta.title,
          slug: meta.slug,
          summary: meta.summary,
          kind: meta.kind,
          durationMinutes: meta.durationMinutes,
          isPreview: meta.isPreview,
          status: meta.status,
          blocks,
          updatedAt,
        })
        .where(eq(s.lessons.id, lessonId)),
      touchCourseStmt(course),
    ]);
    // updatedAt est stocké en secondes : on renvoie la valeur relue pour que la comparaison reste exacte.
    const [fresh] = await db.select({ updatedAt: s.lessons.updatedAt }).from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
    revalidatePath(`/enseignant/cours/${courseId}/programme`);
    revalidatePath(`/apprendre/${course.slug}/${meta.slug}`);
    return { updatedAt: (fresh?.updatedAt ?? updatedAt).getTime(), blocks };
  });
}

/** Crée un quiz brouillon vide rattaché à la leçon, pour l'éditer dans l'éditeur de quiz. */
export async function createQuizForLessonAction(courseId: string, lessonId: string, title: string): Promise<ActionResult<{ quizId: string }>> {
  return run(async () => {
    const { user } = await courseOrThrow(courseId);
    const t = z.string().trim().min(2, "Le titre du quiz est trop court.").max(160).parse(title);
    const [lesson] = await db.select({ id: s.lessons.id }).from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId))).limit(1);
    if (!lesson) throw new ActionError("Leçon introuvable.");
    const quizId = newId();
    await db.insert(s.quizzes).values({ id: quizId, courseId, lessonId, title: t, kind: "practice", questions: [], settings: {}, status: "draft", createdBy: user.id });
    revalidatePath(`/enseignant/cours/${courseId}/lecons/${lessonId}`);
    return { quizId };
  });
}

/** Quiz du cours sélectionnables dans un bloc Quiz. */
export async function listCourseQuizzesAction(courseId: string): Promise<ActionResult<{ quizzes: { id: string; title: string; status: string; questionCount: number }[] }>> {
  return run(async () => {
    await courseOrThrow(courseId);
    const rows = await db.select().from(s.quizzes).where(eq(s.quizzes.courseId, courseId));
    return { quizzes: rows.map((q) => ({ id: q.id, title: q.title, status: q.status, questionCount: q.questions.length })) };
  });
}

/** Contexte de rendu « aperçu étudiant » pour les blocs en cours d'édition (quiz du cours chargés côté serveur). */
export async function previewContextAction(courseId: string, lessonId: string, blocks: unknown): Promise<ActionResult<{ context: LessonRenderContext }>> {
  return run(async () => {
    await courseOrThrow(courseId);
    const [lesson] = await db.select({ id: s.lessons.id }).from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId))).limit(1);
    if (!lesson) throw new ActionError("Leçon introuvable.");
    const parsed = blocksSchema.safeParse(blocks);
    if (!parsed.success) throw new ActionError("Certains blocs sont incomplets : l'aperçu n'est pas disponible.");
    const context = await loadLessonRenderData({ id: lessonId, courseId, blocks: parsed.data }, null, "preview");
    return { context };
  });
}
