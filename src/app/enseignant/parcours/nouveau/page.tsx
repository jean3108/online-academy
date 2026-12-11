import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth";
import { NewProgramForm } from "./new-program-form";

export const metadata: Metadata = { title: "Nouveau parcours · Espace enseignant" };

export default async function NewProgramPage() {
  await requireRole("teacher");
  return (
    <>
      <PageHeader title="Nouveau parcours" description="Donnez-lui un titre : vous choisirez ensuite l'école, les cours et leur ordre." breadcrumb={[{ label: "Parcours", href: "/enseignant/parcours" }, { label: "Nouveau" }]} />
      <NewProgramForm />
    </>
  );
}
