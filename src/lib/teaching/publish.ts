import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { courses, lessons, quizzes } from "@/db/schema";

export interface PublishCheck {
  id: string;
  label: string;
  ok: boolean;
  /** Bloquant : empêche la publication. Sinon simple recommandation. */
  blocking: boolean;
  hint?: string;
}

/** Contrôles préalables à la publication d'un cours. */
export async function getPublishChecks(courseId: string): Promise<PublishCheck[]> {
  const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) return [];
  const [pub] = await db
    .select({ n: sql<number>`count(*)` })
    .from(lessons)
    .where(and(eq(lessons.courseId, courseId), eq(lessons.status, "published")));
  const [total] = await db.select({ n: sql<number>`count(*)` }).from(lessons).where(eq(lessons.courseId, courseId));
  const [empty] = await db
    .select({ n: sql<number>`count(*)` })
    .from(lessons)
    .where(and(eq(lessons.courseId, courseId), eq(lessons.status, "published"), sql`${lessons.blocks} = '[]'`));
  const [draftQuiz] = await db
    .select({ n: sql<number>`count(*)` })
    .from(quizzes)
    .where(and(eq(quizzes.courseId, courseId), eq(quizzes.status, "draft")));
  const published = Number(pub?.n ?? 0);
  const description = (course.description ?? "").trim();
  return [
    { id: "lesson", label: "Au moins une leçon publiée", ok: published > 0, blocking: true, hint: "Passez une leçon au statut « Publiée » dans l'onglet Programme." },
    { id: "description", label: "Une description d'au moins 40 caractères", ok: description.length >= 40, blocking: true, hint: "Renseignez la description dans l'onglet Informations." },
    { id: "title", label: "Un titre explicite", ok: course.title.trim().length >= 3, blocking: true },
    { id: "objectives", label: "Au moins un objectif pédagogique", ok: course.objectives.length > 0, blocking: false, hint: "Les objectifs rassurent les futurs étudiants." },
    { id: "empty", label: "Aucune leçon publiée vide", ok: Number(empty?.n ?? 0) === 0, blocking: false, hint: `${Number(empty?.n ?? 0)} leçon(s) publiée(s) sans contenu.` },
    { id: "quiz", label: "Aucun quiz resté en brouillon", ok: Number(draftQuiz?.n ?? 0) === 0, blocking: false, hint: `${Number(draftQuiz?.n ?? 0)} quiz en brouillon : les étudiants ne les verront pas.` },
    { id: "total", label: "Au moins 3 leçons", ok: Number(total?.n ?? 0) >= 3, blocking: false },
  ];
}
