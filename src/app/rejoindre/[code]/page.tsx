import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { joinCohortAction } from "@/lib/learning/learner-actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Rejoindre une classe", robots: { index: false } };

export default async function JoinClassPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ erreur?: string }> }) {
  const { code } = await params;
  const { erreur } = await searchParams;
  const user = await requireUser(`/rejoindre/${code}`);
  const normalized = code.toUpperCase();
  const valid = /^[A-Z0-9]{4,24}$/.test(normalized);
  const [row] = valid
    ? await db
        .select({ cohort: s.cohorts, teacher: s.users.name, school: s.schools.name })
        .from(s.cohorts)
        .innerJoin(s.users, eq(s.users.id, s.cohorts.teacherId))
        .leftJoin(s.schools, eq(s.schools.id, s.cohorts.schoolId))
        .where(eq(s.cohorts.joinCode, normalized))
        .limit(1)
    : [];
  const open = row && !row.cohort.archivedAt;
  const already = open
    ? (await db.select({ u: s.cohortMembers.userId }).from(s.cohortMembers).where(and(eq(s.cohortMembers.cohortId, row.cohort.id), eq(s.cohortMembers.userId, user.id))).limit(1)).length > 0
    : false;

  async function join() {
    "use server";
    const res = await joinCohortAction(normalized);
    redirect(res.ok ? "/mes-classes" : `/rejoindre/${normalized}?erreur=1`);
  }

  return (
    <main id="contenu" className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-6 px-4 py-10">
      <Link href="/" aria-label="Online Academy, accueil" className="mx-auto">
        <Logo />
      </Link>
      <section className="space-y-4 rounded-lg border border-border bg-surface p-6 shadow-md" aria-labelledby="rejoindre-h">
        {open ? (
          <>
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft">
                <Users className="size-6" />
              </span>
              <div>
                <h1 id="rejoindre-h" className="font-display text-2xl font-bold">
                  Rejoindre « {row.cohort.name} »
                </h1>
                <p className="text-sm text-muted">
                  Classe de {row.teacher}
                  {row.school ? ` · ${row.school}` : ""}
                </p>
              </div>
            </div>
            {row.cohort.description ? <p className="text-sm">{row.cohort.description}</p> : null}
            {row.cohort.startsAt || row.cohort.endsAt ? (
              <p className="text-sm text-muted">
                {row.cohort.startsAt ? `Du ${formatDate(row.cohort.startsAt)}` : ""} {row.cohort.endsAt ? `au ${formatDate(row.cohort.endsAt)}` : ""}
              </p>
            ) : null}
            <p className="text-sm text-muted">En rejoignant la classe, vous êtes inscrit à ses cours et, si l&apos;école de la classe a une charte graphique, le site adopte ses couleurs.</p>
            {erreur ? <Alert variant="danger">La classe n&apos;a pas pu être rejointe. Réessayez ou demandez un nouveau code à votre enseignant.</Alert> : null}
            {already ? (
              <Alert variant="success">Vous êtes déjà membre de cette classe.</Alert>
            ) : null}
            <form action={join} className="flex flex-wrap gap-2">
              <Button type="submit" size="lg">
                {already ? "Mettre à jour mes inscriptions" : "Rejoindre la classe"}
              </Button>
              <Link href="/mes-classes" className={buttonVariants({ variant: "ghost", size: "lg" })}>
                Annuler
              </Link>
            </form>
          </>
        ) : (
          <>
            <h1 id="rejoindre-h" className="font-display text-2xl font-bold">
              Code de classe invalide
            </h1>
            <p className="text-muted">Ce code n&apos;existe pas ou la classe est archivée. Demandez un nouveau lien à votre enseignant.</p>
            <Link href="/tableau-de-bord" className={buttonVariants({ variant: "outline" })}>
              Retour au tableau de bord
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
