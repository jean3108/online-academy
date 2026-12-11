import { and, asc, count, desc, eq, inArray, isNull, or, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { PAGE_SIZE, type CatalogViewerOptions, type CourseDetail, type CourseListParams, type CourseListResult, type CourseSummary, type CourseSort, type DurationFilter, type EnrollmentState, type HomeData, type ProgramCourseItem, type ProgramDetail, type ProgramGroup, type ProgramSummary, type SchoolDetail, type SchoolSummary, type SearchResults } from "./types";

/* ------------------------------------------------------------------ */
/* Utilitaires                                                          */
/* ------------------------------------------------------------------ */

/** Échappe les jokers LIKE (%, _, \) d'une saisie utilisateur. */
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

function ilike(column: SQL | AnyColumn, q: string): SQL {
  return sql`lower(${column}) like lower(${likePattern(q)}) escape '\\'`;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,127}$/;

const publishedCourse = eq(s.courses.status, "published");

const courseColumns = {
  id: s.courses.id,
  slug: s.courses.slug,
  title: s.courses.title,
  subtitle: s.courses.subtitle,
  description: s.courses.description,
  level: s.courses.level,
  durationHours: s.courses.durationHours,
  category: s.courses.category,
  emoji: s.courses.emoji,
  coverUrl: s.courses.coverUrl,
  tags: s.courses.tags,
  ratingAvg: s.courses.ratingAvg,
  ratingCount: s.courses.ratingCount,
  enrollmentCount: s.courses.enrollmentCount,
  authorName: s.users.name,
};

type CourseRow = Omit<CourseSummary, "lessonCount">;

async function withLessonCounts(rows: CourseRow[]): Promise<CourseSummary[]> {
  if (rows.length === 0) return [];
  const counts = await db
    .select({ courseId: s.lessons.courseId, n: count() })
    .from(s.lessons)
    .where(and(inArray(s.lessons.courseId, rows.map((r) => r.id)), eq(s.lessons.status, "published")))
    .groupBy(s.lessons.courseId);
  const map = new Map(counts.map((c) => [c.courseId, c.n]));
  return rows.map((r) => ({ ...r, tags: r.tags ?? [], lessonCount: map.get(r.id) ?? 0 }));
}

/* ------------------------------------------------------------------ */
/* Cours                                                                */
/* ------------------------------------------------------------------ */

export async function listCourses(params: CourseListParams = {}): Promise<CourseListResult> {
  const q = params.q?.trim().slice(0, 100) ?? "";
  const conditions: (SQL | undefined)[] = [publishedCourse];
  if (q) {
    conditions.push(
      or(
        ilike(s.courses.title, q),
        ilike(sql`coalesce(${s.courses.subtitle}, '')`, q),
        ilike(sql`coalesce(${s.courses.description}, '')`, q),
        ilike(sql`coalesce(${s.courses.category}, '')`, q),
        ilike(s.courses.tags, q),
      ),
    );
  }
  if (params.category) conditions.push(eq(s.courses.category, params.category));
  if (params.level) conditions.push(eq(s.courses.level, params.level));
  const duration: DurationFilter | undefined = params.duration;
  if (duration === "court") conditions.push(sql`coalesce(${s.courses.durationHours}, 0) < 5`);
  else if (duration === "moyen") conditions.push(sql`coalesce(${s.courses.durationHours}, 0) >= 5 and coalesce(${s.courses.durationHours}, 0) <= 20`);
  else if (duration === "long") conditions.push(sql`coalesce(${s.courses.durationHours}, 0) > 20`);
  const where = and(...conditions);

  const sort: CourseSort = params.sort ?? "populaires";
  const order: SQL[] =
    sort === "recents"
      ? [desc(sql`coalesce(${s.courses.publishedAt}, ${s.courses.createdAt})`)]
      : sort === "mieux-notes"
        ? [desc(sql`coalesce(${s.courses.ratingAvg}, 0)`), desc(s.courses.ratingCount)]
        : sort === "titre"
          ? [asc(sql`lower(${s.courses.title})`)]
          : sort === "duree"
            ? [asc(sql`coalesce(${s.courses.durationHours}, 0)`)]
            : [desc(s.courses.enrollmentCount), desc(s.courses.ratingCount)];
  order.push(asc(sql`lower(${s.courses.title})`));

  const [totalRow] = await db.select({ n: count() }).from(s.courses).where(where);
  const total = totalRow?.n ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(params.page ?? 1) || 1), pageCount);

  const rows = await db
    .select(courseColumns)
    .from(s.courses)
    .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
    .where(where)
    .orderBy(...order)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const categories = await db
    .select({ name: s.courses.category, count: count() })
    .from(s.courses)
    .where(and(publishedCourse, sql`${s.courses.category} is not null and ${s.courses.category} <> ''`))
    .groupBy(s.courses.category)
    .orderBy(asc(s.courses.category));

  return {
    items: await withLessonCounts(rows),
    total,
    page,
    pageCount,
    categories: categories.flatMap((c) => (c.name ? [{ name: c.name, count: c.count }] : [])),
  };
}

