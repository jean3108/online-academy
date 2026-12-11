import { Markdown } from "@/components/markdown";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, CheckCircle2, Clock, GraduationCap, Layers, Users } from "lucide-react";
import { CourseSyllabus } from "@/components/catalog/course-syllabus";
import { EnrollButton } from "@/components/catalog/enroll-button";
import { FaqList } from "@/components/catalog/faq-list";
import { JsonLd } from "@/components/catalog/json-ld";
import { LevelBadge } from "@/components/catalog/level-badge";
import { ProgramCard } from "@/components/catalog/program-card";
import { RatingStars } from "@/components/catalog/rating-stars";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LinkButton } from "@/components/ui/link-button";
import { Progress } from "@/components/ui/progress";
import { getAppUrl } from "@/lib/auth/app-url";
import { enrollInCourseAction } from "@/lib/catalog/actions";
import { formatHours, plural } from "@/lib/catalog/format";
import { getCourseBySlug, getEnrollmentState } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";
import { safeImageUrl } from "@/lib/theme/brand";
import { formatDate, formatDuration, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ parcours?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Cours introuvable", robots: { index: false } };
  const description = (course.subtitle ?? course.description ?? `Cours d'informatique : ${course.title}`).replace(/\s+/g, " ").slice(0, 160);
  return {
    title: course.title,
    description,
    alternates: { canonical: `/cours/${course.slug}` },
    openGraph: { title: course.title, description, type: "website", url: `/cours/${course.slug}` },
  };
}

