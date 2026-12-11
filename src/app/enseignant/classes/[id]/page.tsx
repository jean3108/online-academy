import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { isAdmin, requireRole } from "@/lib/auth";
import { managedCourseIds } from "@/lib/teaching/queries";
import { CohortManager } from "./cohort-manager";

export const metadata: Metadata = { title: "Classe · Espace enseignant" };
export const dynamic = "force-dynamic";

const toDateInput = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
const toLocalInput = (d: Date | null) => {
  if (!d) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default async function CohortPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole("teacher");
  const [cohort] = await db.select().from(s.cohorts).where(eq(s.cohorts.id, id)).limit(1);
  if (!cohort || (!isAdmin(user) && cohort.teacherId !== user.id)) notFound();

  const managed = await managedCourseIds(user);
  const [schools, programs, assigned, members, courseOptions] = await Promise.all([
    db.select({ id: s.schools.id, name: s.schools.name }).from(s.schools).orderBy(asc(s.schools.name)),
    db.select({ id: s.programs.id, title: s.programs.title }).from(s.programs).orderBy(asc(s.programs.title)),
    db
      .select({ cc: s.cohortCourses, title: s.courses.title, emoji: s.courses.emoji })
      .from(s.cohortCourses)
      .innerJoin(s.courses, eq(s.courses.id, s.cohortCourses.courseId))
      .where(eq(s.cohortCourses.cohortId, id))
      .orderBy(asc(s.cohortCourses.position)),
    db
      .select({ userId: s.users.id, name: s.users.name, email: s.users.email, joinedAt: s.cohortMembers.joinedAt })
      .from(s.cohortMembers)
      .innerJoin(s.users, eq(s.users.id, s.cohortMembers.userId))
      .where(eq(s.cohortMembers.cohortId, id))
      .orderBy(asc(s.users.name)),
    db.select({ id: s.courses.id, title: s.courses.title, status: s.courses.status }).from(s.courses).orderBy(asc(s.courses.title)),
  ]);
  const managedSet = new Set(managed);
  const options = courseOptions.filter((c) => c.status === "published" || managedSet.has(c.id));

  // Progression de chaque membre : moyenne sur les cours assignés.
  const courseIds = assigned.map((a) => a.cc.courseId);
  const enrolls = courseIds.length && members.length
    ? await db.select({ userId: s.enrollments.userId, courseId: s.enrollments.courseId, pct: s.enrollments.progressPct }).from(s.enrollments).where(inArray(s.enrollments.courseId, courseIds))
    : [];
  const memberRows = members.map((m) => {
    const mine = enrolls.filter((e) => e.userId === m.userId);
    const pcts = courseIds.map((cid) => mine.find((e) => e.courseId === cid)?.pct ?? 0);
    return { ...m, joinedAt: m.joinedAt.toISOString(), progress: pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null };
  });

  return (
    <CohortManager
      cohort={{
        id: cohort.id,
        name: cohort.name,
        description: cohort.description ?? "",
        schoolId: cohort.schoolId ?? "",
        programId: cohort.programId ?? "",
        startsAt: toDateInput(cohort.startsAt),
        endsAt: toDateInput(cohort.endsAt),
        joinCode: cohort.joinCode,
        archived: Boolean(cohort.archivedAt),
      }}
      schools={schools}
      programs={programs}
      assigned={assigned.map((a) => ({ courseId: a.cc.courseId, title: a.title, emoji: a.emoji, dueAt: toLocalInput(a.cc.dueAt) }))}
      members={memberRows}
      courseOptions={options.map((o) => ({ id: o.id, title: o.title }))}
    />
  );
}
