import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Export JSON complet d'un cours (réservé à ceux qui le gèrent). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !(await canManageCourse(user, id))) return new NextResponse("Introuvable", { status: 404 });
  const [course] = await db.select().from(s.courses).where(eq(s.courses.id, id)).limit(1);
  if (!course) return new NextResponse("Introuvable", { status: 404 });
  const [modules, lessons, quizzes, faqs] = await Promise.all([
    db.select().from(s.modules).where(eq(s.modules.courseId, id)).orderBy(asc(s.modules.position)),
    db.select().from(s.lessons).where(eq(s.lessons.courseId, id)).orderBy(asc(s.lessons.position)),
    db.select().from(s.quizzes).where(eq(s.quizzes.courseId, id)),
    db.select().from(s.faqs).where(eq(s.faqs.courseId, id)).orderBy(asc(s.faqs.position)),
  ]);
  const payload = {
    format: "online-academy-course",
    version: 1,
    exportedAt: new Date().toISOString(),
    course: { ...course, authorId: undefined },
    modules,
    lessons,
    quizzes: quizzes.map((q) => ({ ...q, createdBy: undefined })),
    faqs,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="cours-${course.slug}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
