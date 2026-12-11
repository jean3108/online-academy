import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { loadEnrolledCourses, loadPracticeHistory, loadWeakPoints } from "@/lib/ai/practice";
import { getProviderInfo } from "@/lib/ai/providers";
import { requireUser } from "@/lib/auth";
import { formatRelative, pluralize } from "@/lib/utils";
import { PracticeClient } from "./_components/practice-client";

export const metadata: Metadata = { title: "Entraînement" };

export default async function PracticePage() {
  const user = await requireUser("/entrainement");
  const [courses, weak, history] = await Promise.all([loadEnrolledCourses(user.id), loadWeakPoints(user.id), loadPracticeHistory(user.id)]);
  const provider = getProviderInfo();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader title="Entraînement" description="Un quiz sur mesure, généré à la volée : choisissez un cours, le nombre de questions et la difficulté." />
      {courses.length === 0 ? (
        <EmptyState
          icon={<Dumbbell />}
          title="Aucun cours suivi pour l'instant"
          description="Inscrivez-vous à un cours pour vous entraîner dessus."
          action={<LinkButton href="/cours">Parcourir les cours</LinkButton>}
        />
      ) : (
        <>
          <PracticeClient
            courses={courses.map((c) => ({ id: c.id, title: c.title, emoji: c.emoji }))}
            weakCount={weak.length}
            provider={{ label: provider.label, real: provider.real }}
          />
          {history.length > 0 ? (
            <section aria-labelledby="hist" className="mt-12">
              <h2 id="hist" className="mb-4 font-display text-xl font-semibold">
                Vos derniers entraînements
              </h2>
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {history.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                    <span className="font-medium">{h.courseTitle ?? "Cours"}</span>
                    <span className="text-muted">
                      {pluralize(h.questionCount, "question")} · {h.target === "weak" ? "points faibles" : h.difficulty}
                    </span>
                    <span className="text-xs text-faint">{formatRelative(h.createdAt)}</span>
                    <span className="ml-auto">
                      {h.score === null ? <Badge variant="neutral">Non terminé</Badge> : <Badge variant={h.passed ? "success" : "warning"}>{Math.round(h.score)} %</Badge>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <p className="mt-8 text-sm text-muted">
            Pour progresser sur la durée, pensez aussi aux <Link className="underline" href="/revisions">révisions espacées</Link>.
          </p>
        </>
      )}
    </div>
  );
}
