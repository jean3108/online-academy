import type { Metadata } from "next";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { Star } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { gradeQuestion } from "@/lib/quiz/grade";
import { getManagedCourse } from "@/lib/teaching/access";
import { formatDate, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Statistiques du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function StatsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);

  const [enrolled, lessons, completions, quizzes, reviews] = await Promise.all([
    db.select({ n: sql<number>`count(*)`, avg: sql<number>`coalesce(avg(${s.enrollments.progressPct}), 0)`, done: sql<number>`sum(case when ${s.enrollments.status} = 'completed' then 1 else 0 end)` }).from(s.enrollments).where(eq(s.enrollments.courseId, id)),
    db.select({ id: s.lessons.id, title: s.lessons.title, moduleId: s.lessons.moduleId, position: s.lessons.position }).from(s.lessons).where(eq(s.lessons.courseId, id)),
    db.select({ lessonId: s.lessonProgress.lessonId, n: sql<number>`count(*)` }).from(s.lessonProgress).where(sql`${s.lessonProgress.courseId} = ${id} and ${s.lessonProgress.status} = 'completed'`).groupBy(s.lessonProgress.lessonId),
    db.select().from(s.quizzes).where(eq(s.quizzes.courseId, id)),
    db.select({ r: s.reviews, name: s.users.name }).from(s.reviews).innerJoin(s.users, eq(s.users.id, s.reviews.userId)).where(eq(s.reviews.courseId, id)).orderBy(desc(s.reviews.createdAt)).limit(20),
  ]);
  const mods = await db.select({ id: s.modules.id, position: s.modules.position }).from(s.modules).where(eq(s.modules.courseId, id)).orderBy(asc(s.modules.position));
  const modOrder = new Map(mods.map((m, i) => [m.id, i]));
  const ordered = [...lessons].sort((a, b) => (modOrder.get(a.moduleId) ?? 0) - (modOrder.get(b.moduleId) ?? 0) || a.position - b.position);
  const total = Number(enrolled[0]?.n ?? 0);
  const done = new Map(completions.map((c) => [c.lessonId, Number(c.n)]));

  const attempts = quizzes.length ? await db.select().from(s.quizAttempts).where(inArray(s.quizAttempts.quizId, quizzes.map((q) => q.id))) : [];
  const quizStats = quizzes.map((q) => {
    const a = attempts.filter((x) => x.quizId === q.id);
    return { quiz: q, attempts: a.length, avg: a.length ? Math.round(a.reduce((t, x) => t + x.score, 0) / a.length) : null, pass: a.length ? Math.round((a.filter((x) => x.passed).length / a.length) * 100) : null };
  });

  // Questions les plus ratées : on corrige chaque réponse enregistrée avec la définition actuelle des questions.
  const missed: { quizTitle: string; prompt: string; total: number; wrong: number }[] = [];
  for (const q of quizzes) {
    const qa = attempts.filter((a) => a.quizId === q.id);
    if (!qa.length) continue;
    for (const question of q.questions) {
      let wrong = 0;
      for (const a of qa) if (!gradeQuestion(question, a.answers[question.id]).correct) wrong++;
      if (wrong > 0) missed.push({ quizTitle: q.title, prompt: question.prompt, total: qa.length, wrong });
    }
  }
  missed.sort((a, b) => b.wrong / b.total - a.wrong / a.total || b.wrong - a.wrong);

  const ratingAvg = reviews.length ? reviews.reduce((t, r) => t + r.r.rating, 0) / reviews.length : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Inscrits" value={total} />
        <StatCard label="Progression moyenne" value={`${Math.round(Number(enrolled[0]?.avg ?? 0))} %`} />
        <StatCard label="Cours terminés" value={Number(enrolled[0]?.done ?? 0)} />
        <StatCard label="Note moyenne" value={ratingAvg === null ? "—" : `${ratingAvg.toFixed(1)} / 5`} hint={pluralize(reviews.length, "avis")} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Complétion par leçon</CardTitle>
        </CardHeader>
        <CardContent>
          {ordered.length === 0 || total === 0 ? (
            <p className="text-sm text-muted">Les données apparaîtront dès que des étudiants s&apos;inscriront et avanceront dans le cours.</p>
          ) : (
            <ol className="space-y-2" aria-label="Entonnoir de complétion">
              {ordered.map((l, i) => {
                const n = done.get(l.id) ?? 0;
                const pct = Math.round((n / total) * 100);
                return (
                  <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_3.5rem] items-center gap-3 text-sm">
                    <span className="truncate" title={l.title}>
                      {i + 1}. {l.title}
                    </span>
                    <span className="h-3 overflow-hidden rounded-full bg-subtle ring-1 ring-inset ring-border" role="img" aria-label={`${pct} % des inscrits ont terminé cette leçon`}>
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="text-right tabular-nums text-muted">{pct} %</span>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle as="h2">Scores des quiz</CardTitle>
          </CardHeader>
          <CardContent>
            {quizStats.length === 0 ? (
              <p className="text-sm text-muted">Aucun quiz dans ce cours.</p>
            ) : (
              <ul className="divide-y divide-border">
                {quizStats.map(({ quiz, attempts: n, avg, pass }) => (
                  <li key={quiz.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0 truncate font-medium">{quiz.title}</span>
                    <span className="shrink-0 text-right text-muted">{n === 0 ? "Aucune tentative" : `${avg} % de moyenne · ${pass} % de réussite · ${pluralize(n, "tentative")}`}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Questions les plus ratées</CardTitle>
          </CardHeader>
          <CardContent>
            {missed.length === 0 ? (
              <p className="text-sm text-muted">Pas assez de tentatives pour identifier des points difficiles.</p>
            ) : (
              <ol className="space-y-3">
                {missed.slice(0, 6).map((m, i) => (
                  <li key={i} className="text-sm">
                    <p className="line-clamp-2 font-medium">{m.prompt}</p>
                    <p className="text-xs text-muted">
                      {m.quizTitle} · ratée par {Math.round((m.wrong / m.total) * 100)} % ({m.wrong}/{m.total})
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Notes et avis</CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <EmptyState title="Aucun avis pour le moment" />
          ) : (
            <ul className="divide-y divide-border">
              {reviews.map(({ r, name }) => (
                <li key={r.id} className="py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{name}</span>
                    <span className="flex" role="img" aria-label={`${r.rating} sur 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={n <= r.rating ? "size-4 fill-warning text-warning" : "size-4 text-faint"} aria-hidden="true" />
                      ))}
                    </span>
                    <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                  </div>
                  {r.comment ? <p className="mt-1 text-muted">{r.comment}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
