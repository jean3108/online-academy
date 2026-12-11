import type { Level } from "@/db/schema";

export const PAGE_SIZE = 12;

export type CourseSort = "populaires" | "recents" | "mieux-notes" | "titre" | "duree";
export type DurationFilter = "court" | "moyen" | "long";

export const SORT_LABELS: Record<CourseSort, string> = {
  populaires: "Les plus suivis",
  recents: "Les plus récents",
  "mieux-notes": "Les mieux notés",
  titre: "Titre (A → Z)",
  duree: "Durée croissante",
};

export const DURATION_LABELS: Record<DurationFilter, string> = {
  court: "Moins de 5 h",
  moyen: "De 5 à 20 h",
  long: "Plus de 20 h",
};

export const LEVEL_LABELS: Record<Level, string> = {
  debutant: "Débutant",
  intermediaire: "Intermédiaire",
  avance: "Avancé",
};

export interface CourseSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  level: Level;
  durationHours: number | null;
  category: string | null;
  emoji: string | null;
  coverUrl: string | null;
  tags: string[];
  ratingAvg: number | null;
  ratingCount: number;
  enrollmentCount: number;
  lessonCount: number;
  authorName: string | null;
}

export interface CourseListParams {
  q?: string;
  category?: string;
  level?: Level;
  duration?: DurationFilter;
  sort?: CourseSort;
  page?: number;
}

export interface CourseListResult {
  items: CourseSummary[];
  total: number;
  page: number;
  pageCount: number;
  categories: { name: string; count: number }[];
}

export interface CatalogViewerOptions {
  /** Inclure les écoles non publiques (réservé aux enseignants et administrateurs connectés). */
  includePrivate?: boolean;
}

export interface SchoolSummary {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  kind: string | null;
  sector: string | null;
  city: string | null;
  tagline: string | null;
  isPublic: boolean;
  programCount: number;
}

export interface ProgramSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  level: Level | null;
  officialTitle: string | null;
  durationHours: number | null;
  emoji: string | null;
  coverUrl: string | null;
  outcomes: string[];
  tags: string[];
  courseCount: number;
  school: { id: string; slug: string; name: string; shortName: string | null; isPublic: boolean } | null;
}

export interface ProgramCourseItem {
  course: CourseSummary;
  labelOverride: string | null;
  isRequired: boolean;
  note: string | null;
}

export interface ProgramGroup {
  label: string | null;
  items: ProgramCourseItem[];
}

export interface ProgramDetail extends ProgramSummary {
  groups: ProgramGroup[];
  totalHours: number;
}

export interface SchoolDetail extends SchoolSummary {
  description: string | null;
  website: string | null;
  logoUrl: string | null;
  theme: import("@/lib/theme/types").ThemeTokens | null;
  programs: ProgramSummary[];
}

export interface SyllabusLesson {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  kind: "lesson" | "quiz" | "exercise" | "project";
  durationMinutes: number | null;
  isPreview: boolean;
}

export interface SyllabusModule {
  id: string;
  title: string;
  description: string | null;
  lessons: SyllabusLesson[];
}

export interface CourseDetail extends CourseSummary {
  objectives: string[];
  prerequisites: string[];
  publishedAt: Date | null;
  updatedAt: Date;
  modules: SyllabusModule[];
  totalMinutes: number;
  faqs: { id: string; question: string; answer: string }[];
  reviews: { id: string; rating: number; comment: string | null; userName: string; createdAt: Date }[];
  author: { id: string; name: string; headline: string | null; bio: string | null; avatarUrl: string | null } | null;
  programs: ProgramSummary[];
}

export interface SearchResults {
  q: string;
  courses: CourseSummary[];
  programs: ProgramSummary[];
  lessons: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    isPreview: boolean;
    courseSlug: string;
    courseTitle: string;
  }[];
}

export interface HomeData {
  stats: { courses: number; lessons: number; quizzes: number; programs: number; schools: number };
  featuredPrograms: ProgramSummary[];
  featuredCourses: CourseSummary[];
  faqs: { id: string; question: string; answer: string }[];
}

export interface EnrollmentState {
  progressPct: number;
  status: "active" | "completed";
  lastLessonSlug: string | null;
}
