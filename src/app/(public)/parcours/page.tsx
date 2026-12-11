import type { Metadata } from "next";
import { Route } from "lucide-react";
import { ProgramCard } from "@/components/catalog/program-card";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { listPrograms } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parcours de formation",
  description: "Des parcours complets alignés sur les référentiels officiels : BUT Informatique, BTS SIO, titres professionnels, NSI.",
  alternates: { canonical: "/parcours" },
};

export default async function ProgramsPage() {
  const viewer = await getCatalogViewer();
  const programs = await listPrograms(viewer.opts);
  const privateOnes = programs.filter((p) => p.school && !p.school.isPublic);
  const publicOnes = programs.filter((p) => !(p.school && !p.school.isPublic));
  const generic = publicOnes.filter((p) => !p.school);
  const schoolPrograms = publicOnes.filter((p) => p.school);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <header className="mb-8 space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Parcours de formation</h1>
          <p className="max-w-2xl text-muted">
            Un parcours regroupe plusieurs cours dans l&apos;ordre d&apos;un programme, avec les compétences visées et l&apos;intitulé officiel préparé.
          </p>
        </header>

        {programs.length === 0 ? (
          <EmptyState
            icon={<Route />}
            title="Aucun parcours publié pour le moment"
            description="Les parcours arrivent bientôt. En attendant, vous pouvez suivre les cours du catalogue."
            action={<LinkButton href="/cours">Parcourir les cours</LinkButton>}
          />
        ) : (
          <div className="space-y-12">
            {generic.length > 0 ? (
              <section aria-labelledby="generiques">
                <h2 id="generiques" className="mb-4 font-display text-xl font-semibold">
                  Parcours Online Academy
                </h2>
                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {generic.map((p) => (
                    <li key={p.id}>
                      <ProgramCard program={p} headingLevel="h3" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {schoolPrograms.length > 0 ? (
              <section aria-labelledby="ecoles-parcours">
                <h2 id="ecoles-parcours" className="mb-1 font-display text-xl font-semibold">
                  Parcours alignés sur le programme d&apos;un établissement
                </h2>
                <p className="mb-4 text-sm text-muted">Online Academy est indépendant et n&apos;est affilié à aucun de ces établissements.</p>
                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {schoolPrograms.map((p) => (
                    <li key={p.id}>
                      <ProgramCard program={p} headingLevel="h3" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {privateOnes.length > 0 ? (
              <section aria-labelledby="prives" className="rounded-lg border border-warning bg-warning-soft/40 p-5">
                <h2 id="prives" className="mb-1 font-display text-xl font-semibold">
                  Parcours d&apos;écoles non publiques
                </h2>
                <p className="mb-4 text-sm text-muted">Aperçu privé : ces parcours ne sont pas visibles du public.</p>
                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {privateOnes.map((p) => (
                    <li key={p.id}>
                      <ProgramCard program={p} headingLevel="h3" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
