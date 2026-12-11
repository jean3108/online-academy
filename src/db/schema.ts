/**
 * Schéma de base de données (SQLite / libSQL — Turso en production).
 *
 * RÈGLES :
 * - Les identifiants sont des chaînes nanoid générées côté application (voir `newId()` dans `@/lib/ids`).
 * - Les dates sont des entiers « timestamp » (secondes) exposés en `Date` par Drizzle.
 * - Les colonnes JSON sont typées via `$type<...>()`.
 * - Toute évolution du schéma doit rester rétro-compatible (ajouts uniquement) et être suivie de `npm run db:push`.
 */
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { Block } from "@/lib/blocks/types";
import type { QuizQuestion, QuizSettings, QuizAnswers } from "@/lib/quiz/types";
import type { ThemeTokens } from "@/lib/theme/types";

const now = sql`(unixepoch())`;
const createdAt = () => integer("created_at", { mode: "timestamp" }).notNull().default(now);
const updatedAt = () => integer("updated_at", { mode: "timestamp" }).notNull().default(now);

export type Role = "student" | "teacher" | "admin";
export type PublishStatus = "draft" | "published" | "archived";
export type Level = "debutant" | "intermediaire" | "avance";

/* ------------------------------------------------------------------ */
/* Utilisateurs & authentification                                     */
/* ------------------------------------------------------------------ */

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    emailVerifiedAt: integer("email_verified_at", { mode: "timestamp" }),
    passwordHash: text("password_hash"),
    name: text("name").notNull(),
    avatarUrl: text("avatar_url"),
    role: text("role").$type<Role>().notNull().default("student"),
    headline: text("headline"),
    bio: text("bio"),
    /** École « principale » de l'utilisateur (détermine le branding par défaut). */
    schoolId: text("school_id"),
    xp: integer("xp").notNull().default(0),
    streakCount: integer("streak_count").notNull().default(0),
    /** Dernier jour d'activité au format YYYY-MM-DD (fuseau Europe/Paris). */
    streakLastDay: text("streak_last_day"),
    preferences: text("preferences", { mode: "json" })
      .$type<{ theme?: "light" | "dark" | "system"; emailNotifications?: boolean; dailyGoalMinutes?: number; leaderboardOptOut?: boolean }>()
      .notNull()
      .default({}),
    disabledAt: integer("disabled_at", { mode: "timestamp" }),
    lastSeenAt: integer("last_seen_at", { mode: "timestamp" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 (hex) du jeton de session stocké dans le cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export type OAuthProvider = "google" | "linkedin" | "facebook" | "apple" | "dev";

export const oauthAccounts = sqliteTable(
  "oauth_accounts",
  {
    provider: text("provider").$type<OAuthProvider>().notNull(),
    providerUserId: text("provider_user_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: text("email"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerUserId] }), index("oauth_user_idx").on(t.userId)],
);

/** Jetons à usage unique : réinitialisation de mot de passe, vérification d'e-mail. */
export const authTokens = sqliteTable("auth_tokens", {
  /** SHA-256 (hex) du jeton envoyé par e-mail. */
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").$type<"password_reset" | "email_verify">().notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: createdAt(),
});

/** Boîte d'envoi : tous les e-mails émis (en dev ils ne sont pas envoyés, seulement journalisés ici). */
export const emailOutbox = sqliteTable("email_outbox", {
  id: text("id").primaryKey(),
  to: text("to").notNull(),
  subject: text("subject").notNull(),
  html: text("html").notNull(),
  status: text("status").$type<"logged" | "sent" | "failed">().notNull().default("logged"),
  error: text("error"),
  createdAt: createdAt(),
});

/**
 * Limitation de débit (fenêtre fixe) compatible serverless : un compteur par clé
 * (ex. « login:ip:203.0.113.4 »), remis à zéro quand `resetAt` est dépassé. Voir src/lib/auth/rate-limit.ts.
 */
export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: integer("reset_at", { mode: "timestamp" }).notNull(),
});

/* ------------------------------------------------------------------ */
/* Écoles (marques / branding)                                         */
/* ------------------------------------------------------------------ */

export const schools = sqliteTable(
  "schools",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name"),
    kind: text("kind"),
    sector: text("sector"),
    city: text("city"),
    website: text("website"),
    logoUrl: text("logo_url"),
    tagline: text("tagline"),
    description: text("description"),
    /** Surcharges de tokens de design (voir src/lib/theme). `null` = thème par défaut du site. */
    theme: text("theme", { mode: "json" }).$type<ThemeTokens | null>(),
    /** Référence vers research/<region>/<slug> quand l'école provient de l'étude de marché. */
    researchRef: text("research_ref"),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(true),
    source: text("source").$type<"file" | "app">().notNull().default("app"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("schools_slug_idx").on(t.slug)],
);

/* ------------------------------------------------------------------ */
/* Catalogue : parcours (cursus) → cours → modules → leçons (blocs)    */
/* ------------------------------------------------------------------ */

export const programs = sqliteTable(
  "programs",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    description: text("description"),
    level: text("level").$type<Level>(),
    /** Intitulé officiel visé (ex. « BUT Informatique — Semestre 1 », « Titre pro DWWM (RNCP 37674) »). */
    officialTitle: text("official_title"),
    durationHours: integer("duration_hours"),
    emoji: text("emoji"),
    coverUrl: text("cover_url"),
    outcomes: text("outcomes", { mode: "json" }).$type<string[]>().notNull().default([]),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    /** `null` = parcours générique du site ; sinon parcours calqué sur le programme d'une école. */
    schoolId: text("school_id").references(() => schools.id, { onDelete: "set null" }),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    source: text("source").$type<"file" | "app">().notNull().default("app"),
    sourceHash: text("source_hash"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("programs_slug_idx").on(t.slug), index("programs_school_idx").on(t.schoolId)],
);

export const programCourses = sqliteTable(
  "program_courses",
  {
    programId: text("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    /** Regroupement affiché (ex. « Semestre 1 », « Bloc 1 — Front-end »). */
    groupLabel: text("group_label"),
    /** Intitulé du cours dans la maquette de l'école (ex. « R1.01 — Initiation au développement »). */
    labelOverride: text("label_override"),
    isRequired: integer("is_required", { mode: "boolean" }).notNull().default(true),
    note: text("note"),
  },
  (t) => [primaryKey({ columns: [t.programId, t.courseId] })],
);

export const courses = sqliteTable(
  "courses",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    description: text("description"),
    level: text("level").$type<Level>().notNull().default("debutant"),
    durationHours: real("duration_hours"),
    category: text("category"),
    emoji: text("emoji"),
    coverUrl: text("cover_url"),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    objectives: text("objectives", { mode: "json" }).$type<string[]>().notNull().default([]),
    prerequisites: text("prerequisites", { mode: "json" }).$type<string[]>().notNull().default([]),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    authorId: text("author_id").references(() => users.id, { onDelete: "set null" }),
    /** 'file' = importé depuis content/, 'app' = créé dans l'interface enseignant. */
    source: text("source").$type<"file" | "app">().notNull().default("app"),
    sourceHash: text("source_hash"),
    /** Renseigné dès qu'un cours importé est modifié dans l'interface (protège de l'écrasement au prochain import). */
    appEditedAt: integer("app_edited_at", { mode: "timestamp" }),
    ratingAvg: real("rating_avg"),
    ratingCount: integer("rating_count").notNull().default(0),
    enrollmentCount: integer("enrollment_count").notNull().default(0),
    publishedAt: integer("published_at", { mode: "timestamp" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("courses_slug_idx").on(t.slug), index("courses_status_idx").on(t.status)],
);

/** Co-enseignants d'un cours (l'auteur a toujours les droits). */
export const courseTeachers = sqliteTable(
  "course_teachers",
  {
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.courseId, t.userId] })],
);

export const modules = sqliteTable(
  "modules",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("modules_course_idx").on(t.courseId)],
);

