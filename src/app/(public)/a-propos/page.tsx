import { plural } from "@/lib/catalog/format";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { getHomeData } from "@/lib/catalog/queries";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "À propos",
  description: "Online Academy : une plateforme de formation en informatique centrée sur la pratique, indépendante des établissements dont elle reprend les programmes publics.",
  alternates: { canonical: "/a-propos" },
};

export default async function AboutPage() {
  const { stats } = await getHomeData();
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">À propos d&apos;Online Academy</h1>
        <p className="text-lg text-muted">Apprendre l&apos;informatique en la pratiquant, à son rythme, avec un parcours clair.</p>
      </header>

      <section aria-labelledby="mission" className="space-y-3">
        <h2 id="mission" className="font-display text-2xl font-bold">Notre approche</h2>
        <p className="text-muted">
          Online Academy est une plateforme de formation en ligne en informatique. Chaque leçon mêle explications, exemples, quiz et exercices de code
          exécutés directement dans le navigateur (Python, SQL, JavaScript), avec une correction immédiate.
        </p>
        <p className="text-muted">
          Les cours sont regroupés en parcours alignés sur les référentiels officiels (BUT Informatique, BTS SIO, titres professionnels, spécialité NSI) afin de
          suivre un programme complet ou de combler une lacune précise.
        </p>
      </section>

      <section aria-labelledby="independance" className="space-y-3">
        <h2 id="independance" className="font-display text-2xl font-bold">Indépendance vis-à-vis des établissements</h2>
        <p className="text-muted">
          Certains parcours reprennent la structure du programme public d&apos;un établissement. Online Academy est indépendant et n&apos;est affilié à aucun de ces
          établissements : nous n&apos;utilisons ni leur logo officiel ni leur marque, et ne délivrons pas leurs diplômes. Les certificats Online Academy attestent
          uniquement du suivi et de la réussite d&apos;un cours ou d&apos;un parcours de la plateforme.
        </p>
      </section>

      <section aria-labelledby="enseignants" className="space-y-3">
        <h2 id="enseignants" className="font-display text-2xl font-bold">Pour les enseignants et les écoles</h2>
        <p className="text-muted">
          Les enseignants créent leurs cours avec un éditeur par blocs, génèrent des quiz avec l&apos;aide de l&apos;IA, ouvrent des classes et répondent aux questions
          des étudiants. Une école peut afficher le site à ses couleurs et regrouper les cours selon sa maquette de formation.
        </p>
      </section>

      <section aria-labelledby="chiffres" className="space-y-3">
        <h2 id="chiffres" className="font-display text-2xl font-bold">Le catalogue aujourd&apos;hui</h2>
        <p className="text-muted">
          {formatNumber(stats.courses)} {plural(stats.courses, "cours publié", "cours publiés")}, {formatNumber(stats.lessons)} {plural(stats.lessons, "leçon")},{" "}
          {formatNumber(stats.quizzes)} {plural(stats.quizzes, "quiz", "quiz")} et {formatNumber(stats.programs)} {plural(stats.programs, "parcours", "parcours")}.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/cours">
          Parcourir les cours <ArrowRight aria-hidden="true" className="size-4" />
        </LinkButton>
        <LinkButton href="/faq" variant="outline">
          Lire la FAQ
        </LinkButton>
      </div>
    </div>
  );
}