export async function getCourseBySlug(slug: string, opts: CatalogViewerOptions = {}): Promise<CourseDetail | null> {
  if (!SLUG_RE.test(slug)) return null;
  const [row] = await db
    .select({
      ...courseColumns,
      objectives: s.courses.objectives,
      prerequisites: s.courses.prerequisites,
      publishedAt: s.courses.publishedAt,
      updatedAt: s.courses.updatedAt,
      authorId: s.users.id,
      authorHeadline: s.users.headline,
      authorBio: s.users.bio,
      authorAvatar: s.users.avatarUrl,
    })
    .from(s.courses)
    .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
    .where(and(eq(s.courses.slug, slug), publishedCourse))
    .limit(1);
  if (!row) return null;

  const [moduleRows, lessonRows, faqRows, reviewRows, programRows] = await Promise.all([
    db.select().from(s.modules).where(eq(s.modules.courseId, row.id)).orderBy(asc(s.modules.position)),
    db
      .select({
        id: s.lessons.id,
        moduleId: s.lessons.moduleId,
        slug: s.lessons.slug,
        title: s.lessons.title,
        summary: s.lessons.summary,
        kind: s.lessons.kind,
        durationMinutes: s.lessons.durationMinutes,
        isPreview: s.lessons.isPreview,
      })
      .from(s.lessons)
      .where(and(eq(s.lessons.courseId, row.id), eq(s.lessons.status, "published")))
      .orderBy(asc(s.lessons.position)),
    db
      .select({ id: s.faqs.id, question: s.faqs.question, answer: s.faqs.answer })
      .from(s.faqs)
      .where(eq(s.faqs.courseId, row.id))
      .orderBy(asc(s.faqs.position)),
    db
      .select({ id: s.reviews.id, rating: s.reviews.rating, comment: s.reviews.comment, createdAt: s.reviews.createdAt, userName: s.users.name })
      .from(s.reviews)
      .innerJoin(s.users, eq(s.users.id, s.reviews.userId))
      .where(eq(s.reviews.courseId, row.id))
      .orderBy(desc(s.reviews.createdAt))
      .limit(20),
    db
      .select({ programId: s.programCourses.programId })
      .from(s.programCourses)
      .where(eq(s.programCourses.courseId, row.id)),
  ]);

  const modules = moduleRows.map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description,
    lessons: lessonRows.filter((l) => l.moduleId === m.id).map((l) => ({ id: l.id, slug: l.slug, title: l.title, summary: l.summary, kind: l.kind, durationMinutes: l.durationMinutes, isPreview: l.isPreview })),
  }));
  const totalMinutes = lessonRows.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);
  const [summary] = await withLessonCounts([{ ...row }]);
  const programs = await listProgramsByIds(programRows.map((p) => p.programId), opts);

  return {
    ...summary,
    objectives: row.objectives ?? [],
    prerequisites: row.prerequisites ?? [],
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    modules,
    totalMinutes,
    faqs: faqRows,
    reviews: reviewRows,
    author: row.authorId && row.authorName ? { id: row.authorId, name: row.authorName, headline: row.authorHeadline, bio: row.authorBio, avatarUrl: row.authorAvatar } : null,
    programs,
  };
}