export type LessonKind = "lesson" | "quiz" | "exercise" | "project";

export const lessons = sqliteTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    moduleId: text("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    /** Unique au sein d'un cours. */
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    kind: text("kind").$type<LessonKind>().notNull().default("lesson"),
    durationMinutes: integer("duration_minutes"),
    position: integer("position").notNull().default(0),
    /** Contenu : liste ordonnée de blocs typés (voir src/lib/blocks/types.ts). */
    blocks: text("blocks", { mode: "json" }).$type<Block[]>().notNull().default([]),
    /** Leçon consultable sans inscription (aperçu gratuit). */
    isPreview: integer("is_preview", { mode: "boolean" }).notNull().default(false),
    status: text("status").$type<"draft" | "published">().notNull().default("published"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("lessons_course_slug_idx").on(t.courseId, t.slug),
    index("lessons_module_idx").on(t.moduleId),
  ],
);

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    /** Leçon de rattachement (un bloc `quiz` de la leçon référence ce quiz). */
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    /** Clé stable pour les quiz importés depuis content/ : `<courseSlug>:<lessonSlug>:<n>`. */
    key: text("key"),
    title: text("title").notNull(),
    description: text("description"),
    kind: text("kind").$type<"practice" | "graded" | "final">().notNull().default("practice"),
    questions: text("questions", { mode: "json" }).$type<QuizQuestion[]>().notNull().default([]),
    settings: text("settings", { mode: "json" }).$type<QuizSettings>().notNull().default({}),
    status: text("status").$type<"draft" | "published">().notNull().default("published"),
    aiGenerated: integer("ai_generated", { mode: "boolean" }).notNull().default(false),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("quizzes_course_idx").on(t.courseId), uniqueIndex("quizzes_key_idx").on(t.key)],
);

