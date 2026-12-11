import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/auth";
import { loadMyClasses } from "@/lib/learning/dashboard";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes classes" };

export default async function MyClassesPage() {
  const user = await requireUser("/mes-classes");
  const classes = await loadMyClasses(user.id);
  return (
    <>
      <PageHeader title="Mes classes" description="Les classes que vous avez rejointes, leurs cours et leurs échéances." />
      {classes.length === 0 ? (
        <EmptyState icon={<Users />} title="Vous n'avez rejoint aucune classe" description="Votre enseignant vous a transmis un code ou un lien d'invitation ? Ouvrez le lien (/rejoindre/CODE) pour rejoindre la classe et accéder à ses cours." />
      ) : (
        <div className="space-y-6">
          {classes.map((c) => (
            <Card key={c.id} className="space-y-4 p-5">
              <div>
                <h2 className="font-display text-xl font-semibold">{c.name}</h2>
                <p className="text-sm text-muted">
                  Enseignant : {c.teacherName}
                  {c.schoolName ? ` · ${c.schoolName}` : ""} · rejointe le {formatDate(c.joinedAt)}
                </p>
                {c.description ? <p className="mt-2 text-sm">{c.description}</p> : null}
              </div>
              {c.courses.length === 0 ? (
                <p className="text-sm text-muted">Aucun cours n&apos;est encore assigné à cette classe.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {c.courses.map((course) => (
                    <li key={course.courseId} className="flex flex-wrap items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{course.title}</p>
                        <p className="text-xs text-muted">{course.dueAt ? `À terminer avant le ${formatDate(course.dueAt)}` : "Sans échéance"}</p>
                        <Progress value={course.progressPct} size="sm" label={`Progression : ${course.title}`} className="mt-2 max-w-xs" />
                      </div>
                      <Link href={`/apprendre/${course.slug}`} className={buttonVariants({ variant: course.status === "completed" ? "outline" : "primary", size: "sm" })}>
                        {course.status === "completed" ? "Revoir" : course.progressPct > 0 ? "Continuer" : "Commencer"}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
