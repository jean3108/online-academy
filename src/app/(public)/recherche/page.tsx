import { plural } from "@/lib/catalog/format";
import type { Metadata } from "next";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { CourseCard } from "@/components/catalog/course-card";
import { ProgramCard } from "@/components/catalog/program-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { searchAll } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";


export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const term = (Array.isArray(q) ? q[0] : q)?.trim();
  return { title: term ? `Recherche : ${term.slice(0, 60)}` : "Recherche", robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = ((Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "").trim().slice(0, 100);
  const viewer = await getCatalogViewer();
  const results = q.length >= 2 ? await searchAll(q, viewer.opts) : null;
  const total = results ? results.courses.length + results.programs.length + results.lessons.length : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">Recherche</h1>
      <form method="get" action="/recherche" role="search" aria-label="Rechercher sur le site" className="mb-8 flex max-w-2xl gap-2">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" type="search" defaultValue={q} aria-label="Termes de recherche" placeholder="Un cours, un parcours, une notion…" className="pl-9" maxLength={100} />
        </div>
        <Button type="submit">Rechercher</Button>
      </form>

      {!results ? (
        <EmptyState
          icon={<Search />}
          title={q ? "Saisissez au moins 2 caractères" : "Que souhaitez-vous apprendre ?"}
          description="Recherchez dans les cours, les parcours et les leçons."
          action={<LinkButton href="/cours" variant="outline">Parcourir le catalogue</LinkButton>}
        />
      ) : total === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title={`Aucun résultat pour « ${q} »`}
          description="Vérifiez l'orthographe, essayez un terme plus général ou parcourez le catalogue."
          action={
            <>
              <LinkButton href="/cours" variant="outline">Tous les cours</LinkButton>
              <LinkButton href="/parcours" variant="outline">Tous les parcours</LinkButton>
            </>
          }
        />
      ) : (
        <div className="space-y-12">
          <p role="status" className="text-sm text-muted">
            {total} {plural(total, "résultat")} pour « {q} »
          </p>
          {results.courses.length > 0 ? (
            <section aria-labelledby="r-cours">
              <h2 id="r-cours" className="mb-4 font-display text-2xl font-bold">
                Cours ({results.courses.length})
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.courses.map((c) => (
                  <li key={c.id}>
                    <CourseCard course={c} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {results.programs.length > 0 ? (
            <section aria-labelledby="r-parcours">
              <h2 id="r-parcours" className="mb-4 font-display text-2xl font-bold">
                Parcours ({results.programs.length})
              </h2>
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {results.programs.map((p) => (
                  <li key={p.id}>
                    <ProgramCard program={p} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {results.lessons.length > 0 ? (
            <section aria-labelledby="r-lecons">
              <h2 id="r-lecons" className="mb-4 font-display text-2xl font-bold">
                Leçons ({results.lessons.length})
              </h2>
              <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {results.lessons.map((l) => (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {l.isPreview ? (
                          <Link href={`/cours/${l.courseSlug}/apercu/${l.slug}`} className="text-primary hover:underline">
                            {l.title}
                          </Link>
                        ) : (
                          l.title
                        )}
                      </p>
                      <p className="text-sm text-muted">
                        Dans <Link href={`/cours/${l.courseSlug}`} className="hover:underline">{l.courseTitle}</Link>
                      </p>
                    </div>
                    {l.isPreview ? <Badge variant="primary">Aperçu gratuit</Badge> : <Badge variant="outline">Sur inscription</Badge>}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
