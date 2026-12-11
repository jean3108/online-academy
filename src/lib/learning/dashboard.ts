/** Chargeurs de données du tableau de bord, de « Mes cours » et de « Mes classes » (module serveur). */
import { and, asc, desc, eq, gte, inArray, isNotNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { startOfWeek } from "@/lib/gamification/levels";

export interface EnrolledCourse {
  enrollmentId: string;
  courseId: string;
  slug: string;
  title: string;
  emoji: string | null;
  level: s.Level;
  status: "active" | "completed";
  progressPct: number;
  lastAccessAt: Date | null;
  completedAt: Date | null;
  lastLessonSlug: string | null;
  lastLessonTitle: string | null;
  certificateId: string | null;
  totalLessons: number;
  bookmarked: boolean;
  myRating: number | null;
}

export async function loadEnrolledCourses(userId: string): Promise<EnrolledCourse[]> {
  const rows = await db
    .select({ e: s.enrollments, c: s.courses })
    .from(s.enrollments)
    .innerJoin(s.courses, eq(s.courses.id, s.enrollments.courseId))
    .where(and(eq(s.enrollments.userId, userId), inArray(s.courses.status, ["published", "archived"])))
    .orderBy(desc(s.enrollments.lastAccessAt), desc(s.enrollments.enrolledAt));
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.c.id);
  const lastIds = rows.map((r) => r.e.lastLessonId).filter((x): x is string => Boolean(x));
  const [lessonCounts, lastLessons, certs, marks, reviews] = await Promise.all([
    db.select({ courseId: s.lessons.courseId, n: sql<number>`count(*)` }).from(s.lessons).where(and(inArray(s.lessons.courseId, ids), eq(s.lessons.status, "published"))).groupBy(s.lessons.courseId),
    lastIds.length ? db.select({ id: s.lessons.id, slug: s.lessons.slug, title: s.lessons.title }).from(s.lessons).where(inArray(s.lessons.id, lastIds)) : Promise.resolve([]),
    db.select({ id: s.certificates.id, courseId: s.certificates.courseId }).from(s.certificates).where(and(eq(s.certificates.userId, userId), inArray(s.certificates.courseId, ids))),
    db.select({ courseId: s.lessons.courseId }).from(s.bookmarks).innerJoin(s.lessons, eq(s.lessons.id, s.bookmarks.lessonId)).where(and(eq(s.bookmarks.userId, userId), inArray(s.lessons.courseId, ids))),
    db.select({ courseId: s.reviews.courseId, rating: s.reviews.rating }).from(s.reviews).where(and(eq(s.reviews.userId, userId), inArray(s.reviews.courseId, ids))),
  ]);
  return rows.map(({ e, c }) => {
    const last = lastLessons.find((l) => l.id === e.lastLessonId);
    return {
      enrollmentId: e.id,
      courseId: c.id,
      slug: c.slug,
      title: c.title,
      emoji: c.emoji,
      level: c.level,
      status: e.status,
      progressPct: e.progressPct,
      lastAccessAt: e.lastAccessAt,
      completedAt: e.completedAt,
      lastLessonSlug: last?.slug ?? null,
      lastLessonTitle: last?.title ?? null,
      certificateId: certs.find((x) => x.courseId === c.id)?.id ?? null,
      totalLessons: Number(lessonCounts.find((l) => l.courseId === c.id)?.n ?? 0),
      bookmarked: marks.some((m) => m.courseId === c.id),
      myRating: reviews.find((r) => r.courseId === c.id)?.rating ?? null,
    };
  });
}

export interface BookmarkedLesson {
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  courseSlug: string;
  courseTitle: string;
}

export async function loadBookmarks(userId: string): Promise<BookmarkedLesson[]> {
  return db
    .select({ lessonId: s.lessons.id, lessonSlug: s.lessons.slug, lessonTitle: s.lessons.title, courseSlug: s.courses.slug, courseTitle: s.courses.title })
    .from(s.bookmarks)
    .innerJoin(s.lessons, eq(s.lessons.id, s.bookmarks.lessonId))
    .innerJoin(s.courses, eq(s.courses.id, s.lessons.courseId))
    .where(eq(s.bookmarks.userId, userId))
    .orderBy(desc(s.bookmarks.createdAt));
}

