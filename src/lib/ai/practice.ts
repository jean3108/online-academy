/** Quiz à la volée de l'étudiant (`/entrainement`) : constitution du quiz, points faibles, historique. Serveur uniquement. */
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { newId } from "@/lib/ids";
import { gradeQuestion } from "@/lib/quiz/grade";
import type { QuizQuestion } from "@/lib/quiz/types";
import { loadSourceLessons } from "./context";
import { getProviderInfo } from "./providers";
import { generateQuestions } from "./quiz-gen";
import { AiError, type DifficultyMix, type ProviderInfo, type QuestionGenParams, type SourceLesson } from "./types";
import { assertQuota, logGeneration } from "./usage";

export type PracticeDifficulty = "facile" | "moyen" | "difficile" | "mixte";

export const PRACTICE_KEY_PREFIX = "practice:";

const MIX: Record<PracticeDifficulty, DifficultyMix> = {
  facile: { facile: 1, moyen: 0, difficile: 0 },
  moyen: { facile: 0, moyen: 1, difficile: 0 },
  difficile: { facile: 0, moyen: 0, difficile: 1 },
  mixte: { facile: 2, moyen: 2, difficile: 1 },
};

export interface WeakPoint {
  courseId: string;
  lessonId: string | null;
  prompt: string;
}

