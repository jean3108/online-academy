/**
 * Gamification : XP idempotent, série quotidienne (Europe/Paris), niveaux, badges.
 * Module serveur (accès base) — appelé par les actions serveur, jamais directement par le navigateur.
 */
import { and, count, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { notify } from "@/lib/notifications";
import { BADGES, BADGE_BY_KEY, type BadgeStats } from "./badges";
import { dayKey, levelForXp, previousDayKey } from "./levels";

export { BADGES, BADGE_BY_KEY } from "./badges";
export { levelForXp, xpForLevel, dayKey, startOfWeek, publicName } from "./levels";

/** Barème d'XP centralisé. */
export const XP = {
  lesson: 10,
  quizPassed: 20,
  quizPerfect: 10,
  exercise: 15,
  game: 10,
  flashcard: 2,
  courseCompleted: 100,
  answerAccepted: 15,
} as const;

export interface AwardResult {
  awarded: boolean;
  amount: number;
  totalXp: number;
  levelUp: number | null;
  newBadges: string[];
}

/** Met à jour la série quotidienne : +1 si hier était actif, 1 sinon, inchangée si déjà comptée aujourd'hui. */
export async function touchStreak(userId: string, now: Date = new Date()): Promise<number> {
  const today = dayKey(now);
  const [u] = await db.select({ streakCount: s.users.streakCount, streakLastDay: s.users.streakLastDay }).from(s.users).where(eq(s.users.id, userId)).limit(1);
  if (!u) return 0;
  if (u.streakLastDay === today) return u.streakCount;
  const next = u.streakLastDay === previousDayKey(today) ? u.streakCount + 1 : 1;
  await db.update(s.users).set({ streakCount: next, streakLastDay: today }).where(eq(s.users.id, userId));
  return next;
}

/**
 * Attribue de l'XP. Idempotent par (utilisateur, type, refId) : rejouer le même événement ne rapporte rien.
 * L'identifiant déterministe de la ligne garantit l'idempotence même en cas d'appels concurrents.
 */
export async function awardXp(userId: string, type: string, amount: number, refId?: string | null): Promise<AwardResult> {
  await touchStreak(userId);
  const value = Math.max(0, Math.round(amount));
  const [before] = await db.select({ xp: s.users.xp }).from(s.users).where(eq(s.users.id, userId)).limit(1);
  if (!before) return { awarded: false, amount: 0, totalXp: 0, levelUp: null, newBadges: [] };
  let awarded = false;
  if (value > 0) {
    const id = refId ? `${userId}:${type}:${refId}`.slice(0, 200) : `${userId}:${type}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const inserted = await db.insert(s.xpEvents).values({ id, userId, type, amount: value, refId: refId ?? null }).onConflictDoNothing().returning({ id: s.xpEvents.id });
    awarded = inserted.length > 0;
    if (awarded) await db.update(s.users).set({ xp: sql`${s.users.xp} + ${value}` }).where(eq(s.users.id, userId));
  }
  const [after] = await db.select({ xp: s.users.xp }).from(s.users).where(eq(s.users.id, userId)).limit(1);
  const totalXp = after?.xp ?? before.xp;
  const lvBefore = levelForXp(before.xp).level;
  const lvAfter = levelForXp(totalXp).level;
  const levelUp = lvAfter > lvBefore ? lvAfter : null;
  if (levelUp) await notify(userId, { type: "level", title: `Niveau ${levelUp} atteint`, body: "Bravo, continuez sur votre lancée !", url: "/profil" });
  const newBadges = await checkBadges(userId);
  return { awarded, amount: awarded ? value : 0, totalXp, levelUp, newBadges };
}

export async function loadBadgeStats(userId: string): Promise<BadgeStats> {
  const one = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
  const [user, lessonsCompleted, quizzesPassed, perfectQuizzes, exercisesSolved, coursesCompleted, questionsAsked, answersAccepted, notesCount, flashcardsReviewed, reviewsCount] = await Promise.all([
    db.select({ xp: s.users.xp, streak: s.users.streakCount }).from(s.users).where(eq(s.users.id, userId)).limit(1),
    one(db.select({ n: count() }).from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.status, "completed")))),
    one(db.select({ n: sql<number>`count(distinct ${s.quizAttempts.quizId})` }).from(s.quizAttempts).where(and(eq(s.quizAttempts.userId, userId), eq(s.quizAttempts.passed, true)))),
    one(db.select({ n: count() }).from(s.quizAttempts).where(and(eq(s.quizAttempts.userId, userId), gte(s.quizAttempts.score, 100)))),
    one(db.select({ n: count() }).from(s.exerciseResults).where(and(eq(s.exerciseResults.userId, userId), eq(s.exerciseResults.solved, true)))),
    one(db.select({ n: count() }).from(s.enrollments).where(and(eq(s.enrollments.userId, userId), eq(s.enrollments.status, "completed")))),
    one(db.select({ n: count() }).from(s.questions).where(eq(s.questions.authorId, userId))),
    one(db.select({ n: count() }).from(s.answers).where(and(eq(s.answers.authorId, userId), eq(s.answers.isAccepted, true)))),
    one(db.select({ n: count() }).from(s.notes).where(eq(s.notes.userId, userId))),
    one(db.select({ n: count() }).from(s.flashcardReviews).where(eq(s.flashcardReviews.userId, userId))),
    one(db.select({ n: count() }).from(s.reviews).where(eq(s.reviews.userId, userId))),
  ]);
  return {
    lessonsCompleted,
    streak: user[0]?.streak ?? 0,
    quizzesPassed,
    perfectQuizzes,
    exercisesSolved,
    coursesCompleted,
    questionsAsked,
    answersAccepted,
    notesCount,
    flashcardsReviewed,
    reviewsCount,
    xp: user[0]?.xp ?? 0,
  };
}

/** Évalue le catalogue et attribue (avec notification) les badges nouvellement mérités. Renvoie leurs clés. */
export async function checkBadges(userId: string): Promise<string[]> {
  const [stats, owned] = await Promise.all([loadBadgeStats(userId), db.select({ key: s.userBadges.badgeKey }).from(s.userBadges).where(eq(s.userBadges.userId, userId))]);
  const have = new Set(owned.map((b) => b.key));
  const granted: string[] = [];
  for (const badge of BADGES) {
    if (have.has(badge.key) || !badge.test(stats)) continue;
    const inserted = await db.insert(s.userBadges).values({ userId, badgeKey: badge.key }).onConflictDoNothing().returning({ k: s.userBadges.badgeKey });
    if (inserted.length === 0) continue;
    granted.push(badge.key);
    await notify(userId, { type: "badge", title: `Nouveau badge : ${badge.title}`, body: badge.description, url: "/profil" });
  }
  return granted;
}

export function badgeTitle(key: string): string {
  return BADGE_BY_KEY[key]?.title ?? key;
}
