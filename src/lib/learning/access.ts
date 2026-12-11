/** Contrôle d'accès et chargement du plan d'un cours pour le lecteur de leçon (module serveur). */
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse } from "@/lib/auth";

export interface CourseAccess {
  course: s.Course;
  enrollment: s.Enrollment | null;
  /** Admin, auteur ou co-enseignant du cours. */
  manager: boolean;
}

/** Résout un cours par slug et l'accès de l'utilisateur. Un cours non publié n'est visible que de ses gestionnaires. */
export async function getCourseAccess(slug: string, user: s.User): Promise<CourseAccess | null> {
  const [course] = await db.select().from(s.courses).where(eq(s.courses.slug, slug)).limit(1);
  if (!course) return null;
  const manager = await canManageCourse(user, course.id);
  if (course.status === "draft" && !manager) return null;
  const [enrollment] = await db.select().from(s.enrollments).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, course.id))).limit(1);
  return { course, enrollment: enrollment ?? null, manager };
}

export interface OutlineLesson {
  id: string;
  slug: string;
  title: string;
  kind: s.LessonKind;
  durationMinutes: number | null;
  isPreview: boolean;
  draft: boolean;
  completed: boolean;
  moduleId: string;
}
export interface OutlineModule {
  id: string;
  title: string;
  lessons: OutlineLesson[];
}

/** Plan du cours (modules → leçons) avec état de complétion. Les leçons brouillon sont réservées aux gestionnaires. */
export async function loadOutline(courseId: string, userId: string, includeDrafts: boolean): Promise<OutlineModule[]> {
  const [mods, lessons, progress] = await Promise.all([
    db.select().from(s.modules).where(eq(s.modules.courseId, courseId)).orderBy(asc(s.modules.position)),
    db
      .select({
        id: s.lessons.id,
        slug: s.lessons.slug,
        title: s.lessons.title,
        kind: s.lessons.kind,
        durationMinutes: s.lessons.durationMinutes,
        isPreview: s.lessons.isPreview,
        status: s.lessons.status,
        moduleId: s.lessons.moduleId,
      })
      .from(s.lessons)
      .where(includeDrafts ? eq(s.lessons.courseId, courseId) : and(eq(s.lessons.courseId, courseId), eq(s.lessons.status, "published")))
      .orderBy(asc(s.lessons.position)),
    db.select({ lessonId: s.lessonProgress.lessonId }).from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.courseId, courseId), eq(s.lessonProgress.status, "completed"))),
  ]);
  const done = new Set(progress.map((p) => p.lessonId));
  return mods
    .map((m) => ({
      id: m.id,
      title: m.title,
      lessons: lessons
        .filter((l) => l.moduleId === m.id)
        .map((l) => ({ id: l.id, slug: l.slug, title: l.title, kind: l.kind, durationMinutes: l.durationMinutes, isPreview: l.isPreview, draft: l.status !== "published", completed: done.has(l.id), moduleId: l.moduleId })),
    }))
    .filter((m) => m.lessons.length > 0);
}

export interface LessonAccess {
  lesson: s.Lesson;
  course: s.Course;
  enrolled: boolean;
  manager: boolean;
}

/**
 * Autorisation d'agir sur une leçon (actions serveur). L'étudiant doit être inscrit et la leçon publiée ;
 * un gestionnaire du cours peut aussi y accéder (aperçu), sans progression enregistrée.
 */
export async function getLessonAccess(user: s.User, lessonId: string): Promise<LessonAccess | null> {
  const [lesson] = await db.select().from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1);
  if (!lesson) return null;
  const [course] = await db.select().from(s.courses).where(eq(s.courses.id, lesson.courseId)).limit(1);
  if (!course) return null;
  const manager = await canManageCourse(user, course.id);
  const [enrollment] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, course.id))).limit(1);
  const enrolled = Boolean(enrollment);
  if (!manager && (!enrolled || lesson.status !== "published" || course.status === "draft")) return null;
  return { lesson, course, enrolled, manager };
}

/** Ids des cours publiés auxquels l'utilisateur est inscrit. */
export async function enrolledCourseIds(userId: string): Promise<string[]> {
  const rows = await db.select({ id: s.enrollments.courseId }).from(s.enrollments).where(eq(s.enrollments.userId, userId));
  if (rows.length === 0) return [];
  const published = await db.select({ id: s.courses.id }).from(s.courses).where(and(inArray(s.courses.id, rows.map((r) => r.id)), eq(s.courses.status, "published")));
  return published.map((c) => c.id);
}

/** Vrai si l'utilisateur est inscrit au cours (l'XP et la progression ne sont accordés qu'aux inscrits). */
export async function isEnrolled(userId: string, courseId: string): Promise<boolean> {
  const [row] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.courseId, courseId))).limit(1);
  return Boolean(row);
}
