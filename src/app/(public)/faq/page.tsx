import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { FaqList } from "@/components/catalog/faq-list";
import { JsonLd } from "@/components/catalog/json-ld";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { listSiteFaqs } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Foire aux questions",
  description: "Réponses aux questions fréquentes sur Online Academy : inscription, cours, quiz, certificats, données personnelles.",
  alternates: { canonical: "/faq" },
};

/** Retire la syntaxe Markdown courante pour les données structurées (texte brut). */
function plain(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_>#]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function FaqPage() {
  const faqs = await listSiteFaqs();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {faqs.length > 0 ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: plain(f.answer) } })),
          }}
        />
      ) : null}
      <header className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Foire aux questions</h1>
        <p className="text-muted">Les réponses aux questions les plus fréquentes sur le fonctionnement du site.</p>
      </header>
      {faqs.length === 0 ? (
        <EmptyState
          icon={<HelpCircle />}
          title="La FAQ est en cours de rédaction"
          description="Les questions fréquentes seront publiées prochainement. En attendant, la page À propos présente le fonctionnement du site."
          action={<LinkButton href="/a-propos" variant="outline">À propos</LinkButton>}
        />
      ) : (
        <FaqList items={faqs} />
      )}
    </div>
  );
}
