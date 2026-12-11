import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getManagedCourse } from "@/lib/teaching/access";
import { getPublishChecks } from "@/lib/teaching/publish";
import { CourseInfoForm } from "./_components/course-info-form";
import { CoTeachers } from "./_components/co-teachers";
import { PublishPanel } from "./_components/publish-panel";

export const metadata: Metadata = { title: "Informations du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function CourseInfoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { course, user } = await getManagedCourse(id);
  const [checks, teachers, author] = await Promise.all([
    getPublishChecks(id),
    db
      .select({ id: s.users.id, name: s.users.name, email: s.users.email })
      .from(s.courseTeachers)
      .innerJoin(s.users, eq(s.users.id, s.courseTeachers.userId))
      .where(eq(s.courseTeachers.courseId, id))
      .orderBy(asc(s.users.name)),
    course.authorId ? db.select({ name: s.users.name, email: s.users.email }).from(s.users).where(eq(s.users.id, course.authorId)).limit(1) : Promise.resolve([]),
  ]);
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <CourseInfoForm
        courseId={id}
        initial={{
          title: course.title,
          slug: course.slug,
          subtitle: course.subtitle ?? "",
          description: course.description ?? "",
          level: course.level,
          durationHours: course.durationHours,
          category: course.category ?? "",
          emoji: course.emoji ?? "",
          tags: course.tags,
          objectives: course.objectives,
          prerequisites: course.prerequisites,
        }}
        importedFromFiles={course.source === "file"}
      />
      <aside className="space-y-6">
        <PublishPanel courseId={id} status={course.status} checks={checks} />
        <CoTeachers courseId={id} author={author[0] ?? null} teachers={teachers} canEdit={user.id === course.authorId || user.role === "admin"} />
      </aside>
    </div>
  );
}
