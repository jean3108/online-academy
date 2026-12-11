"use client";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="contenu" role="alert" className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-danger-soft text-danger">
        <TriangleAlert className="size-8" />
      </span>
      <h1 className="font-display text-3xl font-bold">Une erreur est survenue</h1>
      <p className="text-muted">Nous n&apos;avons pas pu afficher cette page. Vous pouvez réessayer ; si le problème persiste, revenez un peu plus tard.</p>
      {error.digest ? <p className="font-mono text-xs text-faint">Référence : {error.digest}</p> : null}
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Réessayer</Button>
        <LinkButton href="/" variant="outline">
          Retour à l&apos;accueil
        </LinkButton>
      </div>
    </main>
  );
}
