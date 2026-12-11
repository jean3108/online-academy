/** Requêtes de lecture de l'espace enseignant (agrégats, listes). Les appelants vérifient déjà les droits. */
import { and, asc, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { isAdmin } from "@/lib/auth";

/** Identifiants des cours gérés par l'utilisateur (tous pour un admin). */
export async function managedCourseIds(user: s.User): Promise<string[]> {
  if (isAdmin(user)) return (await db.select({ id: s.courses.id }).from(s.courses)).map((c) => c.id);
  const own = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.authorId, user.id));
  const co = await db.select({ id: s.courseTeachers.courseId }).from(s.courseTeachers).where(eq(s.courseTeachers.userId, user.id));
  return [...new Set([...own.map((c) => c.id), ...co.map((c) => c.id)])];
}

export interface CourseRow {
  course: s.Course;
  lessonCount: number;
  publishedLessonCount: number;
  students: number;
  authorName: string | null;
}

export async function listManagedCourses(user: s.User, opts: { q?: string; status?: string } = {}): Promise<CourseRow[]> {
  const ids = await managedCourseIds(user);
  if (!ids.length) return [];
  const conds = [inArray(s.courses.id, ids)];
  if (opts.status && ["draft", "published", "archived"].includes(opts.status)) conds.push(eq(s.courses.status, opts.status as s.PublishStatus));
  const q = opts.q?.trim();
  if (q) {
    const pattern = `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    conds.push(or(sql`${s.courses.title} like ${pattern} escape '\\'`, like(s.courses.slug, pattern))!);
  }
  const rows = await db
    .select({ course: s.courses, authorName: s.users.name })
    .from(s.courses)
    .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
    .where(and(...conds))
    .orderBy(desc(s.courses.updatedAt));
  if (!rows.length) return [];
  const cids = rows.map((r) => r.course.id);
  const lessonAgg = await db
    .select({ courseId: s.lessons.courseId, total: sql<number>`count(*)`, pub: sql<number>`sum(case when ${s.lessons.status} = 'published' then 1 else 0 end)` })
    .from(s.lessons)
    .where(inArray(s.lessons.courseId, cids))
    .groupBy(s.lessons.courseId);
  const enrollAgg = await db
    .select({ courseId: s.enrollments.courseId, n: sql<number>`count(*)` })
    .from(s.enrollments)
    .where(inArray(s.enrollments.courseId, cids))
    .groupBy(s.enrollments.courseId);
  const la = new Map(lessonAgg.map((r) => [r.courseId, r]));
  const ea = new Map(enrollAgg.map((r) => [r.courseId, Number(r.n)]));
  return rows.map((r) => ({
    course: r.course,
    authorName: r.authorName,
    lessonCount: Number(la.get(r.course.id)?.total ?? 0),
    publishedLessonCount: Number(la.get(r.course.id)?.pub ?? 0),
    students: ea.get(r.course.id) ?? 0,
  }));
}

export async function getCurriculum(courseId: string) {
  const [mods, less] = await Promise.all([
    db.select().from(s.modules).where(eq(s.modules.courseId, courseId)).orderBy(asc(s.modules.position)),
    db
      .select({
        id: s.lessons.id,
        moduleId: s.lessons.moduleId,
        slug: s.lessons.slug,
        title: s.lessons.title,
        kind: s.lessons.kind,
        durationMinutes: s.lessons.durationMinutes,
        position: s.lessons.position,
        isPreview: s.lessons.isPreview,
        status: s.lessons.status,
        blockCount: sql<number>`json_array_length(${s.lessons.blocks})`,
      })
      .from(s.lessons)
      .where(eq(s.lessons.courseId, courseId))
      .orderBy(asc(s.lessons.position)),
  ]);
  return mods.map((m) => ({
    id: m.id,
    title: m.title,
    lessons: less.filter((l) => l.moduleId === m.id).map((l) => ({ ...l, blockCount: Number(l.blockCount ?? 0) })),
  }));
}

export interface StudentRow {
  userId: string;
  name: string;
  email: string;
  progressPct: number;
  status: "active" | "completed";
  enrolledAt: Date;
  lastAccessAt: Date | null;
  lessonsDone: number;
  quizAvg: number | null;
  quizAttempts: number;
}

export async function getCourseStudents(courseId: string): Promise<StudentRow[]> {
  const rows = await db
    .select({ e: s.enrollments, name: s.users.name, email: s.users.email })
    .from(s.enrollments)
    .innerJoin(s.users, eq(s.users.id, s.enrollments.userId))
    .where(eq(s.enrollments.courseId, courseId))
    .orderBy(asc(s.users.name));
  if (!rows.length) return [];
  const done = await db
    .select({ userId: s.lessonProgress.userId, n: sql<number>`count(*)` })
    .from(s.lessonProgress)
    .where(and(eq(s.lessonProgress.courseId, courseId), eq(s.lessonProgress.status, "completed")))
    .groupBy(s.lessonProgress.userId);
  const quizAgg = await db
    .select({ userId: s.quizAttempts.userId, avg: sql<number>`avg(${s.quizAttempts.score})`, n: sql<number>`count(*)` })
    .from(s.quizAttempts)
    .innerJoin(s.quizzes, eq(s.quizzes.id, s.quizAttempts.quizId))
    .where(eq(s.quizzes.courseId, courseId))
    .groupBy(s.quizAttempts.userId);
  const d = new Map(done.map((r) => [r.userId, Number(r.n)]));
  const qa = new Map(quizAgg.map((r) => [r.userId, r]));
  return rows.map((r) => ({
    userId: r.e.userId,
    name: r.name,
    email: r.email,
    progressPct: r.e.progressPct,
    status: r.e.status,
    enrolledAt: r.e.enrolledAt,
    lastAccessAt: r.e.lastAccessAt,
    lessonsDone: d.get(r.e.userId) ?? 0,
    quizAvg: qa.has(r.e.userId) ? Math.round(Number(qa.get(r.e.userId)!.avg)) : null,
    quizAttempts: Number(qa.get(r.e.userId)?.n ?? 0),
  }));
}

/** Échappe une cellule CSV (et neutralise l'injection de formules tableur). */
export function csvCell(value: unknown): string {
  let v = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}
