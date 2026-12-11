import { plural } from "@/lib/catalog/format";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BookOpenCheck, Brain, CheckCircle2, ClipboardCheck, Code2, GraduationCap, MessageCircleQuestion, Palette, Route, Search, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/catalog/course-card";
import { FaqList } from "@/components/catalog/faq-list";
import { HomeDemo } from "@/components/catalog/home-demo";
import { ProgramCard } from "@/components/catalog/program-card";
import { LinkButton } from "@/components/ui/link-button";
import { getHomeData } from "@/lib/catalog/queries";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apprendre l'informatique par la pratique",
  description:
    "Des parcours alignés sur les référentiels officiels (BUT, BTS SIO, titres professionnels, NSI), des cours interactifs, des quiz et des exercices de code auto-corrigés.",
  alternates: { canonical: "/" },
};

const REFERENTIELS = ["BUT Informatique", "BTS SIO", "Titres professionnels", "NSI (lycée)"];

const STEPS = [
  { icon: Search, title: "Choisissez votre voie", text: "Un parcours aligné sur un référentiel, ou un cours isolé pour combler une lacune précise." },
  { icon: Code2, title: "Pratiquez dès la première leçon", text: "Lisez, puis codez dans le navigateur : Python, SQL et JavaScript s'exécutent sans rien installer." },
  { icon: Award, title: "Validez et obtenez un certificat", text: "Quiz notés, exercices corrigés automatiquement, puis certificat vérifiable en ligne." },
];

const FEATURES = [
  { icon: ClipboardCheck, title: "Quiz variés", text: "Sept types de questions, correction détaillée et nouvelles tentatives pour consolider." },
  { icon: Code2, title: "Exercices auto-corrigés", text: "Votre code est exécuté et vérifié par des tests : vous savez tout de suite où vous en êtes." },
  { icon: MessageCircleQuestion, title: "Questions à l'enseignant", text: "Posez vos questions dans la leçon, en public ou en privé, et recevez une réponse de l'équipe." },
  { icon: Award, title: "Certificats", text: "Un certificat avec un code de vérification public à la fin de chaque cours ou parcours." },
  { icon: Brain, title: "Révisions espacées", text: "Des cartes mémoire qui reviennent au bon moment pour retenir durablement." },
  { icon: Route, title: "Parcours alignés", text: "Les cours sont regroupés comme dans les maquettes officielles pour suivre un programme complet." },
];

