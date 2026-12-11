import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Badge } from "@/components/ui/badge";
import { getManagedCourse } from "@/lib/teaching/access";
import { formatDateTime } from "@/lib/utils";
import { AssignmentForm } from "../assignment-form";
import { GradeForm } from "./grade-form";

export const metadata: Metadata = { title: "Rendus · Espace enseignant" };
export const dynamic = "force-dynamic";

function toLocalInput(d: Date | null): string {
  if (!d) return "";
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

export default async function AssignmentDetailPage({ params }: { params: Promise<{ id: string; assignmentId: string }> }) {
  const { id, assignmentId } = await params;
  await getManagedCourse(id);
  const [assignment] = await db.select().from(s.assignments).where(and(eq(s.assignments.id, assignmentId), eq(s.assignments.courseId, id))).limit(1);
  if (!assignment) notFound();
  const [subs, lessons] = await Promise.all([
    db.select({ sub: s.submissions, name: s.users.name, email: s.users.email }).from(s.submissions).innerJoin(s.users, eq(s.users.id, s.submissions.userId)).where(eq(s.submissions.assignmentId, assignmentId)).orderBy(asc(s.submissions.submittedAt)),
    db.select({ id: s.lessons.id, title: s.lessons.title }).from(s.lessons).where(eq(s.lessons.courseId, id)).orderBy(asc(s.lessons.position)),
  ]);
  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Devoirs", href: `/enseignant/cours/${id}/devoirs` }, { label: assignment.title }]} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <section aria-labelledby="subs">
          <h2 id="subs" className="mb-3 font-display text-lg font-semibold">
            Rendus ({subs.length})
          </h2>
          {subs.length === 0 ? (
            <p className="text-sm text-muted">Aucun rendu pour le moment.</p>
          ) : (
            <ul className="space-y-4">
              {subs.map(({ sub, name, email }) => (
                <li key={sub.id} className="rounded-lg border border-border bg-surface p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-xs text-muted">
                        {email} · rendu le {formatDateTime(sub.submittedAt)}
                        {assignment.dueAt && sub.submittedAt > assignment.dueAt ? " (en retard)" : ""}
                      </p>
                    </div>
                    {sub.grade !== null ? <Badge variant="success">{sub.grade}/{assignment.maxScore}</Badge> : <Badge variant="warning">À noter</Badge>}
                  </div>
                  <div className="max-h-80 overflow-auto rounded-md border border-border bg-surface-2 p-3 text-sm">
                    <MarkdownClient>{sub.content}</MarkdownClient>
                  </div>
                  <GradeForm courseId={id} submissionId={sub.id} maxScore={assignment.maxScore} studentName={name} initialGrade={sub.grade} initialFeedback={sub.feedback ?? ""} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <AssignmentForm
          courseId={id}
          lessons={lessons}
          initial={{ id: assignment.id, title: assignment.title, instructions: assignment.instructions, maxScore: assignment.maxScore, dueAt: toLocalInput(assignment.dueAt), lessonId: assignment.lessonId ?? "" }}
        />
      </div>
    </div>
  );
}
