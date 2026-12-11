"use client";
import * as React from "react";
import { Search } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  lessonScoped: boolean;
}

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** FAQ du cours et de la leçon avec recherche instantanée (insensible aux accents). */
export function FaqSearch({ items }: { items: FaqItem[] }) {
  const [q, setQ] = React.useState("");
  const term = norm(q.trim());
  const shown = term ? items.filter((i) => norm(`${i.question} ${i.answer}`).includes(term)) : items;
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Rechercher dans la FAQ"
          placeholder="Rechercher dans la FAQ…"
          className="h-10 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm placeholder:text-faint focus-visible:outline-2 focus-visible:outline-ring"
        />
      </div>
      <p role="status" aria-live="polite" className="text-xs text-muted">
        {shown.length} question{shown.length > 1 ? "s" : ""} affichée{shown.length > 1 ? "s" : ""}
      </p>
      {shown.length === 0 ? (
        <EmptyState title="Aucune réponse trouvée" description="Essayez d'autres mots, ou posez votre question dans l'onglet « Questions »." />
      ) : (
        <ul className="space-y-2">
          {shown.map((i) => (
            <li key={i.id}>
              <details className="group rounded-lg border border-border bg-surface px-4 py-3 open:shadow-sm" open={Boolean(term) && shown.length <= 3}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-medium focus-visible:outline-2 focus-visible:outline-ring">
                  <span>{i.question}</span>
                  {i.lessonScoped ? <Badge variant="primary">Cette leçon</Badge> : null}
                </summary>
                <div className="mt-3 border-t border-border pt-3">
                  <MarkdownClient>{i.answer}</MarkdownClient>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
