"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BLOCK_LABELS, type BlockType } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";
import { BLOCK_GROUPS, BLOCK_HINTS } from "./block-defaults";

/** Menu « Ajouter un bloc » : tous les types de `BLOCK_LABELS`, regroupés. */
export function AddBlockMenu({ onPick, variant = "button", label = "Ajouter un bloc", position }: { onPick: (type: BlockType) => void; variant?: "button" | "inline"; label?: string; position?: number }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {variant === "button" ? (
          <Button variant="outline">
            <Plus className="size-4" aria-hidden="true" /> {label}
          </Button>
        ) : (
          <button
            type="button"
            aria-label={position !== undefined ? `Insérer un bloc en position ${position}` : label}
            className={cn(
              "group relative flex h-5 w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-ring",
              "before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-transparent hover:before:bg-border-strong focus-visible:before:bg-border-strong",
            )}
          >
            <span className="relative z-10 inline-flex size-5 items-center justify-center rounded-full border border-border-strong bg-surface text-muted opacity-60 group-hover:border-primary group-hover:text-primary group-hover:opacity-100 group-focus-visible:opacity-100">
              <Plus className="size-3.5" aria-hidden="true" />
            </span>
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(34rem,calc(100vw-1rem))] max-h-[70vh] overflow-y-auto p-3">
        {BLOCK_GROUPS.map((g) => (
          <div key={g.title} className="mb-3 last:mb-0">
            <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-muted">{g.title}</p>
            <ul className="grid gap-1 sm:grid-cols-2">
              {g.types.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onPick(t);
                    }}
                    className="flex w-full flex-col rounded-md px-2.5 py-2 text-left hover:bg-subtle focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="text-sm font-medium">{BLOCK_LABELS[t]}</span>
                    <span className="text-xs text-muted">{BLOCK_HINTS[t]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