/** Leçon d'aperçu public (jamais un brouillon, jamais une leçon non marquée « aperçu »). */
export async function getPreviewLesson(courseSlug: string, lessonSlug: string) {
  if (!SLUG_RE.test(courseSlug) || !/^[a-z0-9][a-z0-9-]{0,127}$/i.test(lessonSlug)) return null;
  const [course] = await db
    .select({ id: s.courses.id, slug: s.courses.slug, title: s.courses.title })
    .from(s.courses)
    .where(and(eq(s.courses.slug, courseSlug), publishedCourse))
    .limit(1);
  if (!course) return null;
  const [lesson] = await db
    .select()
    .from(s.lessons)
    .where(and(eq(s.lessons.courseId, course.id), eq(s.lessons.slug, lessonSlug), eq(s.lessons.status, "published"), eq(s.lessons.isPreview, true)))
    .limit(1);
  if (!lesson) return null;
  const siblings = await db
    .select({ slug: s.lessons.slug, title: s.lessons.title, isPreview: s.lessons.isPreview })
    .from(s.lessons)
    .where(and(eq(s.lessons.courseId, course.id), eq(s.lessons.status, "published"), eq(s.lessons.isPreview, true)))
    .orderBy(asc(s.lessons.position));
  return { course, lesson, previews: siblings };
}

export async function getEnrollmentState(userId: string, courseId: string): Promise<EnrollmentState | null> {
  const [e] = await db
    .select({ progressPct: s.enrollments.progressPct, status: s.enrollments.status, lastLessonId: s.enrollments.lastLessonId })
    .from(s.enrollments)
    .where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.courseId, courseId)))
    .limit(1);
  if (!e) return null;
  let lastLessonSlug: string | null = null;
  if (e.lastLessonId) {
    const [l] = await db.select({ slug: s.lessons.slug }).from(s.lessons).where(and(eq(s.lessons.id, e.lastLessonId), eq(s.lessons.courseId, courseId))).limit(1);
    lastLessonSlug = l?.slug ?? null;
  }
  return { progressPct: e.progressPct, status: e.status, lastLessonSlug };
}

/** Progression de l'utilisateur sur plusieurs cours (clé : id de cours). */
export async function getEnrollmentMap(userId: string, courseIds: string[]): Promise<Map<string, EnrollmentState>> {
  const map = new Map<string, EnrollmentState>();
  if (courseIds.length === 0) return map;
  const rows = await db
    .select({ courseId: s.enrollments.courseId, progressPct: s.enrollments.progressPct, status: s.enrollments.status })
    .from(s.enrollments)
    .where(and(eq(s.enrollments.userId, userId), inArray(s.enrollments.courseId, courseIds)));
  for (const r of rows) map.set(r.courseId, { progressPct: r.progressPct, status: r.status, lastLessonSlug: null });
  return map;
}

export async function isEnrolledInProgram(userId: string, programId: string): Promise<boolean> {
  const [r] = await db
    .select({ userId: s.programEnrollments.userId })
    .from(s.programEnrollments)
    .where(and(eq(s.programEnrollments.userId, userId), eq(s.programEnrollments.programId, programId)))
    .limit(1);
  return Boolean(r);
}

/* ------------------------------------------------------------------ */
/* Parcours                                                             */
/* ------------------------------------------------------------------ */

const programColumns = {
  id: s.programs.id,
  slug: s.programs.slug,
  title: s.programs.title,
  subtitle: s.programs.subtitle,
  description: s.programs.description,
  level: s.programs.level,
  officialTitle: s.programs.officialTitle,
  durationHours: s.programs.durationHours,
  emoji: s.programs.emoji,
  coverUrl: s.programs.coverUrl,
  outcomes: s.programs.outcomes,
  tags: s.programs.tags,
  schoolRefId: s.schools.id,
  schoolSlug: s.schools.slug,
  schoolName: s.schools.name,
  schoolShort: s.schools.shortName,
  schoolPublic: s.schools.isPublic,
};

