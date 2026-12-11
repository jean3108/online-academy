import type * as React from "react";
import { cn } from "@/lib/utils";

const PLACEHOLDER = "à compléter";

/** Valeur d'un champ éditeur : affiche la valeur réelle ou un repli bien visible « à compléter ». */
export function LegalValue({ value }: { value?: string | null }) {
  if (value) return <>{value}</>;
  return <span className="rounded-sm bg-warning-soft px-1 font-medium text-warning">[{PLACEHOLDER}]</span>;
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="text-sm text-muted">Dernière mise à jour : {updated}</p>
      </header>
      <div className="space-y-8">{children}</div>
    </div>
  );
}

export function LegalSection({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  const id = title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return (
    <section aria-labelledby={id} className={cn("space-y-3 text-muted [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-fg", className)}>
      <h2 id={id} className="font-display text-xl font-semibold text-fg">
        {title}
      </h2>
      {children}
    </section>
  );
}