/** Questions ratées lors des tentatives récentes de l'étudiant (regroupées par cours). */
export async function loadWeakPoints(userId: string, limitAttempts = 60): Promise<WeakPoint[]> {
  const rows = await db
    .select({ answers: s.quizAttempts.answers, questions: s.quizzes.questions, courseId: s.quizzes.courseId, lessonId: s.quizzes.lessonId, key: s.quizzes.key })
    .from(s.quizAttempts)
    .innerJoin(s.quizzes, eq(s.quizzes.id, s.quizAttempts.quizId))
    .where(eq(s.quizAttempts.userId, userId))
    .orderBy(desc(s.quizAttempts.createdAt))
    .limit(limitAttempts);
  const seen = new Set<string>();
  const out: WeakPoint[] = [];
  for (const r of rows) {
    const answers = (r.answers ?? {}) as Record<string, unknown>;
    for (const q of Array.isArray(r.questions) ? (r.questions as QuizQuestion[]) : []) {
      const given = Object.prototype.hasOwnProperty.call(answers, q.id) ? answers[q.id] : undefined;
      if (gradeQuestion(q, given as never).correct) continue;
      const k = `${r.courseId}:${q.prompt}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ courseId: r.courseId, lessonId: r.lessonId, prompt: q.prompt });
    }
  }
  return out;
}

/** Cours suivis par l'étudiant. */
export async function loadEnrolledCourses(userId: string) {
  return db
    .select({ id: s.courses.id, title: s.courses.title, emoji: s.courses.emoji })
    .from(s.enrollments)
    .innerJoin(s.courses, eq(s.courses.id, s.enrollments.courseId))
    .where(eq(s.enrollments.userId, userId))
    .orderBy(desc(s.enrollments.lastAccessAt));
}

export interface PracticeBuild {
  quizId: string;
  generationId: string;
  courseId: string;
  provider: ProviderInfo;
  notes: string[];
}

export async function buildPracticeQuiz(opts: {
  user: Pick<s.User, "id" | "role">;
  target: string | "weak";
  count: number;
  difficulty: PracticeDifficulty;
}): Promise<PracticeBuild> {
  const { user } = opts;
  let courseId = opts.target;
  let weak: WeakPoint[] = [];
  if (opts.target === "weak") {
    const all = await loadWeakPoints(user.id);
    if (all.length === 0) throw new AiError("Vous n'avez pas encore de point faible : passez d'abord quelques quiz, puis revenez ici.", "empty");
    const tally = new Map<string, number>();
    for (const w of all) tally.set(w.courseId, (tally.get(w.courseId) ?? 0) + 1);
    courseId = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]![0];
    weak = all.filter((w) => w.courseId === courseId);
  }
  // Accès : l'étudiant doit suivre le cours.
  const [enrolled] = await db
    .select({ id: s.enrollments.id })
    .from(s.enrollments)
    .where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, courseId)))
    .limit(1);
  if (!enrolled) throw new AiError("Vous ne suivez pas ce cours.", "forbidden");

  let lessons: SourceLesson[];
  const weakLessonIds = Array.from(new Set(weak.flatMap((w) => (w.lessonId ? [w.lessonId] : []))));
  lessons = weakLessonIds.length ? await loadSourceLessons(courseId, { kind: "lessons", lessonIds: weakLessonIds }, { publishedOnly: true }) : [];
  if (lessons.length === 0) lessons = await loadSourceLessons(courseId, { kind: "course" }, { publishedOnly: true });
  if (lessons.length === 0) throw new AiError("Ce cours ne contient pas encore de leçon publiée.", "empty");

  // Banque : questions des quiz d'ENTRAÎNEMENT publiés (jamais celles d'un quiz noté ou d'un examen).
  const bankRows = await db
    .select({ questions: s.quizzes.questions })
    .from(s.quizzes)
    .where(and(eq(s.quizzes.courseId, courseId), eq(s.quizzes.kind, "practice"), eq(s.quizzes.status, "published"), sql`(${s.quizzes.key} is null or ${s.quizzes.key} not like 'practice:%')`));
  const bank = bankRows.flatMap((r) => (Array.isArray(r.questions) ? r.questions : [])).slice(0, 300);

  const params: QuestionGenParams = {
    count: opts.count,
    types: ["single", "multiple", "truefalse", "short", "ordering", "matching"],
    mix: MIX[opts.difficulty],
    level: "comprehension",
    instruction: weak.length ? `Insiste sur les notions que l'étudiant a ratées : ${weak.slice(0, 8).map((w) => w.prompt.replace(/\s+/g, " ").slice(0, 120)).join(" | ")}` : undefined,
  };

  let provider = getProviderInfo();
  const notes: string[] = [];
  const offline: ProviderInfo = { id: "offline", label: "Mode démonstration (sans IA)", model: null, real: false };
  const seed = `${user.id}:${Date.now()}:${Math.random()}`;
  let result;
  try {
    await assertQuota(user, provider);
    result = await generateQuestions({ lessons, params, avoid: [], seed, bank, provider });
  } catch (e) {
    if (!(e instanceof AiError) || !provider.real || e.code === "forbidden") throw e;
    // IA indisponible ou quota épuisé : on bascule sur le générateur hors-ligne.
    notes.push(e.code === "quota" ? "Votre quota d'IA du jour est épuisé : questions tirées de la banque du cours." : "L'IA est momentanément indisponible : questions tirées de la banque du cours.");
    provider = offline;
    result = await generateQuestions({ lessons, params, avoid: [], seed, bank, provider });
  }
  notes.push(...result.notes);

  const quizId = newId();
  await db.insert(s.quizzes).values({
    id: quizId,
    courseId,
    lessonId: null,
    key: `${PRACTICE_KEY_PREFIX}${user.id}:${quizId}`,
    title: opts.target === "weak" ? "Entraînement — mes points faibles" : "Entraînement à la volée",
    description: null,
    kind: "practice",
    questions: result.questions,
    settings: { feedback: "immediate", shuffleChoices: true },
    status: "published",
    aiGenerated: result.provider.real,
    createdBy: user.id,
  });
  const generationId = await logGeneration({
    userId: user.id,
    courseId,
    kind: "practice",
    provider: result.provider,
    messages: [{ role: "user", content: params.instruction ?? `${opts.count} questions (${opts.difficulty})` }],
    result: { quizId, courseId, target: opts.target, difficulty: opts.difficulty, count: result.questions.length },
    usage: result.usage,
  });
  return { quizId, generationId, courseId, provider: result.provider, notes };
}

export interface PracticeHistoryItem {
  id: string;
  quizId: string;
  courseTitle: string | null;
  createdAt: Date;
  questionCount: number;
  difficulty: string;
  target: string;
  score: number | null;
  passed: boolean | null;
  provider: string | null;
}

/** Historique des entraînements ; met aussi à jour `ai_generations.result` avec le meilleur score observé. */
export async function loadPracticeHistory(userId: string, limit = 8): Promise<PracticeHistoryItem[]> {
  const gens = await db
    .select()
    .from(s.aiGenerations)
    .where(and(eq(s.aiGenerations.userId, userId), eq(s.aiGenerations.kind, "practice")))
    .orderBy(desc(s.aiGenerations.createdAt))
    .limit(limit);
  const parsed = gens.flatMap((g) => {
    const r = g.result as { quizId?: string; target?: string; difficulty?: string; count?: number; score?: number } | null;
    return r?.quizId ? [{ g, r: r as Required<Pick<typeof r, "quizId">> & typeof r }] : [];
  });
  if (parsed.length === 0) return [];
  const quizIds = parsed.map((p) => p.r.quizId);
  const [attempts, courses] = await Promise.all([
    db
      .select({ quizId: s.quizAttempts.quizId, score: s.quizAttempts.score, passed: s.quizAttempts.passed })
      .from(s.quizAttempts)
      .where(and(eq(s.quizAttempts.userId, userId), inArray(s.quizAttempts.quizId, quizIds)))
      .orderBy(desc(s.quizAttempts.createdAt)),
    db.select({ id: s.courses.id, title: s.courses.title }).from(s.courses).where(inArray(s.courses.id, parsed.map((p) => p.g.courseId ?? ""))),
  ]);
  const latest = new Map<string, { score: number; passed: boolean }>();
  for (const a of attempts) if (!latest.has(a.quizId)) latest.set(a.quizId, { score: a.score, passed: a.passed });
  const titles = new Map(courses.map((c) => [c.id, c.title]));
  const items: PracticeHistoryItem[] = [];
  for (const { g, r } of parsed) {
    const att = latest.get(r.quizId);
    if (att && r.score !== att.score) {
      await db.update(s.aiGenerations).set({ result: { ...r, score: att.score, passed: att.passed }, updatedAt: new Date() }).where(eq(s.aiGenerations.id, g.id));
    }
    items.push({
      id: g.id,
      quizId: r.quizId,
      courseTitle: g.courseId ? (titles.get(g.courseId) ?? null) : null,
      createdAt: g.createdAt,
      questionCount: r.count ?? 0,
      difficulty: r.difficulty ?? "mixte",
      target: r.target ?? "",
      score: att?.score ?? null,
      passed: att?.passed ?? null,
      provider: g.provider,
    });
  }
  return items;
}
