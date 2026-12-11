import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getManagedCourse } from "@/lib/teaching/access";
import { getCourseStudents } from "@/lib/teaching/queries";
import { formatDate, formatRelative, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Étudiants du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function StudentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);
  const students = await getCourseStudents(id);
  if (students.length === 0) return <EmptyState title="Aucun étudiant inscrit" description="Les étudiants apparaîtront ici dès qu'ils s'inscriront au cours (ou rejoindront une classe à laquelle il est assigné)." />;
  const avg = Math.round(students.reduce((a, s) => a + s.progressPct, 0) / students.length);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {pluralize(students.length, "étudiant inscrit", "étudiants inscrits")} · progression moyenne {avg} %
        </p>
        <LinkButton href={`/enseignant/cours/${id}/etudiants/export`} variant="outline" size="sm" prefetch={false}>
          <Download className="size-4" aria-hidden="true" /> Exporter en CSV
        </LinkButton>
      </div>
      <Table caption="Étudiants inscrits au cours">
        <TableHeader>
          <TableRow>
            <TableHead>Étudiant</TableHead>
            <TableHead>Progression</TableHead>
            <TableHead>Leçons terminées</TableHead>
            <TableHead>Moyenne aux quiz</TableHead>
            <TableHead>Dernier accès</TableHead>
            <TableHead>Inscrit le</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((s) => (
            <TableRow key={s.userId}>
              <TableCell>
                <Link href={`/enseignant/cours/${id}/etudiants/${s.userId}`} className="font-medium hover:underline">
                  {s.name}
                </Link>
                <span className="block text-xs text-muted">{s.email}</span>
              </TableCell>
              <TableCell className="min-w-40">
                <div className="flex items-center gap-2">
                  <Progress value={s.progressPct} label={`Progression de ${s.name}`} size="sm" />
                  <span className="w-10 shrink-0 text-right text-xs tabular-nums">{s.progressPct} %</span>
                </div>
                {s.status === "completed" ? <Badge variant="success" className="mt-1">Terminé</Badge> : null}
              </TableCell>
              <TableCell className="tabular-nums">{s.lessonsDone}</TableCell>
              <TableCell className="tabular-nums">{s.quizAvg === null ? "—" : `${s.quizAvg} % (${s.quizAttempts})`}</TableCell>
              <TableCell>{s.lastAccessAt ? formatRelative(s.lastAccessAt) : "Jamais"}</TableCell>
              <TableCell>{formatDate(s.enrolledAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
