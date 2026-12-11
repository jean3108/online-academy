import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Lock } from "lucide-react";
import { BlockRenderer } from "@/components/blocks";
import { EnrollButton } from "@/components/catalog/enroll-button";
import { Alert } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/link-button";
import { enrollInCourseAction } from "@/lib/catalog/actions";
import { getEnrollmentState, getPreviewLesson } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";
import { loadLessonRenderData } from "@/lib/learning/render-data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; lessonSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  const data = await getPreviewLesson(slug, lessonSlug);
  if (!data) return { title: "Leçon introuvable", robots: { index: false } };
  return {
    title: `${data.lesson.title} — aperçu gratuit`,
    description: data.lesson.summary ?? `Aperçu gratuit de la leçon « ${data.lesson.title} » du cours ${data.course.title}.`,
    alternates: { canonical: `/cours/${data.course.slug}/apercu/${data.lesson.slug}` },
  };
}

export default async function LessonPreviewPage({ params }: Props) {
  const { slug, lessonSlug } = await params;
  const data = await getPreviewLesson(slug, lessonSlug);
  if (!data) notFound();
  const { course, lesson, previews } = data;
  const viewer = await getCatalogViewer();
  const enrollment = viewer.user ? await getEnrollmentState(viewer.user.id, course.id) : null;

  // Aucune donnée utilisateur : l'aperçu ne mémorise ni tentatives ni progression.
  const context = { ...(await loadLessonRenderData(lesson, null, "learn")), mode: "preview" as const };
  const enroll = enrollInCourseAction.bind(null, course.id, {});

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumb
        items={[
          { label: "Cours", href: "/cours" },
          { label: course.title, href: `/cours/${course.slug}` },
          { label: lesson.title },
        ]}
        className="mb-4"
      />
      <Alert variant="info" title="Aperçu gratuit" className="mb-6">
        <Eye aria-hidden="true" className="mr-1 inline size-4" /> Cette leçon est ouverte à tous. Votre progression n&apos;est enregistrée qu&apos;une fois inscrit au cours.
      </Alert>
      <h1 className="mb-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
      <BlockRenderer blocks={lesson.blocks} context={context} />

      {previews.length > 1 ? (
        <nav aria-label="Autres leçons en aperçu" className="mt-10">
          <h2 className="mb-2 font-display text-lg font-semibold">Autres leçons en aperçu gratuit</h2>
          <ul className="space-y-1">
            {previews
              .filter((p) => p.slug !== lesson.slug)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={`/cours/${course.slug}/apercu/${p.slug}`} className="text-primary underline-offset-2 hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      ) : null}

      <aside aria-labelledby="inscription" className="mt-12 rounded-xl border border-border bg-primary-soft p-6 text-center sm:p-8">
        <Lock aria-hidden="true" className="mx-auto mb-2 size-6 text-primary" />
        <h2 id="inscription" className="font-display text-2xl font-bold">
          {enrollment ? "Poursuivez votre formation" : "Envie de la suite ?"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-muted">
          {enrollment
            ? `Vous êtes déjà inscrit à « ${course.title} ».`
            : `Inscrivez-vous gratuitement à « ${course.title} » pour accéder à toutes les leçons, aux exercices corrigés et au certificat.`}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {enrollment ? (
            <LinkButton href={`/apprendre/${course.slug}`} size="lg">
              Continuer le cours
            </LinkButton>
          ) : (
            <EnrollButton action={enroll} size="lg">
              S&apos;inscrire au cours
            </EnrollButton>
          )}
          <LinkButton href={`/cours/${course.slug}`} variant="outline" size="lg">
            Voir le programme
          </LinkButton>
        </div>
      </aside>
    </div>
  );
}
