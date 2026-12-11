import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { isAdmin, requireRole } from "@/lib/auth";
import { managedCourseIds } from "@/lib/teaching/queries";
import { ProgramBuilder } from "./program-builder";

export const metadata: Metadata = { title: "Parcours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function ProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole("teacher");
  const [program] = await db.select().from(s.programs).where(eq(s.programs.id, id)).limit(1);
  if (!program || (!isAdmin(user) && program.createdBy !== user.id)) notFound();

  const managed = await managedCourseIds(user);
  const [items, schools, courseRows] = await Promise.all([
    db
      .select({ pc: s.programCourses, title: s.courses.title, emoji: s.courses.emoji, status: s.courses.status })
      .from(s.programCourses)
      .innerJoin(s.courses, eq(s.courses.id, s.programCourses.courseId))
      .where(eq(s.programCourses.programId, id))
      .orderBy(asc(s.programCourses.position)),
    db.select({ id: s.schools.id, name: s.schools.name }).from(s.schools).orderBy(asc(s.schools.name)),
    db
      .select({ id: s.courses.id, title: s.courses.title, emoji: s.courses.emoji, status: s.courses.status })
      .from(s.courses)
      .where(managed.length ? or(eq(s.courses.status, "published"), inArray(s.courses.id, managed)) : eq(s.courses.status, "published")),
  ]);
  const available = new Map(courseRows.map((c) => [c.id, c]));

  return (
    <ProgramBuilder
      program={{
        id: program.id,
        slug: program.slug,
        title: program.title,
        subtitle: program.subtitle ?? "",
        description: program.description ?? "",
        level: program.level ?? "",
        officialTitle: program.officialTitle ?? "",
        durationHours: program.durationHours,
        emoji: program.emoji ?? "",
        schoolId: program.schoolId ?? "",
        outcomes: program.outcomes,
        tags: program.tags,
        status: program.status,
        source: program.source,
      }}
      items={items.map((r) => ({
        courseId: r.pc.courseId,
        title: r.title,
        emoji: r.emoji,
        courseStatus: r.status,
        groupLabel: r.pc.groupLabel ?? "",
        labelOverride: r.pc.labelOverride ?? "",
        isRequired: r.pc.isRequired,
        note: r.pc.note ?? "",
      }))}
      schools={schools}
      availableCourses={[...available.values()].sort((a, b) => a.title.localeCompare(b.title, "fr"))}
    />
  );
}
