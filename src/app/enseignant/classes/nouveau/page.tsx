import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth";
import { CohortForm } from "../cohort-form";

export const metadata: Metadata = { title: "Nouvelle classe · Espace enseignant" };

export default async function NewCohortPage() {
  await requireRole("teacher");
  const [schools, programs] = await Promise.all([
    db.select({ id: s.schools.id, name: s.schools.name }).from(s.schools).orderBy(asc(s.schools.name)),
    db.select({ id: s.programs.id, title: s.programs.title }).from(s.programs).orderBy(asc(s.programs.title)),
  ]);
  return (
    <>
      <PageHeader title="Nouvelle classe" description="Un code d'invitation est généré automatiquement." breadcrumb={[{ label: "Classes", href: "/enseignant/classes" }, { label: "Nouvelle classe" }]} />
      <CohortForm schools={schools} programs={programs} />
    </>
  );
}
