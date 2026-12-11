import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { getManagedCourse } from "@/lib/teaching/access";
import { DangerZone } from "./danger-zone";

export const metadata: Metadata = { title: "Paramètres du cours · Espace enseignant" };

export default async function CourseSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { course } = await getManagedCourse(id);
  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Exporter le cours</CardTitle>
          <CardDescription>Téléchargez une copie complète (informations, modules, leçons, quiz, FAQ) au format JSON, pour sauvegarde ou archivage.</CardDescription>
        </CardHeader>
        <CardContent>
          <LinkButton href={`/enseignant/cours/${id}/parametres/export`} variant="outline" prefetch={false}>
            <Download className="size-4" aria-hidden="true" /> Exporter en JSON
          </LinkButton>
        </CardContent>
      </Card>
      <DangerZone courseId={id} title={course.title} status={course.status} />
    </div>
  );
}
