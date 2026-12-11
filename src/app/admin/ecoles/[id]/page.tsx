import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action-form";
import { SchoolEditor } from "@/components/admin/school-editor";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import { schools } from "@/db/schema";
import { deleteSchool } from "@/lib/admin/school-actions";
import { draftFromSchool, presetOptions } from "@/lib/admin/school-draft";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Modifier une école · Administration" };
export const dynamic = "force-dynamic";

export default async function EditSchoolPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const [school] = await db.select().from(schools).where(eq(schools.id, id)).limit(1);
  if (!school) notFound();
  const previewHref = school.isPublic ? `/api/brand?ecole=${encodeURIComponent(school.slug)}&next=/` : null;
  return (
    <>
      <PageHeader
        title={school.name}
        description={`/${school.slug}`}
        breadcrumb={[{ label: "Administration", href: "/admin" }, { label: "Écoles", href: "/admin/ecoles" }, { label: school.name }]}
        actions={
          <ActionButton
            size="md"
            variant="danger"
            action={deleteSchool.bind(null, school.id)}
            confirm={{ title: `Supprimer ${school.name} ?`, description: "Les parcours et inscriptions rattachés ne sont pas supprimés : ils perdent seulement leur école.", confirmLabel: "Supprimer" }}
          >
            Supprimer l&apos;école
          </ActionButton>
        }
      />
      {school.source === "file" ? (
        <Alert variant="info" className="mb-4">
          Cette école provient d&apos;un fichier de <code>content/schools</code>. Si vous l&apos;enregistrez ici, elle devient une école « application » et ne sera plus écrasée par l&apos;import.
        </Alert>
      ) : null}
      <SchoolEditor draft={draftFromSchool(school)} presets={presetOptions()} previewHref={previewHref} />
    </>
  );
}
