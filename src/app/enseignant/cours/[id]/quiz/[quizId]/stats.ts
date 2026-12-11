import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { QuizStats } from "@/components/quiz-editor/types";
import { gradeQuestion } from "@/lib/quiz/grade";

/** Statistiques des tentatives (les 1000 plus récentes) : global et réussite par question. */
export async function computeQuizStats(quiz: s.Quiz): Promise<QuizStats> {
  const attempts = await db.select().from(s.quizAttempts).where(eq(s.quizAttempts.quizId, quiz.id)).orderBy(desc(s.quizAttempts.createdAt)).limit(1000);
  if (attempts.length === 0) return { attempts: 0, students: 0, avgScore: null, passRate: null, avgDurationSec: null, perQuestion: {} };
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  const perQuestion: QuizStats["perQuestion"] = {};
  for (const q of questions) {
    let answered = 0;
    let earned = 0;
    for (const a of attempts) {
      const answers = (a.answers ?? {}) as Record<string, unknown>;
      if (!Object.prototype.hasOwnProperty.call(answers, q.id)) continue;
      const r = gradeQuestion(q, answers[q.id] as never);
      if (!r.answered) continue;
      answered++;
      earned += r.points > 0 ? r.earned / r.points : 0;
    }
    perQuestion[q.id] = { answered, successRate: answered ? (earned / answered) * 100 : null };
  }
  const durations = attempts.flatMap((a) => (typeof a.durationSec === "number" ? [a.durationSec] : []));
  return {
    attempts: attempts.length,
    students: new Set(attempts.map((a) => a.userId)).size,
    avgScore: attempts.reduce((n, a) => n + a.score, 0) / attempts.length,
    passRate: (attempts.filter((a) => a.passed).length / attempts.length) * 100,
    avgDurationSec: durations.length ? durations.reduce((n, d) => n + d, 0) / durations.length : null,
    perQuestion,
  };
}
