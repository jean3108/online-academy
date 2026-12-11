"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CodeEditorLazy = dynamic(() => import("@/components/playground/code-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-28 w-full" />,
});

/** Éditeur de code (CodeMirror) avec libellé accessible. */
export function CodeField({
  label,
  value,
  onChange,
  language,
  minHeight = "8rem",
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  language: string;
  minHeight?: string;
  hint?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <CodeEditorLazy value={value} onChange={onChange} language={language} ariaLabel={label} minHeight={minHeight} maxHeight="26rem" />
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export const inputClass =
  "block w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring";

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  mono,
  maxLength,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: React.ReactNode;
  mono?: boolean;
  maxLength?: number;
  type?: string;
}) {
  const id = React.useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input id={id} type={type} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "h-10", mono && "font-mono")} aria-describedby={hint ? `${id}-h` : undefined} />
      {hint ? (
        <p id={`${id}-h`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AreaField({
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
  hint,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: React.ReactNode;
  mono?: boolean;
}) {
  const id = React.useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <textarea id={id} value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "resize-y leading-relaxed", mono && "font-mono")} aria-describedby={hint ? `${id}-h` : undefined} />
      {hint ? (
        <p id={`${id}-h`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  const id = React.useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputClass, "h-10")}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function CheckField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = React.useId();
  return (
    <div className="flex items-start gap-2.5 pt-1">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" />
      <label htmlFor={id} className="text-sm">
        <span className="font-medium">{label}</span>
        {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
      </label>
    </div>
  );
}

/** Liste dynamique d'éléments (ajout / suppression), avec minimum. */
export function RepeatList<T>({
  items,
  onChange,
  render,
  makeNew,
  addLabel,
  min = 0,
  itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, update: (next: T) => void, index: number) => React.ReactNode;
  makeNew: () => T;
  addLabel: string;
  min?: number;
  itemLabel: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2 rounded-md border border-border bg-surface-2 p-3">
          <div className="min-w-0 flex-1">{render(item, (next) => onChange(items.map((x, j) => (j === i ? next : x))), i)}</div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-8 shrink-0 text-danger"
            aria-label={`Supprimer ${itemLabel} ${i + 1}`}
            disabled={items.length <= min}
            onClick={() => onChange(items.filter((_, j) => j !== i))}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...items, makeNew()])}>
        <Plus className="size-4" aria-hidden="true" /> {addLabel}
      </Button>
    </div>
  );
}
