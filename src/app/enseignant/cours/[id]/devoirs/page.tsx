import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getManagedCourse } from "@/lib/teaching/access";
import { formatDateTime, pluralize } from "@/lib/utils";
import { AssignmentForm } from "./assignment-form";

export const metadata: Metadata = { title: "Devoirs du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function AssignmentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);
  const [rows, counts, lessons] = await Promise.all([
    db.select().from(s.assignments).where(eq(s.assignments.courseId, id)).orderBy(desc(s.assignments.createdAt)),
    db
      .select({ assignmentId: s.submissions.assignmentId, total: sql<number>`count(*)`, graded: sql<number>`sum(case when ${s.submissions.grade} is not null then 1 else 0 end)` })
      .from(s.submissions)
      .innerJoin(s.assignments, eq(s.assignments.id, s.submissions.assignmentId))
      .where(eq(s.assignments.courseId, id))
      .groupBy(s.submissions.assignmentId),
    db.select({ id: s.lessons.id, title: s.lessons.title }).from(s.lessons).where(eq(s.lessons.courseId, id)).orderBy(asc(s.lessons.position)),
  ]);
  const c = new Map(counts.map((r) => [r.assignmentId, r]));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <section aria-labelledby="ass-list">
        <h2 id="ass-list" className="mb-3 font-display text-lg font-semibold">
          Devoirs
        </h2>
        {rows.length === 0 ? (
          <EmptyState title="Aucun devoir" description="Créez un devoir : vos étudiants le verront dans leur espace et pourront déposer leur rendu en Markdown." />
        ) : (
          <ul className="space-y-3">
            {rows.map((a) => {
              const st = c.get(a.id);
              const total = Number(st?.total ?? 0);
              const graded = Number(st?.graded ?? 0);
              return (
                <li key={a.id} className="rounded-lg border border-border bg-surface p-4">
                  <Link href={`/enseignant/cours/${id}/devoirs/${a.id}`} className="font-medium hover:underline">
                    {a.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    Barème : /{a.maxScore} · {a.dueAt ? `échéance le ${formatDateTime(a.dueAt)}` : "sans échéance"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant={total ? "info" : "outline"}>{pluralize(total, "rendu")}</Badge>
                    {total - graded > 0 ? <Badge variant="warning">{total - graded} à noter</Badge> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <AssignmentForm courseId={id} lessons={lessons} />
    </div>
  );
}
