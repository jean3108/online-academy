import { Markdown } from "@/components/markdown";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, CheckCircle2, Clock, Layers, Target } from "lucide-react";
import { EnrollButton } from "@/components/catalog/enroll-button";
import { JsonLd } from "@/components/catalog/json-ld";
import { LevelBadge } from "@/components/catalog/level-badge";
import { PrivatePreviewBanner } from "@/components/catalog/private-banner";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Progress } from "@/components/ui/progress";
import { getAppUrl } from "@/lib/auth/app-url";
import { enrollInProgramAction } from "@/lib/catalog/actions";
import { formatHours, plural } from "@/lib/catalog/format";
import { getEnrollmentMap, getProgramBySlug, isEnrolledInProgram } from "@/lib/catalog/queries";
import { getCatalogViewer } from "@/lib/catalog/viewer";


export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ inscription?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return { title: "Parcours introuvable", robots: { index: false } };
  const description = (program.subtitle ?? program.description ?? `Parcours de formation : ${program.title}`).replace(/\s+/g, " ").slice(0, 160);
  return { title: program.title, description, alternates: { canonical: `/parcours/${program.slug}` } };
}

export default async function ProgramPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { inscription } = await searchParams;
  const viewer = await getCatalogViewer();
  const program = await getProgramBySlug(slug, viewer.opts);
  if (!program) notFound();

  const items = program.groups.flatMap((g) => g.items);
  const [enrolled, progress] = viewer.user
    ? await Promise.all([isEnrolledInProgram(viewer.user.id, program.id), getEnrollmentMap(viewer.user.id, items.map((i) => i.course.id))])
    : [false, new Map()];
  const overall = items.length ? Math.round(items.reduce((sum, i) => sum + (progress.get(i.course.id)?.progressPct ?? 0), 0) / items.length) : 0;
  const isPrivate = Boolean(program.school && !program.school.isPublic);
  const enroll = enrollInProgramAction.bind(null, program.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: program.title,
    description: program.description ?? program.subtitle ?? program.title,
    url: `${getAppUrl()}/parcours/${program.slug}`,
    inLanguage: "fr",
    provider: { "@type": "Organization", name: "Online Academy", url: getAppUrl() },
    hasPart: items.map((i) => ({ "@type": "Course", name: i.course.title, url: `${getAppUrl()}/cours/${i.course.slug}` })),
  };

  return (
    <>
      {isPrivate ? <PrivatePreviewBanner>le parcours de cette école n&apos;est pas public ; vous le voyez parce que vous êtes enseignant ou administrateur.</PrivatePreviewBanner> : null}
      {!isPrivate ? <JsonLd data={jsonLd} /> : null}
      <header className="border-b border-border bg-primary-soft/50">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Parcours", href: "/parcours" }, { label: program.title }]} />
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={program.level} />
            {program.school ? (
              <Link href={`/ecoles/${program.school.slug}`}>
                <Badge variant="outline">{program.school.name}</Badge>
              </Link>
            ) : null}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span aria-hidden="true">{program.emoji ? `${program.emoji} ` : ""}</span>
            {program.title}
          </h1>
          {program.subtitle ? <p className="max-w-2xl text-lg text-muted">{program.subtitle}</p> : null}
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <li className="inline-flex items-center gap-1.5">
              <Layers aria-hidden="true" className="size-4" /> {program.courseCount} {plural(program.courseCount, "cours", "cours")}
            </li>
            {program.totalHours > 0 ? (
              <li className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-4" /> {formatHours(program.totalHours)} au total
              </li>
            ) : null}
            {program.officialTitle ? (
              <li className="inline-flex items-center gap-1.5">
                <Award aria-hidden="true" className="size-4" /> Intitulé visé : <span className="font-medium text-fg">{program.officialTitle}</span>
              </li>
            ) : null}
          </ul>
          <div className="max-w-md pt-2">
            {enrolled ? (
              <div className="space-y-2">
                <Progress value={overall} label="Progression dans le parcours" />
                <p className="text-sm text-muted">Vous êtes inscrit(e) · {overall} % du parcours terminé</p>
              </div>
            ) : (
              <EnrollButton action={enroll} size="lg">
                S&apos;inscrire au parcours
              </EnrollButton>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
        {inscription === "ok" ? (
          <Alert variant="success" title="Inscription confirmée">
            Vous êtes inscrit(e) au parcours et à ses cours. Choisissez un cours ci-dessous pour commencer.
          </Alert>
        ) : null}

        {program.school ? (
          <p className="rounded-md border border-border bg-subtle p-3 text-sm text-muted">
            Parcours aligné sur le programme public de l&apos;établissement. Online Academy est indépendant et n&apos;est pas affilié à cet établissement.
          </p>
        ) : null}

        {program.description ? <Markdown className="max-w-3xl text-muted">{program.description}</Markdown> : null}

        {program.outcomes.length > 0 ? (
          <section aria-labelledby="competences">
            <h2 id="competences" className="mb-3 flex items-center gap-2 font-display text-2xl font-bold">
              <Target aria-hidden="true" className="size-6 text-primary" /> Compétences visées
            </h2>
            <ul className="grid gap-2 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
              {program.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /> {o}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="contenu-parcours">
          <h2 id="contenu-parcours" className="mb-4 font-display text-2xl font-bold">
            Contenu du parcours
          </h2>
          {program.groups.length === 0 ? (
            <p className="text-muted">Les cours de ce parcours seront publiés prochainement.</p>
          ) : (
            <div className="space-y-8">
              {program.groups.map((g, gi) => (
                <section key={g.label ?? `g${gi}`} aria-label={g.label ?? "Cours"}>
                  {g.label ? <h3 className="mb-3 font-display text-lg font-semibold">{g.label}</h3> : null}
                  <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                    {g.items.map((item) => {
                      const p = progress.get(item.course.id);
                      return (
                        <li key={item.course.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-2xl">
                            {item.course.emoji ?? "💻"}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            {item.labelOverride ? <p className="text-sm font-medium text-muted">{item.labelOverride}</p> : null}
                            <h4 className="font-display text-lg font-semibold">
                              <Link href={`/cours/${item.course.slug}?parcours=${program.id}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                                {item.course.title}
                              </Link>
                            </h4>
                            {item.course.subtitle ? <p className="text-sm text-muted">{item.course.subtitle}</p> : null}
                            {item.note ? <p className="text-sm text-muted">{item.note}</p> : null}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <LevelBadge level={item.course.level} />
                              {!item.isRequired ? <Badge variant="neutral">Optionnel</Badge> : null}
                              {item.course.durationHours ? <span className="text-xs text-muted">{formatHours(item.course.durationHours)}</span> : null}
                              <span className="text-xs text-muted">
                                {item.course.lessonCount} {plural(item.course.lessonCount, "leçon")}
                              </span>
                            </div>
                          </div>
                          {p ? (
                            <div className="w-full sm:w-40">
                              <Progress value={p.progressPct} size="sm" label={`Progression dans ${item.course.title}`} />
                              <p className="mt-1 text-xs text-muted">{p.progressPct} %</p>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
