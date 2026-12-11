"use client";
import * as React from "react";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { isTrustedEmbedHost, safeHttpUrl } from "./url-safety";

/**
 * Contenu externe en iframe sandbox. Seules les URL https:// d'une AUTRE origine que l'application sont acceptées ;
 * `allow-same-origin` n'est accordé qu'aux hébergeurs connus (le reste vit en origine opaque).
 */
export function EmbedBlock({ url, height, title }: { url: string; height?: number; title?: string }) {
  const [state, setState] = React.useState<{ src: string; trusted: boolean } | "refused" | "pending">("pending");

  React.useEffect(() => {
    const safe = safeHttpUrl(url, { httpsOnly: true });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dépend de window.location (inconnu côté serveur)
    if (!safe) return setState("refused");
    const parsed = new URL(safe);
    if (parsed.origin === window.location.origin) return setState("refused");
    setState({ src: safe, trusted: isTrustedEmbedHost(parsed.hostname) });
  }, [url]);

  if (state === "refused") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-border-strong bg-subtle p-4 text-sm text-muted" role="note">
        <ShieldAlert aria-hidden="true" className="size-5 shrink-0" />
        <span>Ce contenu intégré n&apos;est pas affiché : seules les adresses https:// externes sont autorisées.</span>
      </div>
    );
  }
  if (state === "pending") return <div className="h-64 animate-pulse rounded-lg bg-subtle" aria-hidden="true" />;
  const h = Math.min(Math.max(height ?? 420, 200), 900);
  return (
    <figure className="my-0">
      <iframe
        src={state.src}
        title={title || "Contenu intégré"}
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox={`allow-scripts allow-forms allow-popups allow-presentation${state.trusted ? " allow-same-origin" : ""}`}
        allow="fullscreen"
        allowFullScreen
        style={{ height: h }}
        className="w-full rounded-lg border border-border bg-surface"
      />
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
        {title ? <span>{title}</span> : null}
        <a href={state.src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline underline-offset-4">
          Ouvrir dans un nouvel onglet <ExternalLink aria-hidden="true" className="size-3.5" />
        </a>
      </figcaption>
    </figure>
  );
}
