/** Indicateurs et séries de la vue d'ensemble d'administration. */
import { and, count, desc, eq, gte, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";

const DAY = 86400;
const nowSec = () => Math.floor(Date.now() / 1000);

export interface DayPoint {
  day: string;
  value: number;
}

/** Série continue de `days` jours (UTC) à partir d'un comptage groupé par jour. */
function fillDays(rows: { day: string; n: number }[], days: number): DayPoint[] {
  const map = new Map(rows.map((r) => [r.day, Number(r.n)]));
  const out: DayPoint[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, value: map.get(key) ?? 0 });
  }
  return out;
}


export async function getOverview() {
  const since7 = new Date((nowSec() - 7 * DAY) * 1000);
  const since30s = nowSec() - 30 * DAY;
  const since30 = new Date(since30s * 1000);
  const dayOf = (col: unknown) => sql<string>`strftime('%Y-%m-%d', ${col}, 'unixepoch')`;

  const [
    [users],
    [active7],
    [signups30],
    [completed],
    [openQuestions],
    [aiMonth],
    [aiToday],
    [failedEmails],
    [editedImported],
    signupRows,
    activityRows,
    latest,
    editedCourses,
  ] = await Promise.all([
    db.select({ n: count() }).from(s.users),
    db.select({ n: count() }).from(s.users).where(and(gte(s.users.lastSeenAt, since7), isNull(s.users.disabledAt))),
    db.select({ n: count() }).from(s.users).where(gte(s.users.createdAt, since30)),
    db.select({ n: count() }).from(s.enrollments).where(eq(s.enrollments.status, "completed")),
    db.select({ n: count() }).from(s.questions).where(eq(s.questions.status, "open")),
    db.select({ n: count() }).from(s.aiGenerations).where(gte(s.aiGenerations.createdAt, since30)),
    db
      .select({ n: count() })
      .from(s.aiGenerations)
      .where(gte(s.aiGenerations.createdAt, new Date(Math.floor(nowSec() / DAY) * DAY * 1000))),
    db.select({ n: count() }).from(s.emailOutbox).where(and(eq(s.emailOutbox.status, "failed"), gte(s.emailOutbox.createdAt, since30))),
    db.select({ n: count() }).from(s.courses).where(and(eq(s.courses.source, "file"), isNotNull(s.courses.appEditedAt))),
    db
      .select({ day: dayOf(s.users.createdAt), n: count() })
      .from(s.users)
      .where(gte(s.users.createdAt, since30))
      .groupBy(dayOf(s.users.createdAt)),
    db
      .select({ day: dayOf(s.lessonProgress.updatedAt), n: count() })
      .from(s.lessonProgress)
      .where(gte(s.lessonProgress.updatedAt, since30))
      .groupBy(dayOf(s.lessonProgress.updatedAt)),
    db.select().from(s.users).orderBy(desc(s.users.createdAt)).limit(6),
    db
      .select({ id: s.courses.id, title: s.courses.title, slug: s.courses.slug, appEditedAt: s.courses.appEditedAt })
      .from(s.courses)
      .where(and(eq(s.courses.source, "file"), isNotNull(s.courses.appEditedAt)))
      .limit(5),
  ]);

  return {
    totals: {
      users: users.n,
      active7: active7.n,
      signups30: signups30.n,
      completed: completed.n,
      openQuestions: openQuestions.n,
      aiMonth: aiMonth.n,
      aiToday: aiToday.n,
    },
    signups: fillDays(signupRows, 30),
    activity: fillDays(activityRows, 30),
    latestUsers: latest,
    alerts: { failedEmails: failedEmails.n, editedImported: editedImported.n, editedCourses },
  };
}
