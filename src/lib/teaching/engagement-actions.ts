"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, max } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { newId } from "@/lib/ids";
import { ActionError, batch, courseOrThrow, run, touchCourse, type ActionResult } from "./access";
import { announcementSchema, assignmentSchema, faqSchema, parseDateInput } from "./schemas";

/* ----------------------------- FAQ ----------------------------- */

async function checkLesson(courseId: string, lessonId: string | null | undefined): Promise<string | null> {
  if (!lessonId) return null;
  const [l] = await db.select({ id: s.lessons.id }).from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, courseId))).limit(1);
  if (!l) throw new ActionError("La leçon choisie n'appartient pas à ce cours.");
  return l.id;
}

export async function saveFaqAction(
  courseId: string,
  faqId: string | null,
  input: { question: string; answer: string; lessonId?: string | null },
): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    const data = faqSchema.parse(input);
    const lessonId = await checkLesson(courseId, data.lessonId);
    let id = faqId;
    if (id) {
      const res = await db
        .update(s.faqs)
        .set({ question: data.question, answer: data.answer, lessonId, updatedAt: new Date() })
        .where(and(eq(s.faqs.id, id), eq(s.faqs.courseId, courseId)));
      if (!res.rowsAffected) throw new ActionError("Question introuvable.");
    } else {
      id = newId();
      const [m] = await db.select({ v: max(s.faqs.position) }).from(s.faqs).where(eq(s.faqs.courseId, courseId));
      await db.insert(s.faqs).values({ id, courseId, lessonId, question: data.question, answer: data.answer, position: (m?.v ?? -1) + 1 });
    }
    await touchCourse(course);
    revalidatePath(`/enseignant/cours/${courseId}/faq`);
    revalidatePath(`/cours/${course.slug}`);
    return { id };
  });
}

export async function deleteFaqAction(courseId: string, faqId: string): Promise<ActionResult> {
  return run(async () => {
    const { course } = await courseOrThrow(courseId);
    await db.delete(s.faqs).where(and(eq(s.faqs.id, faqId), eq(s.faqs.courseId, courseId)));
    await touchCourse(course);
    revalidatePath(`/enseignant/cours/${courseId}/faq`);
    return {};
  });
}

export async function reorderFaqsAction(courseId: string, orderedIds: string[]): Promise<ActionResult> {
  return run(async () => {
    await courseOrThrow(courseId);
    const ids = z.array(z.string().min(1)).max(500).parse(orderedIds);
    const rows = await db.select({ id: s.faqs.id }).from(s.faqs).where(and(eq(s.faqs.courseId, courseId), inArray(s.faqs.id, ids)));
    if (rows.length !== ids.length) throw new ActionError("Liste de questions invalide : rechargez la page.");
    await batch(ids.map((id, i) => db.update(s.faqs).set({ position: i }).where(eq(s.faqs.id, id))));
    revalidatePath(`/enseignant/cours/${courseId}/faq`);
    return {};
  });
}

/* --------------------------- Annonces --------------------------- */

export async function publishAnnouncementAction(courseId: string, input: { title: string; body: string }): Promise<ActionResult<{ notified: number }>> {
  return run(async () => {
    const { user, course } = await courseOrThrow(courseId);
    const data = announcementSchema.parse(input);
    const students = await db.select({ userId: s.enrollments.userId }).from(s.enrollments).where(eq(s.enrollments.courseId, courseId));
    const recipients = students.map((e) => e.userId).filter((id) => id !== user.id);
    const stmts = [
      db.insert(s.announcements).values({ id: newId(), courseId, authorId: user.id, title: data.title, body: data.body }),
      ...recipients.map((userId) =>
        db.insert(s.notifications).values({
          id: newId(),
          userId,
          type: "announcement",
          title: `${course.title} : ${data.title}`,
          body: data.body.slice(0, 280),
          url: `/apprendre/${course.slug}`,
        }),
      ),
    ];
    await batch(stmts);
    revalidatePath(`/enseignant/cours/${courseId}/annonces`);
    return { notified: recipients.length };
  });
}

