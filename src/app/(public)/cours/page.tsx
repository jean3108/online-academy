import { plural } from "@/lib/catalog/format";
import type { Metadata } from "next";
import { BookX, Search } from "lucide-react";
import { CourseCard } from "@/components/catalog/course-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { getEnrollmentMap, listCourses } from "@/lib/catalog/queries";
import { DURATION_LABELS, LEVEL_LABELS, SORT_LABELS, type CourseSort, type DurationFilter } from "@/lib/catalog/types";
import { getCurrentUser } from "@/lib/auth";
import type { Level } from "@/db/schema";


export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Boolean(first(sp.q) || first(sp.categorie) || first(sp.niveau) || first(sp.duree) || first(sp.page));
  return {
    title: "Catalogue des cours",
    description: "Tous les cours d'informatique : Python, SQL, web, algorithmique, réseaux… Filtrez par catégorie, niveau et durée.",
    alternates: { canonical: "/cours" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const category = first(sp.categorie);
  const level = first(sp.niveau) in LEVEL_LABELS ? (first(sp.niveau) as Level) : undefined;
  const duration = first(sp.duree) in DURATION_LABELS ? (first(sp.duree) as DurationFilter) : undefined;
  const sort = first(sp.tri) in SORT_LABELS ? (first(sp.tri) as CourseSort) : "populaires";
  const pageParam = Number.parseInt(first(sp.page), 10);

  const [result, user] = await Promise.all([
    listCourses({ q, category: category || undefined, level, duration, sort, page: Number.isFinite(pageParam) ? pageParam : 1 }),
    getCurrentUser(),
  ]);
  const progress = user ? await getEnrollmentMap(user.id, result.items.map((c) => c.id)) : new Map();

  const hasFilters = Boolean(q || category || level || duration);
  const hrefFor = (page: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (category) p.set("categorie", category);
    if (level) p.set("niveau", level);
    if (duration) p.set("duree", duration);
    if (sort !== "populaires") p.set("tri", sort);
    if (page > 1) p.set("page", String(page));
    const qs = p.toString();
    return qs ? `/cours?${qs}` : "/cours";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Catalogue des cours</h1>
        <p className="max-w-2xl text-muted">Des cours d&apos;informatique interactifs : lisez, codez, validez. Aperçu gratuit des premières leçons.</p>
      </header>

      <form method="get" action="/cours" role="search" aria-label="Rechercher et filtrer les cours" className="mb-6 grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <div className="sm:col-span-2 lg:col-span-1">
          <Label htmlFor="f-q">Recherche</Label>
          <div className="relative mt-1">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input id="f-q" name="q" type="search" defaultValue={q} placeholder="Python, SQL, réseaux…" className="pl-9" maxLength={100} />
          </div>
        </div>
        <div>
          <Label htmlFor="f-cat">Catégorie</Label>
          <Select id="f-cat" name="categorie" defaultValue={category} className="mt-1">
            <option value="">Toutes</option>
            {result.categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="f-niv">Niveau</Label>
          <Select id="f-niv" name="niveau" defaultValue={level ?? ""} className="mt-1">
            <option value="">Tous</option>
            {Object.entries(LEVEL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="f-dur">Durée</Label>
          <Select id="f-dur" name="duree" defaultValue={duration ?? ""} className="mt-1">
            <option value="">Toutes</option>
            {Object.entries(DURATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="f-tri">Trier par</Label>
          <Select id="f-tri" name="tri" defaultValue={sort} className="mt-1">
            {Object.entries(SORT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <Button type="submit">Filtrer</Button>
          {hasFilters ? (
            <LinkButton href="/cours" variant="ghost">
              Réinitialiser
            </LinkButton>
          ) : null}
        </div>
      </form>

      <p className="mb-4 text-sm text-muted" role="status" aria-live="polite">
        {result.total} {plural(result.total, "cours trouvé", "cours trouvés")}
        {result.pageCount > 1 ? ` · page ${result.page} sur ${result.pageCount}` : ""}
      </p>

      {result.items.length === 0 ? (
        <EmptyState
          icon={<BookX />}
          title={hasFilters ? "Aucun cours ne correspond à votre recherche" : "Le catalogue est vide pour le moment"}
          description={hasFilters ? "Essayez avec d'autres mots-clés ou retirez certains filtres." : "Revenez bientôt : de nouveaux cours sont en préparation."}
          action={
            hasFilters ? (
              <LinkButton href="/cours" variant="outline">
                Voir tous les cours
              </LinkButton>
            ) : (
              <LinkButton href="/parcours" variant="outline">
                Découvrir les parcours
              </LinkButton>
            )
          }
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((c) => (
            <li key={c.id}>
              <CourseCard course={c} headingLevel="h2" progressPct={progress.get(c.id)?.progressPct ?? null} />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={result.page} pageCount={result.pageCount} hrefFor={hrefFor} className="mt-10" />
    </div>
  );
}