export interface ProgramProgress {
  id: string;
  slug: string;
  title: string;
  emoji: string | null;
  completed: boolean;
  doneCourses: number;
  totalCourses: number;
  groups: { label: string; done: number; total: number }[];
}

export async function loadProgramProgress(userId: string): Promise<ProgramProgress[]> {
  const enrolled = await db
    .select({ p: s.programs, pe: s.programEnrollments })
    .from(s.programEnrollments)
    .innerJoin(s.programs, eq(s.programs.id, s.programEnrollments.programId))
    .where(eq(s.programEnrollments.userId, userId));
  if (enrolled.length === 0) return [];
  const links = await db.select().from(s.programCourses).where(inArray(s.programCourses.programId, enrolled.map((e) => e.p.id))).orderBy(asc(s.programCourses.position));
  const mine = await db.select({ courseId: s.enrollments.courseId, status: s.enrollments.status }).from(s.enrollments).where(eq(s.enrollments.userId, userId));
  const done = new Set(mine.filter((m) => m.status === "completed").map((m) => m.courseId));
  return enrolled.map(({ p, pe }) => {
    const mineLinks = links.filter((l) => l.programId === p.id);
    const groups = new Map<string, { done: number; total: number }>();
    for (const l of mineLinks) {
      const g = groups.get(l.groupLabel ?? "Cours") ?? { done: 0, total: 0 };
      g.total++;
      if (done.has(l.courseId)) g.done++;
      groups.set(l.groupLabel ?? "Cours", g);
    }
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      emoji: p.emoji,
      completed: Boolean(pe.completedAt),
      doneCourses: mineLinks.filter((l) => done.has(l.courseId)).length,
      totalCourses: mineLinks.length,
      groups: [...groups].map(([label, v]) => ({ label, ...v })),
    };
  });
}

export async function weeklyXp(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`coalesce(sum(${s.xpEvents.amount}), 0)` })
    .from(s.xpEvents)
    .where(and(eq(s.xpEvents.userId, userId), gte(s.xpEvents.createdAt, startOfWeek())));
  return Number(row?.n ?? 0);
}

export interface ClassInfo {
  id: string;
  name: string;
  description: string | null;
  schoolName: string | null;
  teacherName: string;
  joinedAt: Date;
  courses: { courseId: string; slug: string; title: string; dueAt: Date | null; progressPct: number; status: "active" | "completed" | null }[];
}

export async function loadMyClasses(userId: string): Promise<ClassInfo[]> {
  const memberships = await db
    .select({ cohort: s.cohorts, joinedAt: s.cohortMembers.joinedAt, teacherName: s.users.name })
    .from(s.cohortMembers)
    .innerJoin(s.cohorts, eq(s.cohorts.id, s.cohortMembers.cohortId))
    .innerJoin(s.users, eq(s.users.id, s.cohorts.teacherId))
    .where(eq(s.cohortMembers.userId, userId))
    .orderBy(desc(s.cohortMembers.joinedAt));
  if (memberships.length === 0) return [];
  const cohortIds = memberships.map((m) => m.cohort.id);
  const schoolIds = memberships.map((m) => m.cohort.schoolId).filter((x): x is string => Boolean(x));
  const [cc, schoolRows, myEnrollments] = await Promise.all([
    db
      .select({ cohortId: s.cohortCourses.cohortId, dueAt: s.cohortCourses.dueAt, courseId: s.courses.id, slug: s.courses.slug, title: s.courses.title, status: s.courses.status })
      .from(s.cohortCourses)
      .innerJoin(s.courses, eq(s.courses.id, s.cohortCourses.courseId))
      .where(inArray(s.cohortCourses.cohortId, cohortIds))
      .orderBy(asc(s.cohortCourses.position)),
    schoolIds.length ? db.select({ id: s.schools.id, name: s.schools.name }).from(s.schools).where(inArray(s.schools.id, schoolIds)) : Promise.resolve([]),
    db.select().from(s.enrollments).where(eq(s.enrollments.userId, userId)),
  ]);
  return memberships.map((m) => ({
    id: m.cohort.id,
    name: m.cohort.name,
    description: m.cohort.description,
    schoolName: schoolRows.find((x) => x.id === m.cohort.schoolId)?.name ?? null,
    teacherName: m.teacherName,
    joinedAt: m.joinedAt,
    courses: cc
      .filter((c) => c.cohortId === m.cohort.id && c.status !== "draft")
      .map((c) => {
        const en = myEnrollments.find((e) => e.courseId === c.courseId);
        return { courseId: c.courseId, slug: c.slug, title: c.title, dueAt: c.dueAt, progressPct: en?.progressPct ?? 0, status: en?.status ?? null };
      }),
  }));
}

