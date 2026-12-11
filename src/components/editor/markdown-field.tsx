"use client";

import * as React from "react";
import { Bold, Code, Code2, Heading2, Italic, Link2, List, ListOrdered, Quote, Sigma } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Action {
  label: string;
  icon: React.ReactNode;
  /** Renvoie le nouveau texte et la sélection à restaurer. */
  apply: (selected: string) => { text: string; selectStart: number; selectEnd: number };
}

const wrap =
  (before: string, after: string, placeholder: string): Action["apply"] =>
  (sel) => {
    const inner = sel || placeholder;
    return { text: `${before}${inner}${after}`, selectStart: before.length, selectEnd: before.length + inner.length };
  };

const prefixLines =
  (prefix: (i: number) => string, placeholder: string): Action["apply"] =>
  (sel) => {
    const lines = (sel || placeholder).split("\n").map((l, i) => `${prefix(i)}${l}`);
    const text = lines.join("\n");
    return { text, selectStart: 0, selectEnd: text.length };
  };

const ACTIONS: Action[] = [
  { label: "Titre", icon: <Heading2 className="size-4" />, apply: prefixLines(() => "## ", "Titre de section") },
  { label: "Gras", icon: <Bold className="size-4" />, apply: wrap("**", "**", "texte en gras") },
  { label: "Italique", icon: <Italic className="size-4" />, apply: wrap("*", "*", "texte en italique") },
  { label: "Code en ligne", icon: <Code className="size-4" />, apply: wrap("`", "`", "code") },
  { label: "Bloc de code", icon: <Code2 className="size-4" />, apply: wrap("\n```python\n", "\n```\n", "print('Bonjour')") },
  { label: "Lien", icon: <Link2 className="size-4" />, apply: (sel) => ({ text: `[${sel || "texte du lien"}](https://)`, selectStart: sel ? sel.length + 3 : 15, selectEnd: sel ? sel.length + 11 : 23 }) },
  { label: "Liste à puces", icon: <List className="size-4" />, apply: prefixLines(() => "- ", "élément") },
  { label: "Liste numérotée", icon: <ListOrdered className="size-4" />, apply: prefixLines((i) => `${i + 1}. `, "élément") },
  { label: "Citation", icon: <Quote className="size-4" />, apply: prefixLines(() => "> ", "citation") },
  { label: "Formule mathématique", icon: <Sigma className="size-4" />, apply: wrap("$", "$", "x^2 + y^2") },
];

export interface MarkdownFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  rows?: number;
  placeholder?: string;
  /** Masque l'aperçu (formulaires compacts). */
  noPreview?: boolean;
  id?: string;
  className?: string;
  invalid?: boolean;
}

/** Éditeur Markdown : barre d'outils, aperçu en direct côte à côte (onglets sur mobile). */
export function MarkdownField({ value, onChange, label, rows = 10, placeholder, noPreview, id, className, invalid }: MarkdownFieldProps) {
  const autoId = React.useId();
  const fieldId = id ?? autoId;
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [mobileTab, setMobileTab] = React.useState<"edit" | "preview">("edit");

  const run = (action: Action) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const res = action.apply(value.slice(start, end));
    const next = value.slice(0, start) + res.text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + res.selectStart, start + res.selectEnd);
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === "b") {
      e.preventDefault();
      run(ACTIONS[1]);
    } else if (e.key === "i") {
      e.preventDefault();
      run(ACTIONS[2]);
    }
  };

  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={fieldId} className="text-sm font-medium">
          {label}
        </label>
        {noPreview ? null : (
          <div role="tablist" aria-label="Affichage" className="flex gap-1 text-xs lg:hidden">
            {(["edit", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={mobileTab === t}
                onClick={() => setMobileTab(t)}
                className={cn("rounded-md px-2.5 py-1 font-medium focus-visible:outline-2 focus-visible:outline-ring", mobileTab === t ? "bg-primary-soft text-fg" : "text-muted hover:bg-subtle")}
              >
                {t === "edit" ? "Écrire" : "Aperçu"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={cn("grid gap-3", !noPreview && "lg:grid-cols-2")}>
        <div className={cn("min-w-0", !noPreview && mobileTab === "preview" && "hidden lg:block")}>
          <div role="toolbar" aria-label={`Mise en forme : ${label}`} className="flex flex-wrap gap-0.5 rounded-t-md border border-b-0 border-border bg-subtle p-1">
            {ACTIONS.map((a) => (
              <Tooltip key={a.label} content={a.label}>
                <button
                  type="button"
                  aria-label={a.label}
                  onClick={() => run(a)}
                  className="inline-flex size-8 items-center justify-center rounded-sm text-muted hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {a.icon}
                </button>
              </Tooltip>
            ))}
          </div>
          <textarea
            ref={ref}
            id={fieldId}
            value={value}
            rows={rows}
            placeholder={placeholder}
            aria-invalid={invalid || undefined}
            spellCheck
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            className="block w-full resize-y rounded-b-md border border-border bg-surface px-3 py-2 font-mono text-sm leading-relaxed text-fg placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring"
          />
        </div>
        {noPreview ? null : (
          <div className={cn("min-w-0", mobileTab === "edit" && "hidden lg:block")}>
            <div className="mb-1.5 hidden text-xs font-medium text-muted lg:block lg:h-[2.75rem] lg:pt-2.5" aria-hidden="true">
              Aperçu
            </div>
            <div className="max-h-[32rem] min-h-24 overflow-auto rounded-md border border-border bg-surface-2 p-4" aria-live="polite" aria-label={`Aperçu : ${label}`}>
              {value.trim() ? <MarkdownClient>{value}</MarkdownClient> : <p className="text-sm text-faint">L&apos;aperçu apparaîtra ici.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
