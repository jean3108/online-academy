"use client";
import * as React from "react";
import { ImageOff, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { safeHttpUrl } from "./url-safety";

export function ImageBlock({ src, alt, caption }: { src: string; alt: string; caption?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const safe = safeHttpUrl(src, { allowRelative: true });

  if (!safe || failed) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-border-strong bg-subtle p-4 text-sm text-muted" role="note">
        <ImageOff aria-hidden="true" className="size-5 shrink-0" />
        <span>{alt ? `Image indisponible : ${alt}` : "Cette image n'a pas pu être chargée."}</span>
      </div>
    );
  }
  return (
    <figure className="my-0">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label={`Agrandir l'image${alt ? ` : ${alt}` : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={safe} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className="mx-auto h-auto max-h-[32rem] w-auto max-w-full object-contain" />
        <span aria-hidden="true" className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-full bg-surface/90 text-fg opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <ZoomIn className="size-4" />
        </span>
      </button>
      {caption ? <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption> : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl bg-surface p-3">
          <DialogTitle className="sr-only">{alt || "Image agrandie"}</DialogTitle>
          <DialogDescription className="sr-only">Image en grand format. Appuyez sur Échap pour fermer.</DialogDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={safe} alt={alt} className="mx-auto h-auto max-h-[80dvh] w-auto max-w-full object-contain" />
        </DialogContent>
      </Dialog>
    </figure>
  );
}
