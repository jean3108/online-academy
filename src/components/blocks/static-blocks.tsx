import * as React from "react";
import { AlertTriangle, BookOpen, CheckCircle2, Download, FlaskConical, Info, Lightbulb, OctagonAlert, Pin, FileText } from "lucide-react";
import type { calloutVariants } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";
import { safeHttpUrl } from "./url-safety";

type Variant = (typeof calloutVariants)[number];

const VARIANTS: Record<Variant, { title: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: "true" }>; box: string; icon_: string }> = {
  info: { title: "Information", icon: Info, box: "border-info/40 bg-info-soft", icon_: "text-info" },
  tip: { title: "Astuce", icon: Lightbulb, box: "border-success/40 bg-success-soft", icon_: "text-success" },
  warning: { title: "Attention", icon: AlertTriangle, box: "border-warning/50 bg-warning-soft", icon_: "text-warning" },
  danger: { title: "Danger", icon: OctagonAlert, box: "border-danger/40 bg-danger-soft", icon_: "text-danger" },
  success: { title: "Réussite", icon: CheckCircle2, box: "border-success/40 bg-success-soft", icon_: "text-success" },
  definition: { title: "Définition", icon: BookOpen, box: "border-primary/40 bg-primary-soft", icon_: "text-primary" },
  example: { title: "Exemple", icon: FlaskConical, box: "border-accent/40 bg-accent-soft", icon_: "text-accent" },
  remember: { title: "À retenir", icon: Pin, box: "border-accent/50 bg-accent-soft", icon_: "text-accent" },
};

export function Callout({ variant, title, children }: { variant: Variant; title?: string; children: React.ReactNode }) {
  const v = VARIANTS[variant] ?? VARIANTS.info;
  const Icon = v.icon;
  const heading = title?.trim() || v.title;
  return (
    <aside className={cn("flex gap-3 rounded-lg border p-4", v.box)} aria-label={heading} data-variant={variant}>
      <Icon aria-hidden="true" className={cn("mt-1 size-5 shrink-0", v.icon_)} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-base font-semibold text-fg">{heading}</p>
        <div className="mt-1 text-fg">{children}</div>
      </div>
    </aside>
  );
}

export function FileBlock({ url, name, description }: { url: string; name: string; description?: string }) {
  const safe = safeHttpUrl(url, { allowRelative: true });
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 shadow-sm">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
        <FileText aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{name}</p>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </div>
      {safe ? (
        <a
          href={safe}
          download={name}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-border-strong bg-surface px-3 text-sm font-medium hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Download aria-hidden="true" className="size-4" /> Télécharger<span className="sr-only"> {name}</span>
        </a>
      ) : (
        <span className="text-sm text-muted">Lien indisponible</span>
      )}
    </div>
  );
}

export function AccordionBlock({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
      {items.map((item, i) => (
        <details key={i} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            {item.title}
            <span aria-hidden="true" className="text-lg leading-none text-muted transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="border-t border-border bg-bg px-4 py-3">{item.body}</div>
        </details>
      ))}
    </div>
  );
}
