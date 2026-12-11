import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ClipboardList } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes devoirs" };
export const dynamic = "force-dynamic";

export default async function StudentAssignmentsPage() {
  const user = await requireUser("/devoirs");
  const rows = await db
    .select({ a: s.assignments, course: s.courses.title })
    .from(s.assignments)
    .innerJoin(s.enrollments, eq(s.enrollments.courseId, s.assignments.courseId))
    .innerJoin(s.courses, eq(s.courses.id, s.assignments.courseId))
    .where(eq(s.enrollments.userId, user.id))
    .orderBy(desc(s.assignments.createdAt));
  const subs = await db.select().from(s.submissions).where(eq(s.submissions.userId, user.id));
  const bySub = new Map(subs.map((x) => [x.assignmentId, x]));

  return (
    <>
      <PageHeader title="Mes devoirs" description="Les devoirs de vos cours : consignes, dépôt de votre rendu et note reçue." />
      {rows.length === 0 ? (
        <EmptyState icon={<ClipboardList className="size-8" aria-hidden="true" />} title="Aucun devoir pour le moment" description="Quand un enseignant publiera un devoir dans l'un de vos cours, il apparaîtra ici." />
      ) : (
        <ul className="space-y-3">
          {rows.map(({ a, course }) => {
            const sub = bySub.get(a.id);
            const late = !sub && a.dueAt && a.dueAt < new Date();
            return (
              <li key={a.id} className="rounded-lg border border-border bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/devoirs/${a.id}`} className="font-medium hover:underline">
                      {a.title}
                    </Link>
                    <p className="text-sm text-muted">
                      {course} · {a.dueAt ? `à rendre avant le ${formatDateTime(a.dueAt)}` : "sans échéance"}
                    </p>
                  </div>
                  {sub && sub.grade !== null ? (
                    <Badge variant="success">
                      Noté : {sub.grade}/{a.maxScore}
                    </Badge>
                  ) : sub ? (
                    <Badge variant="info">Rendu, en attente de correction</Badge>
                  ) : late ? (
                    <Badge variant="danger">En retard</Badge>
                  ) : (
                    <Badge variant="warning">À rendre</Badge>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