export const quizAttempts = sqliteTable(
  "quiz_attempts",
  {
    id: text("id").primaryKey(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    answers: text("answers", { mode: "json" }).$type<QuizAnswers>().notNull().default({}),
    /** Score en pourcentage (0–100). */
    score: real("score").notNull().default(0),
    passed: integer("passed", { mode: "boolean" }).notNull().default(false),
    durationSec: integer("duration_sec"),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [index("attempts_quiz_idx").on(t.quizId), index("attempts_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Inscriptions & progression                                          */
/* ------------------------------------------------------------------ */

export const enrollments = sqliteTable(
  "enrollments",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    /** Contexte optionnel : parcours / école via lesquels l'étudiant suit ce cours. */
    programId: text("program_id").references(() => programs.id, { onDelete: "set null" }),
    schoolId: text("school_id").references(() => schools.id, { onDelete: "set null" }),
    status: text("status").$type<"active" | "completed">().notNull().default("active"),
    progressPct: integer("progress_pct").notNull().default(0),
    lastLessonId: text("last_lesson_id"),
    lastAccessAt: integer("last_access_at", { mode: "timestamp" }),
    enrolledAt: integer("enrolled_at", { mode: "timestamp" }).notNull().default(now),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (t) => [uniqueIndex("enroll_user_course_idx").on(t.userId, t.courseId), index("enroll_course_idx").on(t.courseId)],
);

export const programEnrollments = sqliteTable(
  "program_enrollments",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    programId: text("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    enrolledAt: integer("enrolled_at", { mode: "timestamp" }).notNull().default(now),
    completedAt: integer("completed_at", { mode: "timestamp" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.programId] })],
);

export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    status: text("status").$type<"started" | "completed">().notNull().default("started"),
    timeSpentSec: integer("time_spent_sec").notNull().default(0),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] }), index("progress_user_course_idx").on(t.userId, t.courseId)],
);

/* ------------------------------------------------------------------ */
/* FAQ & questions/réponses                                            */
/* ------------------------------------------------------------------ */

export const faqs = sqliteTable(
  "faqs",
  {
    id: text("id").primaryKey(),
    /** `null` = FAQ générale du site. */
    courseId: text("course_id").references(() => courses.id, { onDelete: "cascade" }),
    /** Optionnel : FAQ rattachée à une leçon précise. */
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    question: text("question").notNull(),
    /** Markdown. */
    answer: text("answer").notNull(),
    position: integer("position").notNull().default(0),
    /** Renseigné quand la FAQ provient d'une question d'étudiant « promue ». */
    sourceQuestionId: text("source_question_id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("faqs_course_idx").on(t.courseId)],
);

export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    /** Markdown. */
    body: text("body").notNull(),
    /** 'public' : visible de tous les inscrits ; 'private' : visible de l'auteur et des enseignants uniquement. */
    visibility: text("visibility").$type<"public" | "private">().notNull().default("public"),
    status: text("status").$type<"open" | "answered" | "closed">().notNull().default("open"),
    isPinned: integer("is_pinned", { mode: "boolean" }).notNull().default(false),
    upvoteCount: integer("upvote_count").notNull().default(0),
    answerCount: integer("answer_count").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("questions_course_idx").on(t.courseId), index("questions_lesson_idx").on(t.lessonId), index("questions_author_idx").on(t.authorId)],
);

