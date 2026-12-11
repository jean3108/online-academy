"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, isAdmin } from "@/lib/auth";
import { newCode, newId } from "@/lib/ids";
import { ActionError, batch, run, teacherOrThrow, type ActionResult } from "./access";
import { announcementSchema, cohortSchema, parseDateInput } from "./schemas";

async function cohortOrThrow(cohortId: string) {
  const user = await teacherOrThrow();
  const [cohort] = await db.select().from(s.cohorts).where(eq(s.cohorts.id, cohortId)).limit(1);
  if (!cohort || (!isAdmin(user) && cohort.teacherId !== user.id)) throw new ActionError("Classe introuvable ou accès refusé.");
  return { user, cohort };
}

async function freshJoinCode(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const code = newCode(8);
    const [hit] = await db.select({ id: s.cohorts.id }).from(s.cohorts).where(eq(s.cohorts.joinCode, code)).limit(1);
    if (!hit) return code;
  }
  throw new ActionError("Impossible de générer un code d'invitation : réessayez.");
}

export async function createCohortAction(input: z.input<typeof cohortSchema>): Promise<ActionResult<{ id: string }>> {
  const result = await run(async () => {
    const user = await teacherOrThrow();
    const data = cohortSchema.parse(input);
    const id = newId();
    await db.insert(s.cohorts).values({
      id,
      name: data.name,
      description: data.description,
      schoolId: data.schoolId,
      programId: data.programId,
      teacherId: user.id,
      joinCode: await freshJoinCode(),
      startsAt: parseDateInput(data.startsAt),
      endsAt: parseDateInput(data.endsAt),
    });
    revalidatePath("/enseignant/classes");
    return { id };
  });
  if (result.ok) redirect(`/enseignant/classes/${result.id}`);
  return result;
}

export async function updateCohortAction(cohortId: string, input: z.input<typeof cohortSchema>): Promise<ActionResult> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    const data = cohortSchema.parse(input);
    await db
      .update(s.cohorts)
      .set({ name: data.name, description: data.description, schoolId: data.schoolId, programId: data.programId, startsAt: parseDateInput(data.startsAt), endsAt: parseDateInput(data.endsAt) })
      .where(eq(s.cohorts.id, cohortId));
    revalidatePath(`/enseignant/classes/${cohortId}`);
    revalidatePath("/enseignant/classes");
    return {};
  });
}

/** Régénère le code d'invitation (l'ancien lien cesse de fonctionner). */
export async function regenerateJoinCodeAction(cohortId: string): Promise<ActionResult<{ joinCode: string }>> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    const joinCode = await freshJoinCode();
    await db.update(s.cohorts).set({ joinCode }).where(eq(s.cohorts.id, cohortId));
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return { joinCode };
  });
}

export async function archiveCohortAction(cohortId: string, archived: boolean): Promise<ActionResult> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    await db.update(s.cohorts).set({ archivedAt: archived ? new Date() : null }).where(eq(s.cohorts.id, cohortId));
    revalidatePath("/enseignant/classes");
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return {};
  });
}

export async function deleteCohortAction(cohortId: string): Promise<ActionResult> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    await db.delete(s.cohorts).where(eq(s.cohorts.id, cohortId));
    revalidatePath("/enseignant/classes");
    return {};
  });
}

export async function assignCohortCourseAction(cohortId: string, courseId: string, dueAt: string | null): Promise<ActionResult> {
  return run(async () => {
    const { user } = await cohortOrThrow(cohortId);
    const [course] = await db.select({ id: s.courses.id, status: s.courses.status }).from(s.courses).where(eq(s.courses.id, courseId)).limit(1);
    if (!course) throw new ActionError("Cours introuvable.");
    if (course.status !== "published" && !(await canManageCourse(user, courseId))) throw new ActionError("Vous ne pouvez assigner que vos cours ou des cours publiés.");
    const due = parseDateInput(dueAt);
    if (dueAt && !due) throw new ActionError("Date d'échéance invalide.");
    const [m] = await db.select({ v: max(s.cohortCourses.position) }).from(s.cohortCourses).where(eq(s.cohortCourses.cohortId, cohortId));
    await db
      .insert(s.cohortCourses)
      .values({ cohortId, courseId, dueAt: due, position: (m?.v ?? -1) + 1 })
      .onConflictDoUpdate({ target: [s.cohortCourses.cohortId, s.cohortCourses.courseId], set: { dueAt: due } });
    // Les membres actuels sont inscrits au cours assigné.
    const members = await db.select({ userId: s.cohortMembers.userId }).from(s.cohortMembers).where(eq(s.cohortMembers.cohortId, cohortId));
    for (const mem of members) {
      const [exists] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, mem.userId), eq(s.enrollments.courseId, courseId))).limit(1);
      if (!exists) {
        await db.insert(s.enrollments).values({ id: newId(), userId: mem.userId, courseId });
        await db.update(s.courses).set({ enrollmentCount: (await countEnrollments(courseId)) }).where(eq(s.courses.id, courseId));
      }
    }
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return {};
  });
}

async function countEnrollments(courseId: string): Promise<number> {
  const rows = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(eq(s.enrollments.courseId, courseId));
  return rows.length;
}

export async function unassignCohortCourseAction(cohortId: string, courseId: string): Promise<ActionResult> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    await db.delete(s.cohortCourses).where(and(eq(s.cohortCourses.cohortId, cohortId), eq(s.cohortCourses.courseId, courseId)));
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return {};
  });
}

export async function removeCohortMemberAction(cohortId: string, userId: string): Promise<ActionResult> {
  return run(async () => {
    await cohortOrThrow(cohortId);
    await db.delete(s.cohortMembers).where(and(eq(s.cohortMembers.cohortId, cohortId), eq(s.cohortMembers.userId, userId)));
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return {};
  });
}

export async function announceToCohortAction(cohortId: string, input: { title: string; body: string }): Promise<ActionResult<{ notified: number }>> {
  return run(async () => {
    const { user, cohort } = await cohortOrThrow(cohortId);
    const data = announcementSchema.parse(input);
    const members = await db.select({ userId: s.cohortMembers.userId }).from(s.cohortMembers).where(eq(s.cohortMembers.cohortId, cohortId));
    const stmts = [
      db.insert(s.announcements).values({ id: newId(), cohortId, authorId: user.id, title: data.title, body: data.body }),
      ...members.map((m) =>
        db.insert(s.notifications).values({ id: newId(), userId: m.userId, type: "announcement", title: `${cohort.name} : ${data.title}`, body: data.body.slice(0, 280), url: "/tableau-de-bord" }),
      ),
    ];
    await batch(stmts);
    revalidatePath(`/enseignant/classes/${cohortId}`);
    return { notified: members.length };
  });
}
