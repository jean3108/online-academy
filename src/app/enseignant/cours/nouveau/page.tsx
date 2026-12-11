import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth";
import { NewCourseForm } from "./new-course-form";

export const metadata: Metadata = { title: "Nouveau cours · Espace enseignant" };

export default async function NewCoursePage() {
  await requireRole("teacher");
  return (
    <>
      <PageHeader
        title="Nouveau cours"
        description="Donnez un titre et un niveau à votre cours : vous pourrez tout modifier ensuite."
        breadcrumb={[{ label: "Mes cours", href: "/enseignant/cours" }, { label: "Nouveau cours" }]}
      />
      <NewCourseForm />
    </>
  );
}