type ProgramRow = {
  id: string; slug: string; title: string; subtitle: string | null; description: string | null; level: s.Level | null;
  officialTitle: string | null; durationHours: number | null; emoji: string | null; coverUrl: string | null;
  outcomes: string[]; tags: string[]; schoolRefId: string | null; schoolSlug: string | null; schoolName: string | null;
  schoolShort: string | null; schoolPublic: boolean | null;
};

/** Visible publiquement : parcours générique (sans école) ou rattaché à une école publique. */
function programVisibility(opts: CatalogViewerOptions): SQL | undefined {
  return opts.includePrivate ? undefined : or(isNull(s.programs.schoolId), eq(s.schools.isPublic, true));
}

async function toProgramSummaries(rows: ProgramRow[]): Promise<ProgramSummary[]> {
  if (rows.length === 0) return [];
  const counts = await db
    .select({ programId: s.programCourses.programId, n: count() })
    .from(s.programCourses)
    .innerJoin(s.courses, eq(s.courses.id, s.programCourses.courseId))
    .where(and(inArray(s.programCourses.programId, rows.map((r) => r.id)), publishedCourse))
    .groupBy(s.programCourses.programId);
  const map = new Map(counts.map((c) => [c.programId, c.n]));
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    level: r.level,
    officialTitle: r.officialTitle,
    durationHours: r.durationHours,
    emoji: r.emoji,
    coverUrl: r.coverUrl,
    outcomes: r.outcomes ?? [],
    tags: r.tags ?? [],
    courseCount: map.get(r.id) ?? 0,
    school: r.schoolRefId && r.schoolSlug && r.schoolName ? { id: r.schoolRefId, slug: r.schoolSlug, name: r.schoolName, shortName: r.schoolShort, isPublic: r.schoolPublic !== false } : null,
  }));
}

async function listProgramsByIds(ids: string[], opts: CatalogViewerOptions): Promise<ProgramSummary[]> {
  if (ids.length === 0) return [];
  const rows = await db
    .select(programColumns)
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(and(inArray(s.programs.id, ids), eq(s.programs.status, "published"), programVisibility(opts)))
    .orderBy(asc(s.programs.title));
  return toProgramSummaries(rows);
}

export async function listPrograms(opts: CatalogViewerOptions & { schoolId?: string; limit?: number } = {}): Promise<ProgramSummary[]> {
  const rows = await db
    .select(programColumns)
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(and(eq(s.programs.status, "published"), programVisibility(opts), opts.schoolId ? eq(s.programs.schoolId, opts.schoolId) : undefined))
    .orderBy(asc(sql`lower(${s.programs.title})`))
    .limit(opts.limit ?? 200);
  return toProgramSummaries(rows);
}

export async function getProgramBySlug(slug: string, opts: CatalogViewerOptions = {}): Promise<ProgramDetail | null> {
  if (!SLUG_RE.test(slug)) return null;
  const [row] = await db
    .select(programColumns)
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(and(eq(s.programs.slug, slug), eq(s.programs.status, "published"), programVisibility(opts)))
    .limit(1);
  if (!row) return null;
  const [summary] = await toProgramSummaries([row]);

  const links = await db
    .select({
      courseId: s.programCourses.courseId,
      position: s.programCourses.position,
      groupLabel: s.programCourses.groupLabel,
      labelOverride: s.programCourses.labelOverride,
      isRequired: s.programCourses.isRequired,
      note: s.programCourses.note,
    })
    .from(s.programCourses)
    .where(eq(s.programCourses.programId, row.id))
    .orderBy(asc(s.programCourses.position));
  const courseRows = links.length
    ? await db
        .select(courseColumns)
        .from(s.courses)
        .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
        .where(and(inArray(s.courses.id, links.map((l) => l.courseId)), publishedCourse))
    : [];
  const courses = new Map((await withLessonCounts(courseRows)).map((c) => [c.id, c]));

  const groups: ProgramGroup[] = [];
  let totalHours = 0;
  for (const l of links) {
    const course = courses.get(l.courseId);
    if (!course) continue;
    totalHours += course.durationHours ?? 0;
    const label = l.groupLabel?.trim() || null;
    let group = groups.find((g) => g.label === label);
    if (!group) {
      group = { label, items: [] };
      groups.push(group);
    }
    const item: ProgramCourseItem = { course, labelOverride: l.labelOverride, isRequired: l.isRequired, note: l.note };
    group.items.push(item);
  }
  return { ...summary, groups, totalHours: row.durationHours ?? Math.round(totalHours * 10) / 10 };
}

