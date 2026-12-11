"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { newId } from "@/lib/ids";

export type SubmitResult = { ok: true } | { ok: false; error: string };

const contentSchema = z.string().trim().min(5, "Votre rendu est trop court.").max(50_000, "Votre rendu est trop long (50 000 caractères maximum).");

/** Dépôt (ou mise à jour) d'un rendu. Réservé aux étudiants inscrits au cours ; un rendu déjà noté n'est plus modifiable. */
export async function submitAssignmentAction(assignmentId: string, content: string): Promise<SubmitResult> {
  const user = await getCurrentUser();
  if (!user || user.disabledAt) return { ok: false, error: "Veuillez vous connecter pour rendre ce devoir." };
  const parsed = contentSchema.safeParse(content);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Rendu invalide." };

  const [assignment] = await db.select().from(s.assignments).where(eq(s.assignments.id, assignmentId)).limit(1);
  if (!assignment) return { ok: false, error: "Devoir introuvable." };
  const [enrolled] = await db
    .select({ id: s.enrollments.id })
    .from(s.enrollments)
    .where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, assignment.courseId)))
    .limit(1);
  if (!enrolled) return { ok: false, error: "Vous devez être inscrit au cours pour rendre ce devoir." };

  const [existing] = await db
    .select()
    .from(s.submissions)
    .where(and(eq(s.submissions.assignmentId, assignmentId), eq(s.submissions.userId, user.id)))
    .limit(1);
  if (existing?.grade !== null && existing?.grade !== undefined) return { ok: false, error: "Ce rendu a déjà été noté : il n'est plus modifiable." };

  if (existing) {
    await db.update(s.submissions).set({ content: parsed.data, submittedAt: new Date() }).where(eq(s.submissions.id, existing.id));
  } else {
    await db.insert(s.submissions).values({ id: newId(), assignmentId, userId: user.id, content: parsed.data });
    if (assignment.createdBy && assignment.createdBy !== user.id) {
      await db.insert(s.notifications).values({
        id: newId(),
        userId: assignment.createdBy,
        type: "submission",
        title: `Nouveau rendu : ${assignment.title}`,
        body: user.name,
        url: `/enseignant/cours/${assignment.courseId}/devoirs/${assignment.id}`,
      });
    }
  }
  revalidatePath(`/devoirs/${assignmentId}`);
  revalidatePath("/devoirs");
  revalidatePath(`/enseignant/cours/${assignment.courseId}/devoirs/${assignmentId}`);
  return { ok: true };
}
