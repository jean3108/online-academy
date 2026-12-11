import type { Metadata } from "next";
import Link from "next/link";
import { Brain } from "lucide-react";
import { ReviewSession } from "@/components/learning/review-session";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth";
import { loadDueCards } from "@/lib/learning/revisions";

export const metadata: Metadata = { title: "Révisions" };

export default async function RevisionsPage() {
  const user = await requireUser("/revisions");
  const { cards, total } = await loadDueCards(user.id, 30);
  return (
    <>
      <PageHeader title="Révisions" description="La répétition espacée : revoyez chaque carte juste avant de l'oublier. Évaluez-vous honnêtement, l'algorithme s'occupe du calendrier." />
      {cards.length === 0 ? (
        <EmptyState icon={<Brain />} title="Vous êtes à jour !" description="Aucune carte mémoire n'est due aujourd'hui. Les cartes des leçons que vous ouvrez rejoignent automatiquement vos révisions." action={<Link href="/mes-cours" className={buttonVariants()}>Continuer mes cours</Link>} />
      ) : (
        <div className="mx-auto max-w-2xl">
          <ReviewSession cards={cards} total={total} />
        </div>
      )}
    </>
  );
}
