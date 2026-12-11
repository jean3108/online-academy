import { ArrowRight, BookOpen, Code2, Sparkles } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Page d'accueil provisoire (la vraie page d'accueil sera réalisée ultérieurement). */
export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-2xl">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium">
          <Sparkles aria-hidden="true" className="size-4 text-primary" /> Formation en informatique
        </p>
        <h1 className="font-display text-4xl font-bold sm:text-6xl">Apprenez l&apos;informatique, à votre rythme.</h1>
        <p className="mt-5 text-lg text-muted">Des parcours guidés, des cours interactifs, des quiz et des exercices de code pour progresser pas à pas.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/parcours" size="lg">
            Découvrir les parcours <ArrowRight aria-hidden="true" className="size-4" />
          </LinkButton>
          <LinkButton href="/cours" variant="outline" size="lg">
            Parcourir les cours
          </LinkButton>
        </div>
      </div>
      <div className="mt-16 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <BookOpen aria-hidden="true" className="size-6 text-primary" />
            <CardTitle>Des parcours structurés</CardTitle>
            <CardDescription>Des cursus complets, composés de cours, de modules et de leçons.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Code2 aria-hidden="true" className="size-6 text-primary" />
            <CardTitle>Pratiquer pour retenir</CardTitle>
            <CardDescription>Exercices de code, quiz et révisions espacées dans chaque leçon.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
