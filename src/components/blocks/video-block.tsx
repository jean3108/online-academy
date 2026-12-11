"use client";
import * as React from "react";
import { Play, VideoOff } from "lucide-react";
import { parseVideoUrl } from "./url-safety";

/** Vidéo à chargement différé : aucune requête vers le fournisseur avant le clic (respect de la vie privée). */
export function VideoBlock({ url, title }: { url: string; title?: string }) {
  const [active, setActive] = React.useState(false);
  const source = React.useMemo(() => parseVideoUrl(url), [url]);
  const label = title || "Vidéo du cours";

  if (!source) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-border-strong bg-subtle p-4 text-sm text-muted" role="note">
        <VideoOff aria-hidden="true" className="size-5 shrink-0" />
        <span>Cette vidéo n&apos;a pas pu être affichée : adresse non reconnue ou non sécurisée.</span>
      </div>
    );
  }

  if (source.kind === "file") {
    return (
      <figure className="my-0">
        <video controls preload="metadata" className="aspect-video w-full rounded-lg bg-fg/90" aria-label={label}>
          <source src={source.url} />
          Votre navigateur ne sait pas lire cette vidéo. <a href={source.url}>Télécharger la vidéo</a>.
        </video>
        {title ? <figcaption className="mt-2 text-sm text-muted">{title}</figcaption> : null}
      </figure>
    );
  }

  return (
    <figure className="my-0">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-fg/90">
        {active ? (
          <iframe
            src={source.embedUrl}
            title={label}
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          />
        ) : (
          <button
            type="button"
            onClick={() => setActive(true)}
            className="group absolute inset-0 flex size-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary-soft to-surface-2 text-fg focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
          >
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-primary text-primary-fg shadow-md transition-transform group-hover:scale-105">
              <Play aria-hidden="true" className="size-7 translate-x-0.5" fill="currentColor" />
            </span>
            <span className="max-w-[85%] text-center font-display text-base font-semibold sm:text-lg">{label}</span>
            <span className="text-xs text-muted">Lire la vidéo ({source.label}) — chargée uniquement au clic</span>
          </button>
        )}
      </div>
      {title ? <figcaption className="mt-2 text-sm text-muted">{title}</figcaption> : null}
    </figure>
  );
}
