import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Markdown } from "@/components/markdown";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";
import { SubmissionForm } from "./submission-form";

export const metadata: Metadata = { title: "Devoir" };
export const dynamic = "force-dynamic";

export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/devoirs/${id}`);
  const [row] = await db
    .select({ a: s.assignments, course: s.courses.title, courseSlug: s.courses.slug })
    .from(s.assignments)
    .innerJoin(s.courses, eq(s.courses.id, s.assignments.courseId))
    .where(eq(s.assignments.id, id))
    .limit(1);
  if (!row) notFound();
  const [enrolled] = await db.select({ id: s.enrollments.id }).from(s.enrollments).where(and(eq(s.enrollments.userId, user.id), eq(s.enrollments.courseId, row.a.courseId))).limit(1);
  if (!enrolled) notFound();
  const [sub] = await db.select().from(s.submissions).where(and(eq(s.submissions.assignmentId, id), eq(s.submissions.userId, user.id))).limit(1);
  const graded = sub?.grade !== null && sub?.grade !== undefined;

  return (
    <>
      <PageHeader
        title={row.a.title}
        description={`${row.course} · barème /${row.a.maxScore}${row.a.dueAt ? ` · à rendre avant le ${formatDateTime(row.a.dueAt)}` : ""}`}
        breadcrumb={[{ label: "Mes devoirs", href: "/devoirs" }, { label: row.a.title }]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle as="h2">Consigne</CardTitle>
          </CardHeader>
          <CardContent>
            <Markdown>{row.a.instructions}</Markdown>
          </CardContent>
        </Card>
        <div className="space-y-4">
          {graded ? (
            <Alert variant="success" title={`Note : ${sub!.grade}/${row.a.maxScore}`}>
              {sub!.feedback ? <span className="block whitespace-pre-wrap">{sub!.feedback}</span> : "Votre enseignant n'a pas laissé de commentaire."}
            </Alert>
          ) : sub ? (
            <Alert variant="info" title="Rendu envoyé">
              Déposé le {formatDateTime(sub.submittedAt)}. Vous pouvez le modifier tant qu&apos;il n&apos;est pas noté.
            </Alert>
          ) : null}
          <Card>
            <CardHeader>
              <CardTitle as="h2">
                Votre rendu {sub ? <Badge variant="outline">{graded ? "Noté" : "Modifiable"}</Badge> : null}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {graded ? (
                <div className="rounded-md border border-border bg-surface-2 p-4">
                  <Markdown>{sub!.content}</Markdown>
                </div>
              ) : (
                <SubmissionForm assignmentId={id} initialContent={sub?.content ?? ""} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
