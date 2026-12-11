import type { Metadata } from "next";
import { SchoolEditor } from "@/components/admin/school-editor";
import { PageHeader } from "@/components/ui/page-header";
import { emptyDraft, presetOptions } from "@/lib/admin/school-draft";
import { findEstablishment, schoolDraftFromEstablishment } from "@/lib/admin/research";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Nouvelle école · Administration" };
export const dynamic = "force-dynamic";

export default async function NewSchoolPage({ searchParams }: { searchParams: Promise<{ depuis?: string }> }) {
  await requireRole("admin");
  const { depuis } = await searchParams;
  // `depuis=region/slug` pré-remplit le formulaire à partir d'une fiche de l'étude de marché.
  const [region, slug] = typeof depuis === "string" ? depuis.split("/") : [];
  const establishment = region && slug ? findEstablishment(region, slug) : null;
  const draft = emptyDraft(establishment ? schoolDraftFromEstablishment(establishment) : {});
  return (
    <>
      <PageHeader
        title="Nouvelle école"
        description={establishment ? `Pré-remplie depuis la fiche « ${establishment.name} » de l'étude de marché.` : "Renseignez l'identité de l'école puis son habillage."}
        breadcrumb={[{ label: "Administration", href: "/admin" }, { label: "Écoles", href: "/admin/ecoles" }, { label: "Nouvelle école" }]}
      />
      <SchoolEditor draft={draft} presets={presetOptions()} previewHref={null} />
    </>
  );
}
