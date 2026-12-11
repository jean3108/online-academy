import { ChevronDown } from "lucide-react";
import { Markdown } from "@/components/markdown";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/** Liste de questions repliables (éléments <details> natifs : accessibles sans JavaScript). */
export async function FaqList({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={className}>
      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
        {items.map((item) => (
          <li key={item.id}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-medium hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-5 pb-5 text-muted">
                <Markdown>{item.answer}</Markdown>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
