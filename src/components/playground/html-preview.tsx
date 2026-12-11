"use client";
import * as React from "react";
import { buildPreviewDocument } from "./runner";

/**
 * Aperçu HTML/CSS/JS dans une iframe `sandbox="allow-scripts"` SANS `allow-same-origin` :
 * le code de l'étudiant s'exécute dans une origine opaque (pas d'accès aux cookies, au stockage ni au DOM de l'application).
 */
export function HtmlPreview({ html, title = "Aperçu du résultat", className }: { html: string; title?: string; className?: string }) {
  const doc = React.useMemo(() => buildPreviewDocument(html), [html]);
  return (
    <iframe
      title={title}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      loading="lazy"
      srcDoc={doc}
      className={className ?? "h-72 w-full rounded-md border border-border bg-white"}
    />
  );
}