export const answers = sqliteTable(
  "answers",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Markdown. */
    body: text("body").notNull(),
    isInstructor: integer("is_instructor", { mode: "boolean" }).notNull().default(false),
    isAccepted: integer("is_accepted", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("answers_question_idx").on(t.questionId)],
);

export const questionVotes = sqliteTable(
  "question_votes",
  {
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.userId] })],
);

/* ------------------------------------------------------------------ */
/* Notes, favoris, avis, certificats                                   */
/* ------------------------------------------------------------------ */

export const notes = sqliteTable(
  "notes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("notes_user_idx").on(t.userId), index("notes_lesson_idx").on(t.lessonId)],
);

export const bookmarks = sqliteTable(
  "bookmarks",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("reviews_course_user_idx").on(t.courseId, t.userId)],
);

export const certificates = sqliteTable(
  "certificates",
  {
    /** Code public de vérification (sert d'URL : /certificats/<id>). */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: text("course_id").references(() => courses.id, { onDelete: "set null" }),
    programId: text("program_id").references(() => programs.id, { onDelete: "set null" }),
    schoolId: text("school_id").references(() => schools.id, { onDelete: "set null" }),
    /** Instantané des données affichées (nom, intitulé, heures, score…) pour rester valide si le cours change. */
    data: text("data", { mode: "json" })
      .$type<{ studentName: string; title: string; hours?: number | null; score?: number | null; schoolName?: string | null }>()
      .notNull(),
    issuedAt: integer("issued_at", { mode: "timestamp" }).notNull().default(now),
  },
  (t) => [index("certs_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Classes (cohortes), annonces, devoirs                               */
/* ------------------------------------------------------------------ */

export const cohorts = sqliteTable(
  "cohorts",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    schoolId: text("school_id").references(() => schools.id, { onDelete: "set null" }),
    programId: text("program_id").references(() => programs.id, { onDelete: "set null" }),
    teacherId: text("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Code d'invitation (URL : /rejoindre/<joinCode>). */
    joinCode: text("join_code").notNull(),
    startsAt: integer("starts_at", { mode: "timestamp" }),
    endsAt: integer("ends_at", { mode: "timestamp" }),
    archivedAt: integer("archived_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("cohorts_code_idx").on(t.joinCode), index("cohorts_teacher_idx").on(t.teacherId)],
);

export const cohortMembers = sqliteTable(
  "cohort_members",
  {
    cohortId: text("cohort_id")
      .notNull()
      .references(() => cohorts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: integer("joined_at", { mode: "timestamp" }).notNull().default(now),
  },
  (t) => [primaryKey({ columns: [t.cohortId, t.userId] })],
);

export const cohortCourses = sqliteTable(
  "cohort_courses",
  {
    cohortId: text("cohort_id")
      .notNull()
      .references(() => cohorts.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    dueAt: integer("due_at", { mode: "timestamp" }),
    position: integer("position").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.cohortId, t.courseId] })],
);

export const announcements = sqliteTable(
  "announcements",
  {
    id: text("id").primaryKey(),
    /** Portée : un cours, une classe, ou tout le site si les deux sont `null`. */
    courseId: text("course_id").references(() => courses.id, { onDelete: "cascade" }),
    cohortId: text("cohort_id").references(() => cohorts.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("announcements_course_idx").on(t.courseId), index("announcements_cohort_idx").on(t.cohortId)],
);

export const assignments = sqliteTable(
  "assignments",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
    cohortId: text("cohort_id").references(() => cohorts.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    /** Markdown. */
    instructions: text("instructions").notNull(),
    maxScore: integer("max_score").notNull().default(20),
    dueAt: integer("due_at", { mode: "timestamp" }),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("assignments_course_idx").on(t.courseId)],
);

export const submissions = sqliteTable(
  "submissions",
  {
    id: text("id").primaryKey(),
    assignmentId: text("assignment_id")
      .notNull()
      .references(() => assignments.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Markdown (texte, code, liens vers un dépôt…). */
    content: text("content").notNull(),
    grade: real("grade"),
    feedback: text("feedback"),
    gradedBy: text("graded_by").references(() => users.id, { onDelete: "set null" }),
    gradedAt: integer("graded_at", { mode: "timestamp" }),
    submittedAt: integer("submitted_at", { mode: "timestamp" }).notNull().default(now),
  },
  (t) => [uniqueIndex("submissions_assignment_user_idx").on(t.assignmentId, t.userId)],
);

/* ------------------------------------------------------------------ */
/* Engagement : notifications, XP, badges, répétition espacée          */
/* ------------------------------------------------------------------ */

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    url: text("url"),
    readAt: integer("read_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId)],
);

export const xpEvents = sqliteTable(
  "xp_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** ex. 'lesson_completed', 'quiz_passed', 'exercise_solved', 'answer_accepted', 'streak_bonus'. */
    type: text("type").notNull(),
    amount: integer("amount").notNull(),
    refId: text("ref_id"),
    createdAt: createdAt(),
  },
  (t) => [index("xp_user_idx").on(t.userId), index("xp_created_idx").on(t.createdAt)],
);

export const userBadges = sqliteTable(
  "user_badges",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Clé d'un badge défini dans src/lib/gamification/badges.ts. */
    badgeKey: text("badge_key").notNull(),
    awardedAt: integer("awarded_at", { mode: "timestamp" }).notNull().default(now),
  },
  (t) => [primaryKey({ columns: [t.userId, t.badgeKey] })],
);

/** État de répétition espacée (type SM-2) d'une carte mémoire pour un utilisateur. */
export const flashcardReviews = sqliteTable(
  "flashcard_reviews",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** `<lessonId>:<blockId>:<index>` */
    cardKey: text("card_key").notNull(),
    courseId: text("course_id").notNull(),
    ease: real("ease").notNull().default(2.5),
    intervalDays: real("interval_days").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    dueAt: integer("due_at", { mode: "timestamp" }).notNull().default(now),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.cardKey] }), index("flash_due_idx").on(t.userId, t.dueAt)],
);