/* ------------------------------------------------------------------ */
/* Écoles                                                               */
/* ------------------------------------------------------------------ */

const schoolColumns = {
  id: s.schools.id,
  slug: s.schools.slug,
  name: s.schools.name,
  shortName: s.schools.shortName,
  kind: s.schools.kind,
  sector: s.schools.sector,
  city: s.schools.city,
  tagline: s.schools.tagline,
  isPublic: s.schools.isPublic,
};

export async function listSchools(opts: CatalogViewerOptions = {}): Promise<SchoolSummary[]> {
  const rows = await db
    .select(schoolColumns)
    .from(s.schools)
    .where(opts.includePrivate ? undefined : eq(s.schools.isPublic, true))
    .orderBy(asc(sql`lower(${s.schools.name})`));
  if (rows.length === 0) return [];
  const counts = await db
    .select({ schoolId: s.programs.schoolId, n: count() })
    .from(s.programs)
    .where(and(eq(s.programs.status, "published"), inArray(s.programs.schoolId, rows.map((r) => r.id))))
    .groupBy(s.programs.schoolId);
  const map = new Map(counts.map((c) => [c.schoolId, c.n]));
  return rows.map((r) => ({ ...r, programCount: map.get(r.id) ?? 0 }));
}

export async function getSchoolBySlug(slug: string, opts: CatalogViewerOptions = {}): Promise<SchoolDetail | null> {
  if (!SLUG_RE.test(slug)) return null;
  const [row] = await db
    .select({ ...schoolColumns, description: s.schools.description, website: s.schools.website, logoUrl: s.schools.logoUrl, theme: s.schools.theme })
    .from(s.schools)
    .where(and(eq(s.schools.slug, slug), opts.includePrivate ? undefined : eq(s.schools.isPublic, true)))
    .limit(1);
  if (!row) return null;
  const programs = await listProgramsBySchool(row.id, opts);
  return { ...row, programCount: programs.length, programs };
}

function listProgramsBySchool(schoolId: string, opts: CatalogViewerOptions) {
  return listPrograms({ ...opts, schoolId });
}

/* ------------------------------------------------------------------ */
/* Recherche, accueil                                                   */
/* ------------------------------------------------------------------ */

export async function searchAll(input: string, opts: CatalogViewerOptions = {}): Promise<SearchResults> {
  const q = input.trim().slice(0, 100);
  if (q.length < 2) return { q, courses: [], programs: [], lessons: [] };
  const { items: courses } = await listCourses({ q, sort: "populaires" });

  const programRows = await db
    .select(programColumns)
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(
      and(
        eq(s.programs.status, "published"),
        programVisibility(opts),
        or(ilike(s.programs.title, q), ilike(sql`coalesce(${s.programs.subtitle}, '')`, q), ilike(sql`coalesce(${s.programs.description}, '')`, q), ilike(sql`coalesce(${s.programs.officialTitle}, '')`, q), ilike(s.programs.tags, q)),
      ),
    )
    .limit(12);

  const lessons = await db
    .select({ id: s.lessons.id, slug: s.lessons.slug, title: s.lessons.title, summary: s.lessons.summary, isPreview: s.lessons.isPreview, courseSlug: s.courses.slug, courseTitle: s.courses.title })
    .from(s.lessons)
    .innerJoin(s.courses, eq(s.courses.id, s.lessons.courseId))
    .where(and(publishedCourse, eq(s.lessons.status, "published"), or(ilike(s.lessons.title, q), ilike(sql`coalesce(${s.lessons.summary}, '')`, q))))
    .limit(20);

  return { q, courses, programs: await toProgramSummaries(programRows), lessons };
}