/** Annonces destinées à l'étudiant (cours suivis ou classes), les plus récentes d'abord. */
export async function loadAnnouncements(userId: string, limit = 3) {
  const [en, mem] = await Promise.all([
    db.select({ id: s.enrollments.courseId }).from(s.enrollments).where(eq(s.enrollments.userId, userId)),
    db.select({ id: s.cohortMembers.cohortId }).from(s.cohortMembers).where(eq(s.cohortMembers.userId, userId)),
  ]);
  const conds = [en.length ? inArray(s.announcements.courseId, en.map((e) => e.id)) : undefined, mem.length ? inArray(s.announcements.cohortId, mem.map((m) => m.id)) : undefined].filter((c) => c !== undefined);
  if (conds.length === 0) return [];
  return db
    .select({ id: s.announcements.id, title: s.announcements.title, body: s.announcements.body, createdAt: s.announcements.createdAt, authorName: s.users.name })
    .from(s.announcements)
    .innerJoin(s.users, eq(s.users.id, s.announcements.authorId))
    .where(or(...conds))
    .orderBy(desc(s.announcements.createdAt))
    .limit(limit);
}

/** Échéances à venir : cours de mes classes avec date limite, et devoirs de mes classes. */
export async function loadDeadlines(userId: string) {
  const classes = await loadMyClasses(userId);
  const now = Date.now() - 24 * 3600_000;
  const items: { key: string; label: string; className: string; dueAt: Date; href: string; done: boolean }[] = [];
  for (const c of classes)
    for (const course of c.courses)
      if (course.dueAt && course.dueAt.getTime() >= now) items.push({ key: `${c.id}:${course.courseId}`, label: course.title, className: c.name, dueAt: course.dueAt, href: `/apprendre/${course.slug}`, done: course.status === "completed" });
  const cohortIds = classes.map((c) => c.id);
  if (cohortIds.length) {
    const as = await db
      .select({ id: s.assignments.id, title: s.assignments.title, dueAt: s.assignments.dueAt, cohortId: s.assignments.cohortId, slug: s.courses.slug })
      .from(s.assignments)
      .innerJoin(s.courses, eq(s.courses.id, s.assignments.courseId))
      .where(and(inArray(s.assignments.cohortId, cohortIds), isNotNull(s.assignments.dueAt), gte(s.assignments.dueAt, new Date(now))));
    const subs = as.length ? await db.select({ a: s.submissions.assignmentId }).from(s.submissions).where(and(eq(s.submissions.userId, userId), inArray(s.submissions.assignmentId, as.map((a) => a.id)))) : [];
    for (const a of as)
      if (a.dueAt) items.push({ key: `a:${a.id}`, label: a.title, className: classes.find((c) => c.id === a.cohortId)?.name ?? "Classe", dueAt: a.dueAt, href: `/apprendre/${a.slug}`, done: subs.some((x) => x.a === a.id) });
  }
  return items.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime()).slice(0, 6);
}

export async function loadSuggestions(userId: string, limit = 3) {
  const mine = await db.select({ id: s.enrollments.courseId }).from(s.enrollments).where(eq(s.enrollments.userId, userId));
  const rows = await db.select().from(s.courses).where(eq(s.courses.status, "published")).orderBy(desc(s.courses.enrollmentCount), desc(s.courses.publishedAt)).limit(limit + mine.length);
  const owned = new Set(mine.map((m) => m.id));
  return rows.filter((c) => !owned.has(c.id)).slice(0, limit);
}
