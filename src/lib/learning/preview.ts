import type { LessonRenderContext } from "./types";

/** Contexte minimal pour une prévisualisation sans données utilisateur (éditeur enseignant). */
export function previewContext(partial: Partial<LessonRenderContext> & Pick<LessonRenderContext, "courseId" | "lessonId">): LessonRenderContext {
  return { userId: null, mode: "preview", quizzes: {}, exercises: {}, flashcards: {}, ...partial };
}