/** Résolution des exercices de code / mini-jeux intégrés aux leçons. */
export const exerciseResults = sqliteTable(
  "exercise_results",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    blockId: text("block_id").notNull(),
    solved: integer("solved", { mode: "boolean" }).notNull().default(false),
    attempts: integer("attempts").notNull().default(0),
    lastCode: text("last_code"),
    solvedAt: integer("solved_at", { mode: "timestamp" }),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId, t.blockId] })],
);

/* ------------------------------------------------------------------ */
/* IA, réglages, journal d'audit                                       */
/* ------------------------------------------------------------------ */

export const aiGenerations = sqliteTable(
  "ai_generations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    courseId: text("course_id"),
    lessonId: text("lesson_id"),
    /** 'quiz' (assistant enseignant), 'practice' (quiz à la volée étudiant), 'tutor' (tuteur IA), 'faq', 'lesson'. */
    kind: text("kind").notNull(),
    provider: text("provider"),
    model: text("model"),
    /** Historique de l'itération (consignes de l'enseignant, propositions de l'IA). */
    messages: text("messages", { mode: "json" }).$type<unknown[]>().notNull().default([]),
    result: text("result", { mode: "json" }).$type<unknown>(),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("ai_user_idx").on(t.userId)],
);

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }).$type<unknown>(),
  updatedAt: updatedAt(),
});

export const auditLog = sqliteTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id"),
    action: text("action").notNull(),
    entity: text("entity"),
    entityId: text("entity_id"),
    meta: text("meta", { mode: "json" }).$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Types inférés                                                       */
/* ------------------------------------------------------------------ */

export type User = typeof users.$inferSelect;
export type School = typeof schools.$inferSelect;
export type Program = typeof programs.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Module = typeof modules.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Answer = typeof answers.$inferSelect;
export type Cohort = typeof cohorts.$inferSelect;
export type Certificate = typeof certificates.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