export default async function HomePage() {
  const data = await getHomeData();
  const { stats } = data;

  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-primary-soft/60 to-bg">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-medium shadow-sm ring-1 ring-border">
              <Sparkles aria-hidden="true" className="size-4 text-primary" /> Formation en informatique
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">Apprenez l&apos;informatique en la pratiquant.</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Des cours interactifs où l&apos;on code, on s&apos;exerce et on se corrige, regroupés en parcours alignés sur les référentiels officiels.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Référentiels couverts">
              {REFERENTIELS.map((r) => (
                <li key={r} className="rounded-full border border-border-strong bg-surface px-3 py-1 text-sm font-medium">
                  {r}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/parcours" size="lg">
                Découvrir les parcours <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
              <LinkButton href="/cours" variant="outline" size="lg">
                Parcourir les cours
              </LinkButton>
            </div>
          </div>
          <div aria-labelledby="demo-titre">
            <h2 id="demo-titre" className="mb-3 font-display text-lg font-semibold">
              Essayez tout de suite, sans compte
            </h2>
            <HomeDemo />
            <p className="mt-2 text-xs text-muted">Votre code s&apos;exécute dans votre navigateur ; rien n&apos;est envoyé à nos serveurs.</p>
          </div>
        </div>
      </section>

      <section aria-label="Le catalogue en chiffres" className="border-b border-border bg-surface">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:grid-cols-4 sm:px-6">
          {[
            { label: plural(stats.courses, "cours publié", "cours publiés"), value: stats.courses },
            { label: plural(stats.lessons, "leçon", "leçons"), value: stats.lessons },
            { label: plural(stats.quizzes, "quiz", "quiz"), value: stats.quizzes },
            { label: plural(stats.programs, "parcours", "parcours"), value: stats.programs },
          ].map((s) => (
            <div key={s.label}>
              <dd className="font-display text-3xl font-bold text-primary">{formatNumber(s.value)}</dd>
              <dt className="text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {data.featuredPrograms.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-labelledby="parcours-titre">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="parcours-titre" className="font-display text-2xl font-bold sm:text-3xl">
                Parcours à la une
              </h2>
              <p className="text-muted">Un programme complet, cours après cours, vers un intitulé officiel visé.</p>
            </div>
            <Link href="/parcours" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Tous les parcours <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.featuredPrograms.map((p) => (
              <li key={p.id}>
                <ProgramCard program={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.featuredCourses.length > 0 ? (
        <section className="border-y border-border bg-subtle" aria-labelledby="cours-titre">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="cours-titre" className="font-display text-2xl font-bold sm:text-3xl">
                  Cours à la une
                </h2>
                <p className="text-muted">Des cours à suivre à votre rythme, avec aperçu gratuit des premières leçons.</p>
              </div>
              <Link href="/cours" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Tout le catalogue <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.featuredCourses.map((c) => (
                <li key={c.id}>
                  <CourseCard course={c} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-labelledby="comment-titre">
        <h2 id="comment-titre" className="mb-8 text-center font-display text-2xl font-bold sm:text-3xl">
          Comment ça marche
        </h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-border bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-fg">
                  {i + 1}
                </span>
                <step.icon aria-hidden="true" className="size-6 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-subtle" aria-labelledby="fonctions-titre">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 id="fonctions-titre" className="mb-2 text-center font-display text-2xl font-bold sm:text-3xl">
            Tout pour apprendre vraiment
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-muted">Pas seulement des vidéos à regarder : chaque notion est suivie d&apos;une mise en pratique.</p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-lg border border-border bg-surface p-5">
                <span aria-hidden="true" className="mb-3 flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="font-display font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-labelledby="ecoles-titre">
        <div className="grid items-center gap-8 rounded-xl border border-border bg-primary-soft p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="ecoles-titre" className="font-display text-2xl font-bold sm:text-3xl">
              Enseignants et écoles : des cours à vos couleurs
            </h2>
            <p className="mt-3 text-muted">
              Créez vos cours et vos classes, suivez la progression de vos étudiants, répondez à leurs questions. Chaque école peut afficher le site à ses couleurs
              (thème, polices) et regrouper les cours selon sa propre maquette de formation.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {["Éditeur de cours par blocs, quiz et exercices", "Classes avec lien d'invitation et suivi", "Habillage aux couleurs de l'école"].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/ecoles">
                <Palette aria-hidden="true" className="size-4" /> Voir les écoles
              </LinkButton>
              <LinkButton href="/a-propos" variant="outline">
                En savoir plus
              </LinkButton>
            </div>
          </div>
          <div aria-hidden="true" className="flex items-center justify-center">
            <div className="grid w-full max-w-xs gap-3">
              <div className="flex items-center gap-3 rounded-lg bg-surface p-4 shadow-md">
                <GraduationCap className="size-8 text-primary" />
                <div className="space-y-1.5">
                  <div className="h-2.5 w-32 rounded-full bg-primary" />
                  <div className="h-2 w-24 rounded-full bg-border-strong" />
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-surface p-4 shadow-md">
                <BookOpenCheck className="size-8 text-accent" />
                <div className="space-y-1.5">
                  <div className="h-2.5 w-28 rounded-full bg-accent" />
                  <div className="h-2 w-20 rounded-full bg-border-strong" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {data.faqs.length > 0 ? (
        <section className="mx-auto max-w-3xl px-4 pb-14 sm:px-6" aria-labelledby="faq-titre">
          <h2 id="faq-titre" className="mb-6 text-center font-display text-2xl font-bold sm:text-3xl">
            Questions fréquentes
          </h2>
          <FaqList items={data.faqs} />
          <p className="mt-4 text-center">
            <Link href="/faq" className="text-sm font-medium text-primary hover:underline">
              Voir toute la FAQ
            </Link>
          </p>
        </section>
      ) : null}

      <section className="border-t border-border bg-primary text-primary-fg" aria-labelledby="cta-titre">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-14 text-center sm:px-6">
          <h2 id="cta-titre" className="font-display text-2xl font-bold sm:text-3xl">
            Prêt à écrire votre première ligne de code ?
          </h2>
          <p className="max-w-xl opacity-90">Créez un compte gratuit, choisissez un cours et commencez dès aujourd&apos;hui.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <LinkButton href="/inscription" variant="secondary" size="lg">
              Créer mon compte
            </LinkButton>
            <LinkButton href="/cours" variant="ghost" size="lg" className="text-primary-fg hover:bg-primary-hover hover:text-primary-fg">
              Explorer le catalogue
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