interface FeaturedSetting {
  programs?: string[];
  courses?: string[];
}

async function readFeatured(): Promise<FeaturedSetting> {
  const [row] = await db.select({ value: s.siteSettings.value }).from(s.siteSettings).where(eq(s.siteSettings.key, "featured")).limit(1);
  const v = row?.value;
  if (!v || typeof v !== "object") return {};
  const obj = v as Record<string, unknown>;
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : undefined);
  return { programs: list(obj.programs), courses: list(obj.courses) };
}

export async function getHomeData(): Promise<HomeData> {
  const [[c], [l], [qz], [p], [sc], featured, faqs] = await Promise.all([
    db.select({ n: count() }).from(s.courses).where(publishedCourse),
    db
      .select({ n: count() })
      .from(s.lessons)
      .innerJoin(s.courses, eq(s.courses.id, s.lessons.courseId))
      .where(and(publishedCourse, eq(s.lessons.status, "published"))),
    db
      .select({ n: count() })
      .from(s.quizzes)
      .innerJoin(s.courses, eq(s.courses.id, s.quizzes.courseId))
      .where(and(publishedCourse, eq(s.quizzes.status, "published"))),
    db
      .select({ n: count() })
      .from(s.programs)
      .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
      .where(and(eq(s.programs.status, "published"), programVisibility({}))),
    db.select({ n: count() }).from(s.schools).where(eq(s.schools.isPublic, true)),
    readFeatured(),
    db
      .select({ id: s.faqs.id, question: s.faqs.question, answer: s.faqs.answer })
      .from(s.faqs)
      .where(isNull(s.faqs.courseId))
      .orderBy(asc(s.faqs.position))
      .limit(5),
  ]);

  let featuredCourses: CourseSummary[] = [];
  if (featured.courses?.length) {
    const rows = await db
      .select(courseColumns)
      .from(s.courses)
      .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
      .where(and(publishedCourse, or(inArray(s.courses.slug, featured.courses), inArray(s.courses.id, featured.courses))));
    featuredCourses = await withLessonCounts(rows);
  }
  if (featuredCourses.length === 0) featuredCourses = (await listCourses({ sort: "populaires" })).items.slice(0, 6);

  let featuredPrograms: ProgramSummary[] = [];
  const all = await listPrograms({ limit: 50 });
  if (featured.programs?.length) featuredPrograms = all.filter((x) => featured.programs!.includes(x.slug) || featured.programs!.includes(x.id));
  if (featuredPrograms.length === 0) featuredPrograms = all.slice(0, 3);

  return {
    stats: { courses: c?.n ?? 0, lessons: l?.n ?? 0, quizzes: qz?.n ?? 0, programs: p?.n ?? 0, schools: sc?.n ?? 0 },
    featuredPrograms: featuredPrograms.slice(0, 3),
    featuredCourses: featuredCourses.slice(0, 6),
    faqs,
  };
}

export async function listSiteFaqs() {
  return db
    .select({ id: s.faqs.id, question: s.faqs.question, answer: s.faqs.answer })
    .from(s.faqs)
    .where(isNull(s.faqs.courseId))
    .orderBy(asc(s.faqs.position));
}

/** Réglage `legal` (éditeur du site) ; chaque champ est optionnel. */
export interface LegalSettings {
  name?: string;
  legalForm?: string;
  address?: string;
  siret?: string;
  email?: string;
  phone?: string;
  director?: string;
  hostName?: string;
  hostAddress?: string;
  dpoEmail?: string;
}

export async function getLegalSettings(): Promise<LegalSettings> {
  const [row] = await db.select({ value: s.siteSettings.value }).from(s.siteSettings).where(eq(s.siteSettings.key, "legal")).limit(1);
  const v = row?.value;
  if (!v || typeof v !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (typeof val === "string" && val.trim()) out[k] = val.trim().slice(0, 300);
  }
  return out as LegalSettings;
}

