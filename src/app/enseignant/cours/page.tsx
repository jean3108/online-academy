import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { isAdmin, requireRole } from "@/lib/auth";
import { listManagedCourses } from "@/lib/teaching/queries";
import { cn, formatDate, pluralize } from "@/lib/utils";
import { StatusBadge } from "../_components/status-badge";
import { CourseRowActions } from "./_components/course-row-actions";

export const metadata: Metadata = { title: "Mes cours · Espace enseignant" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { value: "", label: "Tous" },
  { value: "draft", label: "Brouillons" },
  { value: "published", label: "Publiés" },
  { value: "archived", label: "Archivés" },
];

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string }> }) {
  const user = await requireRole("teacher");
  const { q = "", statut = "" } = await searchParams;
  const rows = await listManagedCourses(user, { q, status: statut });
  const admin = isAdmin(user);

  return (
    <>
      <PageHeader
        title="Mes cours"
        description={admin ? "En tant qu'administrateur, vous voyez tous les cours de la plateforme." : "Créez, organisez et publiez vos cours."}
        actions={
          <LinkButton href="/enseignant/cours/nouveau">
            <Plus className="size-4" aria-hidden="true" /> Nouveau cours
          </LinkButton>
        }
      />

      <form method="get" role="search" className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <label htmlFor="q" className="sr-only">
            Rechercher un cours
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input id="q" name="q" defaultValue={q} placeholder="Rechercher par titre ou identifiant…" className="pl-9" />
        </div>
        <div className="sm:w-48">
          <label htmlFor="statut" className="sr-only">
            Statut
          </label>
          <Select id="statut" name="statut" defaultValue={statut}>
            {FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" variant="outline">
          Filtrer
        </Button>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-8" aria-hidden="true" />}
          title={q || statut ? "Aucun cours ne correspond à votre recherche" : "Aucun cours pour le moment"}
          description={q || statut ? "Essayez d'autres mots-clés ou retirez le filtre." : "Créez votre premier cours pour commencer."}
          action={<LinkButton href="/enseignant/cours/nouveau">Créer un cours</LinkButton>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ course, lessonCount, publishedLessonCount, students, authorName }) => (
            <li key={course.id} className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-2">
                <span aria-hidden="true" className="text-3xl leading-none">
                  {course.emoji ?? "📘"}
                </span>
                <StatusBadge status={course.status} />
              </div>
              <h2 className="font-display text-lg font-semibold leading-snug">
                <Link href={`/enseignant/cours/${course.id}`} className="hover:underline">
                  {course.title}
                </Link>
              </h2>
              <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{course.subtitle ?? course.description ?? "Aucune description."}</p>
              <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <div>
                  <dt className="sr-only">Leçons</dt>
                  <dd>
                    {pluralize(lessonCount, "leçon")}
                    {lessonCount !== publishedLessonCount ? ` (${publishedLessonCount} publiée${publishedLessonCount > 1 ? "s" : ""})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Étudiants</dt>
                  <dd>{pluralize(students, "étudiant")}</dd>
                </div>
                <div>
                  <dt className="sr-only">Dernière modification</dt>
                  <dd>Modifié le {formatDate(course.updatedAt)}</dd>
                </div>
              </dl>
              <div className={cn("mt-2 flex flex-wrap gap-1.5", !admin && course.source !== "file" && "hidden")}>
                {admin && authorName ? <Badge variant="outline">{authorName}</Badge> : null}
                {course.source === "file" ? <Badge variant="info">Importé{course.appEditedAt ? " · modifié dans l'app" : ""}</Badge> : null}
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                <LinkButton href={`/enseignant/cours/${course.id}/programme`} size="sm" variant="outline">
                  Éditer
                </LinkButton>
                <CourseRowActions courseId={course.id} title={course.title} status={course.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
