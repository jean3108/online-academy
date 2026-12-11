import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getManagedCourse } from "@/lib/teaching/access";
import { formatDate, formatDateTime, formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Détail étudiant · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string; userId: string }> }) {
  const { id, userId } = await params;
  const { course } = await getManagedCourse(id);
  const [row] = await db
    .select({ e: s.enrollments, name: s.users.name, email: s.users.email })
    .from(s.enrollments)
    .innerJoin(s.users, eq(s.users.id, s.enrollments.userId))
    .where(and(eq(s.enrollments.courseId, id), eq(s.enrollments.userId, userId)))
    .limit(1);
  if (!row) notFound();

  const [mods, lessons, progress, quizzes] = await Promise.all([
    db.select().from(s.modules).where(eq(s.modules.courseId, id)).orderBy(asc(s.modules.position)),
    db.select({ id: s.lessons.id, moduleId: s.lessons.moduleId, title: s.lessons.title, position: s.lessons.position, status: s.lessons.status }).from(s.lessons).where(eq(s.lessons.courseId, id)).orderBy(asc(s.lessons.position)),
    db.select().from(s.lessonProgress).where(and(eq(s.lessonProgress.courseId, id), eq(s.lessonProgress.userId, userId))),
    db.select({ id: s.quizzes.id, title: s.quizzes.title }).from(s.quizzes).where(eq(s.quizzes.courseId, id)),
  ]);
  const attempts = quizzes.length
    ? await db.select().from(s.quizAttempts).where(and(eq(s.quizAttempts.userId, userId), inArray(s.quizAttempts.quizId, quizzes.map((q) => q.id)))).orderBy(desc(s.quizAttempts.createdAt))
    : [];
  const prog = new Map(progress.map((p) => [p.lessonId, p]));
  const quizTitle = new Map(quizzes.map((q) => [q.id, q.title]));

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Étudiants", href: `/enseignant/cours/${id}/etudiants` }, { label: row.name }]} />
      <div>
        <h2 className="font-display text-2xl font-bold">{row.name}</h2>
        <p className="text-sm text-muted">
          {row.email} · inscrit le {formatDate(row.e.enrolledAt)} · dernier accès {row.e.lastAccessAt ? formatRelative(row.e.lastAccessAt) : "jamais"}
        </p>
        <div className="mt-3 max-w-md">
          <Progress value={row.e.progressPct} label={`Progression de ${row.name} dans ${course.title}`} />
          <p className="mt-1 text-sm">{row.e.progressPct} % du cours</p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle as="h3">Leçons</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mods.map((m) => (
              <div key={m.id}>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{m.title}</p>
                <ul className="space-y-1">
                  {lessons.filter((l) => l.moduleId === m.id).map((l) => {
                    const p = prog.get(l.id);
                    return (
                      <li key={l.id} className="flex items-center gap-2 text-sm">
                        {p?.status === "completed" ? <CheckCircle2 className="size-4 text-success" aria-label="Terminée" /> : p ? <CircleDot className="size-4 text-warning" aria-label="Commencée" /> : <Circle className="size-4 text-faint" aria-label="Non commencée" />}
                        <span className="min-w-0 flex-1 truncate">{l.title}</span>
                        {p?.timeSpentSec ? <span className="text-xs text-muted">{Math.max(1, Math.round(p.timeSpentSec / 60))} min</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h3">Tentatives de quiz</CardTitle>
          </CardHeader>
          <CardContent>
            {attempts.length === 0 ? (
              <p className="text-sm text-muted">Aucune tentative pour le moment.</p>
            ) : (
              <ul className="divide-y divide-border">
                {attempts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{quizTitle.get(a.quizId) ?? "Quiz"}</span>
                      <span className="text-xs text-muted">{formatDateTime(a.createdAt)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="tabular-nums">{Math.round(a.score)} %</span>
                      <Badge variant={a.passed ? "success" : "danger"}>{a.passed ? "Réussi" : "Échoué"}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
