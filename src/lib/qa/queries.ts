/**
 * Requêtes Questions / Réponses. TOUTE lecture de question passe par ces fonctions, qui appliquent la règle
 * de visibilité : une question privée n'est visible que par son auteur et les gestionnaires du cours.
 */
import { and, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse } from "@/lib/auth";

export type QuestionSort = "recentes" | "votees" | "sans-reponse";
export const QUESTION_SORTS: { value: QuestionSort; label: string }[] = [
  { value: "recentes", label: "Plus récentes" },
  { value: "votees", label: "Plus votées" },
  { value: "sans-reponse", label: "Sans réponse" },
];

export function parseSort(value: string | undefined): QuestionSort {
  return value === "votees" || value === "sans-reponse" ? value : "recentes";
}

/** Règle de visibilité d'une question déjà chargée. */
export function canViewQuestion(q: Pick<s.Question, "visibility" | "authorId">, userId: string | null, manager: boolean): boolean {
  return q.visibility === "public" || manager || (userId !== null && q.authorId === userId);
}

/** Condition SQL équivalente (pour les listes) : publique, ou écrite par l'utilisateur, ou tout si gestionnaire. */
function visibilityClause(userId: string, manager: boolean): SQL | undefined {
  return manager ? undefined : or(eq(s.questions.visibility, "public"), eq(s.questions.authorId, userId));
}

export interface QuestionRow {
  id: string;
  courseId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  lessonSlug: string | null;
  courseTitle?: string;
  courseSlug?: string;
  title: string;
  body: string;
  visibility: "public" | "private";
  status: "open" | "answered" | "closed";
  isPinned: boolean;
  upvoteCount: number;
  answerCount: number;
  createdAt: Date;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  voted: boolean;
}

const columns = {
  id: s.questions.id,
  courseId: s.questions.courseId,
  lessonId: s.questions.lessonId,
  lessonTitle: s.lessons.title,
  lessonSlug: s.lessons.slug,
  courseTitle: s.courses.title,
  courseSlug: s.courses.slug,
  title: s.questions.title,
  body: s.questions.body,
  visibility: s.questions.visibility,
  status: s.questions.status,
  isPinned: s.questions.isPinned,
  upvoteCount: s.questions.upvoteCount,
  answerCount: s.questions.answerCount,
  createdAt: s.questions.createdAt,
  authorId: s.questions.authorId,
  authorName: s.users.name,
  authorAvatar: s.users.avatarUrl,
};

async function withVotes<T extends { id: string }>(rows: T[], userId: string): Promise<(T & { voted: boolean })[]> {
  if (rows.length === 0) return [];
  const votes = await db.select({ id: s.questionVotes.questionId }).from(s.questionVotes).where(and(eq(s.questionVotes.userId, userId), inArray(s.questionVotes.questionId, rows.map((r) => r.id))));
  const set = new Set(votes.map((v) => v.id));
  return rows.map((r) => ({ ...r, voted: set.has(r.id) }));
}

function escapeLike(v: string): string {
  return v.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function listQuestions(opts: { userId: string; courseId: string; lessonId?: string | null; sort?: QuestionSort; q?: string; manager: boolean; limit?: number }): Promise<QuestionRow[]> {
  const conds: (SQL | undefined)[] = [eq(s.questions.courseId, opts.courseId), visibilityClause(opts.userId, opts.manager)];
  if (opts.lessonId) conds.push(eq(s.questions.lessonId, opts.lessonId));
  const term = opts.q?.trim().slice(0, 100);
  if (term) {
    const pattern = `%${escapeLike(term)}%`;
    conds.push(or(sql`${s.questions.title} like ${pattern} escape '\\'`, sql`${s.questions.body} like ${pattern} escape '\\'`));
  }
  if (opts.sort === "sans-reponse") conds.push(eq(s.questions.answerCount, 0));
  const order = opts.sort === "votees" ? [desc(s.questions.isPinned), desc(s.questions.upvoteCount), desc(s.questions.createdAt)] : [desc(s.questions.isPinned), desc(s.questions.createdAt)];
  const rows = await db
    .select(columns)
    .from(s.questions)
    .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
    .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(and(...conds.filter((c): c is SQL => Boolean(c))))
    .orderBy(...order)
    .limit(opts.limit ?? 50);
  return withVotes(rows, opts.userId);
}

/** Toutes les questions posées par l'utilisateur (publiques et privées). */
export async function listMyQuestions(userId: string): Promise<QuestionRow[]> {
  const rows = await db
    .select(columns)
    .from(s.questions)
    .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
    .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(eq(s.questions.authorId, userId))
    .orderBy(desc(s.questions.createdAt));
  return withVotes(rows, userId);
}

export interface AnswerRow {
  id: string;
  body: string;
  isInstructor: boolean;
  isAccepted: boolean;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
}

export interface QuestionThread {
  question: QuestionRow;
  answers: AnswerRow[];
  manager: boolean;
}

/** Charge une question et ses réponses, ou `null` si elle n'existe pas OU si l'utilisateur n'a pas le droit de la voir. */
export async function getQuestionThread(userId: string, user: s.User, questionId: string): Promise<QuestionThread | null> {
  const [row] = await db
    .select(columns)
    .from(s.questions)
    .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
    .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(eq(s.questions.id, questionId))
    .limit(1);
  if (!row) return null;
  const manager = await canManageCourse(user, row.courseId);
  if (!canViewQuestion(row, userId, manager)) return null;
  const [withVote] = await withVotes([row], userId);
  const answers = await db
    .select({
      id: s.answers.id,
      body: s.answers.body,
      isInstructor: s.answers.isInstructor,
      isAccepted: s.answers.isAccepted,
      createdAt: s.answers.createdAt,
      updatedAt: s.answers.updatedAt,
      authorId: s.answers.authorId,
      authorName: s.users.name,
      authorAvatar: s.users.avatarUrl,
    })
    .from(s.answers)
    .innerJoin(s.users, eq(s.users.id, s.answers.authorId))
    .where(eq(s.answers.questionId, questionId))
    .orderBy(desc(s.answers.isAccepted), s.answers.createdAt);
  return { question: withVote, answers, manager };
}

/** Dernières réponses reçues par l'utilisateur sur SES questions (hors ses propres réponses). */
export async function latestRepliesToMe(userId: string, limit = 5) {
  return db
    .select({
      answerId: s.answers.id,
      questionId: s.questions.id,
      questionTitle: s.questions.title,
      authorName: s.users.name,
      isInstructor: s.answers.isInstructor,
      createdAt: s.answers.createdAt,
      courseSlug: s.courses.slug,
      lessonSlug: s.lessons.slug,
    })
    .from(s.answers)
    .innerJoin(s.questions, eq(s.questions.id, s.answers.questionId))
    .innerJoin(s.users, eq(s.users.id, s.answers.authorId))
    .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(and(eq(s.questions.authorId, userId), sql`${s.answers.authorId} <> ${userId}`))
    .orderBy(desc(s.answers.createdAt))
    .limit(limit);
}

