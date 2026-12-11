import type { Metadata } from "next";
import { getManagedCourse } from "@/lib/teaching/access";
import { getCurriculum } from "@/lib/teaching/queries";
import { CurriculumEditor } from "./curriculum-editor";

export const metadata: Metadata = { title: "Programme du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function CurriculumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);
  const modules = await getCurriculum(id);
  return <CurriculumEditor courseId={id} initial={modules} />;
}
