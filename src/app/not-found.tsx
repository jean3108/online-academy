import { Compass } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";

export default function NotFound() {
  return (
    <main id="contenu" className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Compass className="size-8" />
      </span>
      <p className="font-mono text-sm text-muted">Erreur 404</p>
      <h1 className="font-display text-4xl font-bold">Cette page est introuvable</h1>
      <p className="text-muted">Le lien est peut-être incorrect, ou la page a été déplacée. Pas de panique : reprenons depuis un point de départ sûr.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <LinkButton href="/">Retour à l&apos;accueil</LinkButton>
        <LinkButton href="/cours" variant="outline">
          Voir les cours
        </LinkButton>
      </div>
    </main>
  );
}
