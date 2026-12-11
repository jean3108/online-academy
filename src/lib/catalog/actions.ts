"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { newId } from "@/lib/ids";

const idSchema = z.string().min(1).max(64);
const contextSchema = z.object({ programId: idSchema.optional(), schoolId: idSchema.optional() }).optional();

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Crée l'inscription si absente et incrémente le compteur du cours uniquement dans ce cas. */
async function ensureEnrollment(tx: Tx, userId: string, courseId: string, ctx: { programId?: string | null; schoolId?: string | null }) {
  const inserted = await tx
    .insert(s.enrollments)
    .values({ id: newId(), userId, courseId, programId: ctx.programId ?? null, schoolId: ctx.schoolId ?? null })
    .onConflictDoNothing()
    .returning({ id: s.enrollments.id });
  if (inserted.length > 0) {
    await tx.update(s.courses).set({ enrollmentCount: sql`${s.courses.enrollmentCount} + 1` }).where(eq(s.courses.id, courseId));
  }
}

/**
 * Inscription à un cours publié. Le contexte (parcours / école) n'est retenu que s'il est cohérent
 * (le cours appartient bien au parcours ; l'école est celle du parcours ou une école publique).
 */
export async function enrollInCourseAction(courseId: string, context?: { programId?: string; schoolId?: string }): Promise<void> {
  const parsedId = idSchema.safeParse(courseId);
  const parsedCtx = contextSchema.safeParse(context);
  if (!parsedId.success || !parsedCtx.success) redirect("/cours");

  const [course] = await db
    .select({ id: s.courses.id, slug: s.courses.slug })
    .from(s.courses)
    .where(and(eq(s.courses.id, parsedId.data), eq(s.courses.status, "published")))
    .limit(1);
  if (!course) redirect("/cours");

  const user = await getCurrentUser();
  if (!user) redirect(`/inscription?next=${encodeURIComponent(`/cours/${course.slug}`)}`);

  let programId: string | null = null;
  let schoolId: string | null = null;
  const ctx = parsedCtx.data;
  if (ctx?.programId) {
    const [link] = await db
      .select({ programId: s.programs.id, schoolId: s.programs.schoolId })
      .from(s.programCourses)
      .innerJoin(s.programs, eq(s.programs.id, s.programCourses.programId))
      .where(and(eq(s.programCourses.courseId, course.id), eq(s.programCourses.programId, ctx.programId), eq(s.programs.status, "published")))
      .limit(1);
    if (link) {
      programId = link.programId;
      schoolId = link.schoolId;
    }
  }
  if (!schoolId && ctx?.schoolId) {
    const [school] = await db.select({ id: s.schools.id }).from(s.schools).where(and(eq(s.schools.id, ctx.schoolId), eq(s.schools.isPublic, true))).limit(1);
    schoolId = school?.id ?? null;
  }

  await db.transaction((tx) => ensureEnrollment(tx, user.id, course.id, { programId, schoolId }));
  revalidatePath(`/cours/${course.slug}`);
  revalidatePath("/cours");
  redirect(`/apprendre/${course.slug}`);
}

/** Inscription à un parcours publié et à tous ses cours publiés. */
export async function enrollInProgramAction(programId: string): Promise<void> {
  const parsed = idSchema.safeParse(programId);
  if (!parsed.success) redirect("/parcours");

  const [program] = await db
    .select({ id: s.programs.id, slug: s.programs.slug, schoolId: s.programs.schoolId, schoolPublic: s.schools.isPublic })
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(and(eq(s.programs.id, parsed.data), eq(s.programs.status, "published")))
    .limit(1);
  if (!program) redirect("/parcours");

  const user = await getCurrentUser();
  if (!user) redirect(`/inscription?next=${encodeURIComponent(`/parcours/${program.slug}`)}`);

  // Un parcours d'école non publique n'est accessible qu'aux enseignants et administrateurs.
  if (program.schoolId && program.schoolPublic === false && user.role === "student") redirect("/parcours");

  const links = await db
    .select({ courseId: s.programCourses.courseId })
    .from(s.programCourses)
    .innerJoin(s.courses, eq(s.courses.id, s.programCourses.courseId))
    .where(and(eq(s.programCourses.programId, program.id), eq(s.courses.status, "published")))
    .orderBy(s.programCourses.position);

  await db.transaction(async (tx) => {
    await tx.insert(s.programEnrollments).values({ userId: user.id, programId: program.id }).onConflictDoNothing();
    for (const l of links) await ensureEnrollment(tx, user.id, l.courseId, { programId: program.id, schoolId: program.schoolId });
  });
  revalidatePath(`/parcours/${program.slug}`);
  revalidatePath("/cours");
  redirect(`/parcours/${program.slug}?inscription=ok`);
}