export async function deleteAnnouncementAction(courseId: string, announcementId: string): Promise<ActionResult> {
  return run(async () => {
    await courseOrThrow(courseId);
    await db.delete(s.announcements).where(and(eq(s.announcements.id, announcementId), eq(s.announcements.courseId, courseId)));
    revalidatePath(`/enseignant/cours/${courseId}/annonces`);
    return {};
  });
}

/* ---------------------------- Devoirs ---------------------------- */

export async function saveAssignmentAction(
  courseId: string,
  assignmentId: string | null,
  input: { title: string; instructions: string; maxScore: number; dueAt?: string | null; lessonId?: string | null },
): Promise<ActionResult<{ id: string }>> {
  return run(async () => {
    const { user, course } = await courseOrThrow(courseId);
    const data = assignmentSchema.omit({ cohortId: true }).parse(input);
    const lessonId = await checkLesson(courseId, data.lessonId);
    const dueAt = parseDateInput(data.dueAt);
    if (data.dueAt && !dueAt) throw new ActionError("Date d'échéance invalide.");
    let id = assignmentId;
    if (id) {
      const res = await db
        .update(s.assignments)
        .set({ title: data.title, instructions: data.instructions, maxScore: data.maxScore, dueAt, lessonId })
        .where(and(eq(s.assignments.id, id), eq(s.assignments.courseId, courseId)));
      if (!res.rowsAffected) throw new ActionError("Devoir introuvable.");
    } else {
      id = newId();
      await db.insert(s.assignments).values({ id, courseId, lessonId, title: data.title, instructions: data.instructions, maxScore: data.maxScore, dueAt, createdBy: user.id });
      const students = await db.select({ userId: s.enrollments.userId }).from(s.enrollments).where(eq(s.enrollments.courseId, courseId));
      const rows = students
        .filter((e) => e.userId !== user.id)
        .map((e) => ({ id: newId(), userId: e.userId, type: "assignment", title: `Nouveau devoir : ${data.title}`, body: course.title, url: `/devoirs/${id}` }));
      if (rows.length) await db.insert(s.notifications).values(rows);
    }
    revalidatePath(`/enseignant/cours/${courseId}/devoirs`);
    revalidatePath("/devoirs");
    return { id };
  });
}

export async function deleteAssignmentAction(courseId: string, assignmentId: string): Promise<ActionResult> {
  return run(async () => {
    await courseOrThrow(courseId);
    await db.delete(s.assignments).where(and(eq(s.assignments.id, assignmentId), eq(s.assignments.courseId, courseId)));
    revalidatePath(`/enseignant/cours/${courseId}/devoirs`);
    revalidatePath("/devoirs");
    return {};
  });
}

export async function gradeSubmissionAction(
  courseId: string,
  submissionId: string,
  input: { grade: number | null; feedback?: string | null },
): Promise<ActionResult> {
  return run(async () => {
    const { user, course } = await courseOrThrow(courseId);
    const [row] = await db
      .select({ sub: s.submissions, assignment: s.assignments })
      .from(s.submissions)
      .innerJoin(s.assignments, eq(s.assignments.id, s.submissions.assignmentId))
      .where(and(eq(s.submissions.id, submissionId), eq(s.assignments.courseId, courseId)))
      .limit(1);
    if (!row) throw new ActionError("Rendu introuvable.");
    const data = z
      .object({ grade: z.number().min(0, "La note ne peut pas être négative.").max(row.assignment.maxScore, `La note ne peut pas dépasser ${row.assignment.maxScore}.`).nullable(), feedback: z.string().trim().max(5000).nullable().optional() })
      .parse(input);
    await db
      .update(s.submissions)
      .set({ grade: data.grade, feedback: data.feedback || null, gradedBy: user.id, gradedAt: data.grade === null ? null : new Date() })
      .where(eq(s.submissions.id, submissionId));
    if (data.grade !== null) {
      await db.insert(s.notifications).values({
        id: newId(),
        userId: row.sub.userId,
        type: "grade",
        title: `Devoir noté : ${row.assignment.title}`,
        body: `${course.title} — ${data.grade}/${row.assignment.maxScore}`,
        url: `/devoirs/${row.assignment.id}`,
      });
    }
    revalidatePath(`/enseignant/cours/${courseId}/devoirs`, "layout");
    revalidatePath(`/devoirs/${row.assignment.id}`);
    return {};
  });
}
