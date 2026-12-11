import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Bookmark } from "lucide-react";
import { EnrolledCourseCard } from "@/components/learning/course-card";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth";
import { loadBookmarks, loadEnrolledCourses } from "@/lib/learning/dashboard";
import { cn, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes cours" };

const FILTERS = [
  { value: "en-cours", label: "En cours" },
  { value: "termines", label: "Terminés" },
  { value: "favoris", label: "Favoris" },
] as const;

export default async function MyCoursesPage({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const user = await requireUser("/mes-cours");
  const { filtre } = await searchParams;
  const filter = FILTERS.find((f) => f.value === filtre)?.value ?? "en-cours";
  const [courses, bookmarks] = await Promise.all([loadEnrolledCourses(user.id), loadBookmarks(user.id)]);
  const active = courses.filter((c) => c.status === "active");
  const done = courses.filter((c) => c.status === "completed");
  const counts = { "en-cours": active.length, termines: done.length, favoris: bookmarks.length };

  return (
    <>
      <PageHeader title="Mes cours" description="Reprenez vos cours en cours, retrouvez vos certificats et vos leçons favorites." actions={<Link href="/mes-classes" className={buttonVariants({ variant: "outline" })}>Mes classes</Link>} />
      <nav aria-label="Filtrer mes cours" className="mb-6 flex gap-1 border-b border-border">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={`/mes-cours?filtre=${f.value}`}
            aria-current={filter === f.value ? "page" : undefined}
            className={cn("-mb-px border-b-2 px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", filter === f.value ? "border-primary text-fg" : "border-transparent text-muted hover:text-fg")}
          >
            {f.label} <span className="text-muted">({counts[f.value]})</span>
          </Link>
        ))}
      </nav>

      {filter === "favoris" ? (
        bookmarks.length === 0 ? (
          <EmptyState icon={<Bookmark />} title="Aucune leçon en favori" description="Cliquez sur le marque-page en haut d'une leçon pour la retrouver ici." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {bookmarks.map((b) => (
              <li key={b.lessonId}>
                <Link href={`/apprendre/${b.courseSlug}/${b.lessonSlug}`} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                  <Bookmark aria-hidden="true" className="size-5 shrink-0 fill-primary text-primary" />
                  <span className="min-w-0">
                    <span className="block font-medium">{b.lessonTitle}</span>
                    <span className="block truncate text-sm text-muted">{b.courseTitle}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : (filter === "termines" ? done : active).length === 0 ? (
        <EmptyState
          icon={<BookOpen />}
          title={filter === "termines" ? "Aucun cours terminé pour l'instant" : courses.length ? "Tous vos cours sont terminés, bravo !" : "Vous n'êtes inscrit à aucun cours"}
          description={filter === "termines" ? `Terminez toutes les leçons d'un cours pour obtenir votre certificat. ${pluralize(active.length, "cours")} en cours.` : "Explorez le catalogue pour trouver votre prochain cours."}
          action={
            <Link href="/cours" className={buttonVariants()}>
              Explorer les cours
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(filter === "termines" ? done : active).map((c) => (
            <EnrolledCourseCard key={c.courseId} course={c} showReview />
          ))}
        </div>
      )}
    </>
  );
}
