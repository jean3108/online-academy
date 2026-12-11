import { Markdown } from "@/components/markdown";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, Palette } from "lucide-react";
import { PrivatePreviewBanner } from "@/components/catalog/private-banner";
import { ProgramCard } from "@/components/catalog/program-card";
import { SchoolMonogram } from "@/components/catalog/school-monogram";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { getSchoolBySlug } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";
import { getActiveBrand, safeImageUrl } from "@/lib/theme/brand";
import { googleFontsHref, resolveTheme, themeToCss } from "@/lib/theme";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const school = await getSchoolBySlug(slug);
  if (!school) return { title: "École introuvable", robots: { index: false } };
  return {
    title: school.name,
    description: school.tagline ?? `Parcours alignés sur le programme public de ${school.name}.`,
    alternates: { canonical: `/ecoles/${school.slug}` },
  };
}

export default async function SchoolPage({ params }: Props) {
  const { slug } = await params;
  const viewer = await getCatalogViewer();
  const school = await getSchoolBySlug(slug, viewer.opts);
  if (!school) notFound();

  const brand = await getActiveBrand();
  const alreadyBranded = brand?.school.slug === school.slug;
  // Les jetons de l'école sont appliqués localement à cette page (retirés à la navigation).
  const css = themeToCss(school.theme);
  const fontsHref = googleFontsHref(resolveTheme(school.theme).googleFonts);
  const logo = safeImageUrl(school.logoUrl);
  const brandHref = `/api/brand?ecole=${encodeURIComponent(school.slug)}&next=${encodeURIComponent("/")}`;

  return (
    <>
      {fontsHref ? <link rel="stylesheet" href={fontsHref} /> : null}
      {css ? <style data-school-theme={school.slug} dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {!school.isPublic ? <PrivatePreviewBanner>cette école n&apos;est pas publique ; vous la voyez parce que vous êtes enseignant ou administrateur.</PrivatePreviewBanner> : null}
      <header className="border-b border-border bg-primary-soft/50">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-10 sm:px-6">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Écoles", href: "/ecoles" }, { label: school.name }]} />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- logo externe d'URL arbitraire (https vérifiée), pas d'optimisation possible
              <img src={logo} alt={`Logo de ${school.name}`} className="size-20 rounded-lg bg-surface object-contain p-1" referrerPolicy="no-referrer" />
            ) : (
              <SchoolMonogram name={school.name} size="lg" />
            )}
            <div className="min-w-0 space-y-2">
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{school.name}</h1>
              {school.tagline ? <p className="text-lg text-muted">{school.tagline}</p> : null}
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                {school.kind ? <Badge variant="outline">{school.kind}</Badge> : null}
                {school.sector ? <Badge variant="outline">{school.sector}</Badge> : null}
                {school.city ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin aria-hidden="true" className="size-4" /> {school.city}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {school.isPublic ? (
              alreadyBranded ? (
                <LinkButton href={`/api/brand?ecole=none&next=${encodeURIComponent(`/ecoles/${school.slug}`)}`} variant="outline">
                  <Palette aria-hidden="true" className="size-4" /> Revenir aux couleurs d&apos;Online Academy
                </LinkButton>
              ) : (
                <LinkButton href={brandHref} prefetch={false}>
                  <Palette aria-hidden="true" className="size-4" /> Voir tout le site aux couleurs de cette école
                </LinkButton>
              )
            ) : null}
            {school.website && safeImageUrl(school.website) ? (
              <LinkButton href={school.website} variant="outline" target="_blank" rel="noopener noreferrer">
                Site de l&apos;établissement <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only"> (nouvel onglet)</span>
              </LinkButton>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <p role="note" className="rounded-md border border-border-strong bg-subtle p-4 text-sm font-medium">
          Parcours aligné sur le programme public de l&apos;établissement. Online Academy est indépendant et n&apos;est pas affilié à cet établissement.
        </p>
        {school.description ? <Markdown className="max-w-3xl text-muted">{school.description}</Markdown> : null}

        <section aria-labelledby="parcours-ecole">
          <h2 id="parcours-ecole" className="mb-4 font-display text-2xl font-bold">
            Parcours alignés
          </h2>
          {school.programs.length === 0 ? (
            <EmptyState title="Aucun parcours publié pour cette école" description="Les parcours alignés sur son programme seront publiés prochainement." action={<LinkButton href="/parcours" variant="outline">Voir les autres parcours</LinkButton>} />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {school.programs.map((p) => (
                <li key={p.id}>
                  <ProgramCard program={p} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
