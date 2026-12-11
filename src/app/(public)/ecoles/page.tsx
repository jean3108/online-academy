import type { Metadata } from "next";
import { School } from "lucide-react";
import { SchoolCard } from "@/components/catalog/school-card";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { listSchools } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Écoles et établissements",
  description: "Des parcours alignés sur les programmes publics d'établissements, avec le site aux couleurs de chaque école.",
  alternates: { canonical: "/ecoles" },
};

export default async function SchoolsPage() {
  const viewer = await getCatalogViewer();
  const schools = await listSchools(viewer.opts);
  const publicSchools = schools.filter((s) => s.isPublic);
  const privateSchools = schools.filter((s) => !s.isPublic);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Écoles et établissements</h1>
        <p className="max-w-2xl text-muted">
          Retrouvez des parcours calqués sur le programme public d&apos;un établissement, et affichez le site aux couleurs de l&apos;école de votre choix.
        </p>
        <p className="max-w-2xl text-sm text-muted">Online Academy est indépendant et n&apos;est affilié à aucun de ces établissements.</p>
      </header>
      {schools.length === 0 ? (
        <EmptyState icon={<School />} title="Aucune école pour le moment" description="Les écoles partenaires apparaîtront ici." action={<LinkButton href="/parcours">Voir les parcours</LinkButton>} />
      ) : (
        <div className="space-y-10">
          {publicSchools.length > 0 ? (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {publicSchools.map((s) => (
                <li key={s.id}>
                  <SchoolCard school={s} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Aucune école publique pour le moment.</p>
          )}
          {privateSchools.length > 0 ? (
            <section aria-labelledby="ecoles-privees" className="rounded-lg border border-warning bg-warning-soft/40 p-5">
              <h2 id="ecoles-privees" className="mb-1 font-display text-xl font-semibold">
                Écoles non publiques
              </h2>
              <p className="mb-4 text-sm text-muted">Aperçu privé : ces écoles ne sont visibles que des enseignants et des administrateurs.</p>
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {privateSchools.map((s) => (
                  <li key={s.id}>
                    <SchoolCard school={s} headingLevel="h3" />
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
