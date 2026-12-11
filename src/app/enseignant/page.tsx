import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { BookOpen, GraduationCap, HelpCircle, TrendingUp, Plus } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/auth";
import { listManagedCourses, managedCourseIds } from "@/lib/teaching/queries";
import { formatRelative, pluralize } from "@/lib/utils";
import { StatusBadge } from "./_components/status-badge";

export const metadata: Metadata = { title: "Vue d'ensemble · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const user = await requireRole("teacher");
  const ids = await managedCourseIds(user);
  const courses = await listManagedCourses(user);

  let students = 0;
  let avgProgress = 0;
  let pending = 0;
  type Activity = { id: string; at: Date; text: string; href: string };
  const activity: Activity[] = [];

  if (ids.length) {
    const [agg] = await db
      .select({ n: sql<number>`count(distinct ${s.enrollments.userId})`, avg: sql<number>`coalesce(avg(${s.enrollments.progressPct}), 0)` })
      .from(s.enrollments)
      .where(inArray(s.enrollments.courseId, ids));
    students = Number(agg?.n ?? 0);
    avgProgress = Math.round(Number(agg?.avg ?? 0));
    const [q] = await db
      .select({ n: sql<number>`count(*)` })
      .from(s.questions)
      .where(and(inArray(s.questions.courseId, ids), eq(s.questions.status, "open")));
    pending = Number(q?.n ?? 0);

    const [recentEnroll, recentQuestions, recentSubs] = await Promise.all([
      db
        .select({ at: s.enrollments.enrolledAt, name: s.users.name, course: s.courses.title, courseId: s.courses.id })
        .from(s.enrollments)
        .innerJoin(s.users, eq(s.users.id, s.enrollments.userId))
        .innerJoin(s.courses, eq(s.courses.id, s.enrollments.courseId))
        .where(inArray(s.enrollments.courseId, ids))
        .orderBy(desc(s.enrollments.enrolledAt))
        .limit(6),
      db
        .select({ id: s.questions.id, at: s.questions.createdAt, title: s.questions.title, name: s.users.name })
        .from(s.questions)
        .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
        .where(inArray(s.questions.courseId, ids))
        .orderBy(desc(s.questions.createdAt))
        .limit(6),
      db
        .select({ id: s.submissions.id, at: s.submissions.submittedAt, name: s.users.name, title: s.assignments.title, courseId: s.assignments.courseId })
        .from(s.submissions)
        .innerJoin(s.assignments, eq(s.assignments.id, s.submissions.assignmentId))
        .innerJoin(s.users, eq(s.users.id, s.submissions.userId))
        .where(inArray(s.assignments.courseId, ids))
        .orderBy(desc(s.submissions.submittedAt))
        .limit(6),
    ]);
    for (const e of recentEnroll) activity.push({ id: `e-${e.courseId}-${e.at.getTime()}-${e.name}`, at: e.at, text: `${e.name} s'est inscrit·e à « ${e.course} »`, href: `/enseignant/cours/${e.courseId}/etudiants` });
    for (const e of recentQuestions) activity.push({ id: `q-${e.id}`, at: e.at, text: `${e.name} a posé la question « ${e.title} »`, href: "/enseignant/questions" });
    for (const e of recentSubs) activity.push({ id: `s-${e.id}`, at: e.at, text: `${e.name} a rendu « ${e.title} »`, href: `/enseignant/cours/${e.courseId}/devoirs` });
    activity.sort((a, b) => b.at.getTime() - a.at.getTime());
  }

  return (
    <>
      <PageHeader
        title={`Bonjour ${user.name.split(" ")[0]}`}
        description="Votre activité d'enseignement en un coup d'œil."
        actions={
          <LinkButton href="/enseignant/cours/nouveau">
            <Plus className="size-4" aria-hidden="true" /> Nouveau cours
          </LinkButton>
        }
      />

      <section aria-label="Chiffres clés" className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Mes cours" value={courses.length} icon={<BookOpen className="size-5" />} hint={`${courses.filter((c) => c.course.status === "published").length} publié(s)`} />
        <StatCard label="Étudiants inscrits" value={students} icon={<GraduationCap className="size-5" />} />
        <StatCard label="Questions en attente" value={pending} icon={<HelpCircle className="size-5" />} hint={<Link href="/enseignant/questions" className="underline underline-offset-2">Ouvrir la boîte de réception</Link>} />
        <StatCard label="Progression moyenne" value={`${avgProgress} %`} icon={<TrendingUp className="size-5" />} />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle as="h2">Mes cours</CardTitle>
          </CardHeader>
          <CardContent>
            {courses.length === 0 ? (
              <EmptyState title="Vous n'avez pas encore de cours" description="Créez votre premier cours : modules, leçons et blocs en quelques minutes." action={<LinkButton href="/enseignant/cours/nouveau">Créer un cours</LinkButton>} />
            ) : (
              <ul className="divide-y divide-border">
                {courses.slice(0, 6).map(({ course, students: n, lessonCount }) => (
                  <li key={course.id} className="flex flex-wrap items-center gap-3 py-3">
                    <span aria-hidden="true" className="text-2xl">{course.emoji ?? "📘"}</span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/enseignant/cours/${course.id}`} className="font-medium hover:underline">
                        {course.title}
                      </Link>
                      <p className="text-sm text-muted">
                        {pluralize(lessonCount, "leçon")} · {pluralize(n, "étudiant")}
                      </p>
                    </div>
                    <StatusBadge status={course.status} />
                  </li>
                ))}
              </ul>
            )}
            {courses.length > 6 ? (
              <p className="mt-3 text-sm">
                <Link href="/enseignant/cours" className="text-primary underline underline-offset-4">
                  Voir les {courses.length} cours
                </Link>
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle as="h2">Activité récente</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <p className="text-sm text-muted">Rien à signaler pour l&apos;instant : les inscriptions, questions et rendus apparaîtront ici.</p>
            ) : (
              <ul className="space-y-3">
                {activity.slice(0, 8).map((a) => (
                  <li key={a.id} className="text-sm">
                    <Link href={a.href} className="hover:underline">
                      {a.text}
                    </Link>
                    <span className="block text-xs text-muted">{formatRelative(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {courses.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle as="h2">Progression par cours</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <CourseProgress courseIds={courses.filter((c) => c.course.status === "published").map((c) => c.course.id)} titles={Object.fromEntries(courses.map((c) => [c.course.id, c.course.title]))} />
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

async function CourseProgress({ courseIds, titles }: { courseIds: string[]; titles: Record<string, string> }) {
  if (!courseIds.length) return <p className="text-sm text-muted">Publiez un cours pour suivre la progression de vos étudiants.</p>;
  const rows = await db
    .select({ courseId: s.enrollments.courseId, avg: sql<number>`avg(${s.enrollments.progressPct})`, n: sql<number>`count(*)` })
    .from(s.enrollments)
    .where(inArray(s.enrollments.courseId, courseIds))
    .groupBy(s.enrollments.courseId);
  const map = new Map(rows.map((r) => [r.courseId, r]));
  return (
    <>
      {courseIds.map((id) => {
        const r = map.get(id);
        const pct = Math.round(Number(r?.avg ?? 0));
        return (
          <div key={id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="min-w-0 truncate font-medium">{titles[id]}</span>
              <span className="shrink-0 text-muted">{pct} % · {pluralize(Number(r?.n ?? 0), "inscrit")}</span>
            </div>
            <Progress value={pct} label={`Progression moyenne : ${titles[id]}`} />
          </div>
        );
      })}
    </>
  );
}