export default async function CoursePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { parcours } = await searchParams;
  const viewer = await getCatalogViewer();
  const course = await getCourseBySlug(slug, viewer.opts);
  if (!course) notFound();

  const enrollment = viewer.user ? await getEnrollmentState(viewer.user.id, course.id) : null;
  const contextProgram = parcours ? course.programs.find((p) => p.id === parcours || p.slug === parcours) : undefined;
  const enroll = enrollInCourseAction.bind(null, course.id, contextProgram ? { programId: contextProgram.id } : {});
  const learnHref = enrollment?.lastLessonSlug ? `/apprendre/${course.slug}/${enrollment.lastLessonSlug}` : `/apprendre/${course.slug}`;
  const previews = course.modules.flatMap((m) => m.lessons).filter((l) => l.isPreview);

  const cta = enrollment ? (
    <div className="space-y-3">
      <Progress value={enrollment.progressPct} label="Votre progression" />
      <p className="text-sm text-muted">
        {enrollment.status === "completed" ? "Cours terminé" : `${enrollment.progressPct} % terminé`}
      </p>
      <LinkButton href={learnHref} size="lg" className="w-full">
        {enrollment.progressPct > 0 ? "Continuer le cours" : "Commencer le cours"}
      </LinkButton>
    </div>
  ) : (
    <div className="space-y-3">
      <EnrollButton action={enroll} size="lg" className="w-full">
        S&apos;inscrire gratuitement
      </EnrollButton>
      {!viewer.user ? <p className="text-xs text-muted">Vous serez invité à créer un compte ou à vous connecter.</p> : null}
      {previews[0] ? (
        <LinkButton href={`/cours/${course.slug}/apercu/${previews[0].slug}`} variant="outline" className="w-full">
          Essayer une leçon gratuite
        </LinkButton>
      ) : null}
    </div>
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description ?? course.subtitle ?? course.title,
    url: `${getAppUrl()}/cours/${course.slug}`,
    inLanguage: "fr",
    educationalLevel: course.level,
    provider: { "@type": "Organization", name: "Online Academy", url: getAppUrl() },
    ...(course.author ? { author: { "@type": "Person", name: course.author.name } } : {}),
    ...(course.ratingAvg != null && course.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: course.ratingAvg, reviewCount: course.ratingCount, bestRating: 5, worstRating: 1 } } : {}),
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: course.totalMinutes > 0 ? `PT${Math.round(course.totalMinutes)}M` : undefined },
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR", category: "Free" },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <header className="border-b border-border bg-primary-soft/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-4">
            <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Cours", href: "/cours" }, { label: course.title }]} />
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={course.level} />
              {course.category ? <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium ring-1 ring-border">{course.category}</span> : null}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              <span aria-hidden="true">{course.emoji ? `${course.emoji} ` : ""}</span>
              {course.title}
            </h1>
            {course.subtitle ? <p className="max-w-2xl text-lg text-muted">{course.subtitle}</p> : null}
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <li>
                <RatingStars rating={course.ratingAvg} count={course.ratingCount} />
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Users aria-hidden="true" className="size-4" /> {formatNumber(course.enrollmentCount)} {plural(course.enrollmentCount, "inscrit")}
              </li>
              {course.durationHours ? (
                <li className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="size-4" /> {formatHours(course.durationHours)}
                </li>
              ) : null}
              <li className="inline-flex items-center gap-1.5">
                <BookOpen aria-hidden="true" className="size-4" /> {course.lessonCount} {plural(course.lessonCount, "leçon")}
              </li>
            </ul>
            {course.author ? (
              <p className="text-sm text-muted">
                Par <span className="font-medium text-fg">{course.author.name}</span>
                {course.publishedAt ? ` · publié le ${formatDate(course.publishedAt)}` : ""}
                {` · mis à jour le ${formatDate(course.updatedAt)}`}
              </p>
            ) : null}
          </div>
          <aside aria-label="Inscription" className="hidden self-start rounded-lg border border-border bg-surface p-5 shadow-md lg:block">
            {cta}
          </aside>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 pb-28 sm:px-6 lg:pb-10">
        <div className="max-w-3xl space-y-12">
          {course.description ? (
            <section aria-labelledby="presentation">
              <h2 id="presentation" className="mb-3 font-display text-2xl font-bold">
                Présentation
              </h2>
              <Markdown className="text-muted">{course.description}</Markdown>
            </section>
          ) : null}

          {course.objectives.length > 0 ? (
            <section aria-labelledby="objectifs">
              <h2 id="objectifs" className="mb-3 font-display text-2xl font-bold">
                Ce que vous allez apprendre
              </h2>
              <ul className="grid gap-2 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
                {course.objectives.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /> {o}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {course.prerequisites.length > 0 ? (
            <section aria-labelledby="prerequis">
              <h2 id="prerequis" className="mb-3 font-display text-2xl font-bold">
                Prérequis
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-muted">
                {course.prerequisites.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="programme">
            <h2 id="programme" className="mb-1 font-display text-2xl font-bold">
              Programme détaillé
            </h2>
            <p className="mb-4 text-sm text-muted">
              {course.modules.length} {plural(course.modules.length, "module")} · {course.lessonCount} {plural(course.lessonCount, "leçon")}
              {course.totalMinutes > 0 ? ` · ${formatDuration(course.totalMinutes)} de contenu` : ""}
            </p>
            <CourseSyllabus courseSlug={course.slug} modules={course.modules} />
          </section>

          {course.faqs.length > 0 ? (
            <section aria-labelledby="faq-cours">
              <h2 id="faq-cours" className="mb-3 font-display text-2xl font-bold">
                Questions sur ce cours
              </h2>
              <FaqList items={course.faqs} />
            </section>
          ) : null}

          <section aria-labelledby="avis">
            <h2 id="avis" className="mb-3 font-display text-2xl font-bold">
              Avis des étudiants
            </h2>
            {course.reviews.length === 0 ? (
              <p className="text-muted">Ce cours n&apos;a pas encore reçu d&apos;avis. Les étudiants inscrits peuvent donner le leur une fois le cours entamé.</p>
            ) : (
              <ul className="space-y-4">
                {course.reviews.map((r) => (
                  <li key={r.id} className="rounded-lg border border-border bg-surface p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar name={r.userName} size="sm" />
                      <span className="font-medium">{r.userName}</span>
                      <RatingStars rating={r.rating} count={1} showValue={false} />
                      <time className="text-xs text-muted" dateTime={r.createdAt.toISOString()}>
                        {formatDate(r.createdAt)}
                      </time>
                    </div>
                    {r.comment ? <p className="mt-2 whitespace-pre-line text-sm text-muted">{r.comment}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {course.author ? (
            <section aria-labelledby="enseignant">
              <h2 id="enseignant" className="mb-3 font-display text-2xl font-bold">
                Votre enseignant
              </h2>
              <div className="flex gap-4 rounded-lg border border-border bg-surface p-5">
                <Avatar name={course.author.name} src={safeImageUrl(course.author.avatarUrl)} size="lg" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{course.author.name}</p>
                  {course.author.headline ? <p className="text-sm text-muted">{course.author.headline}</p> : null}
                  {course.author.bio ? <p className="mt-2 whitespace-pre-line text-sm text-muted">{course.author.bio}</p> : null}
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {course.programs.length > 0 ? (
          <section aria-labelledby="parcours-cours">
            <h2 id="parcours-cours" className="mb-4 flex items-center gap-2 font-display text-2xl font-bold">
              <Layers aria-hidden="true" className="size-6 text-primary" /> Ce cours fait partie de {plural(course.programs.length, "ce parcours", "ces parcours")}
            </h2>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {course.programs.map((p) => (
                <li key={p.id}>
                  <ProgramCard program={p} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className="text-sm text-muted">
          <GraduationCap aria-hidden="true" className="mr-1 inline size-4" />
          Une question avant de vous inscrire ? Consultez la <Link href="/faq" className="text-primary underline-offset-2 hover:underline">FAQ du site</Link>.
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 p-3 shadow-lg backdrop-blur lg:hidden">
        <div className="mx-auto max-w-md">
          {enrollment ? (
            cta
          ) : (
            <EnrollButton action={enroll} size="lg" className="w-full">
              S&apos;inscrire gratuitement
            </EnrollButton>
          )}
        </div>
      </div>
    </>
  );
}
