/**
 * Planification des révisions de cartes mémoire, inspirée de SM-2 (SuperMemo 2).
 * Fonction pure, testée dans tests/unit/learning.test.ts.
 */
export type Rating = "again" | "hard" | "good" | "easy";

export interface CardState {
  ease: number;
  intervalDays: number;
  reps: number;
}

export const INITIAL_CARD_STATE: CardState = { ease: 2.5, intervalDays: 0, reps: 0 };
const MIN_EASE = 1.3;
const MAX_INTERVAL_DAYS = 365;

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * - again : on repart de zéro (revue dans 10 minutes ≈ 0,007 j), la facilité baisse ;
 * - hard  : intervalle × 1,2, la facilité baisse un peu ;
 * - good  : 1 j, puis 3 j, puis intervalle × facilité ;
 * - easy  : comme good avec un bonus, la facilité augmente.
 */
export function nextCardState(state: CardState, rating: Rating): CardState {
  const { ease, intervalDays, reps } = state;
  switch (rating) {
    case "again":
      return { ease: Math.max(MIN_EASE, round1(ease - 0.2)), intervalDays: 10 / (24 * 60), reps: 0 };
    case "hard": {
      const base = intervalDays < 1 ? 1 : intervalDays * 1.2;
      return { ease: Math.max(MIN_EASE, round1(ease - 0.15)), intervalDays: Math.min(MAX_INTERVAL_DAYS, round1(base)), reps: reps + 1 };
    }
    case "good": {
      const next = reps === 0 || intervalDays < 1 ? 1 : reps === 1 ? 3 : intervalDays * ease;
      return { ease, intervalDays: Math.min(MAX_INTERVAL_DAYS, Math.round(next)), reps: reps + 1 };
    }
    case "easy": {
      const next = reps === 0 || intervalDays < 1 ? 3 : reps === 1 ? 6 : intervalDays * ease * 1.3;
      return { ease: round1(ease + 0.15), intervalDays: Math.min(MAX_INTERVAL_DAYS, Math.round(next)), reps: reps + 1 };
    }
  }
}

export function dueDate(from: Date, intervalDays: number): Date {
  return new Date(from.getTime() + intervalDays * 86_400_000);
}
