import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  /** Page courante (à partir de 1). */
  page: number;
  pageCount: number;
  /** Construit l'URL d'une page : `(p) => \`/cours?page=${p}\``. */
  hrefFor: (page: number) => string;
  className?: string;
}

function pageList(page: number, count: number): (number | "…")[] {
  const set = new Set([1, count, page, page - 1, page + 1]);
  const pages = [...set].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

const item = "inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Pagination par liens (utilisable dans un Server Component). Rien n'est affiché s'il n'y a qu'une page. */
export function Pagination({ page, pageCount, hrefFor, className }: PaginationProps) {
  if (pageCount <= 1) return null;
  const current = Math.min(Math.max(1, page), pageCount);
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}>
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} rel="prev" className={cn(item, "gap-1 border-border-strong bg-surface hover:bg-subtle")}>
          <ChevronLeft aria-hidden="true" className="size-4" /> Précédent
        </Link>
      ) : null}
      {pageList(current, pageCount).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-label={`Page ${p}`}
            aria-current={p === current ? "page" : undefined}
            className={cn(item, p === current ? "border-primary bg-primary text-primary-fg" : "border-border-strong bg-surface hover:bg-subtle")}
          >
            {p}
          </Link>
        ),
      )}
      {current < pageCount ? (
        <Link href={hrefFor(current + 1)} rel="next" className={cn(item, "gap-1 border-border-strong bg-surface hover:bg-subtle")}>
          Suivant <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
