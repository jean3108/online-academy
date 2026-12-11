"use client";
import * as React from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import type { PlayerQuestion } from "@/lib/quiz/grade";
import type { QuizAnswer } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";

export interface QuestionInputProps {
  question: PlayerQuestion;
  value: QuizAnswer | undefined;
  onChange: (value: QuizAnswer) => void;
  disabled?: boolean;
}

const optionClass = (checked: boolean, disabled?: boolean) =>
  cn(
    "flex min-h-12 cursor-pointer items-start gap-3 rounded-md border p-3 text-left transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
    checked ? "border-primary bg-primary-soft" : "border-border bg-surface hover:bg-subtle",
    disabled && "cursor-default opacity-90",
  );

export function QuestionInput(props: QuestionInputProps) {
  const { question } = props;
  switch (question.type) {
    case "single":
    case "multiple":
      return <ChoiceInput {...props} question={question} />;
    case "truefalse":
      return <TrueFalseInput {...props} />;
    case "short":
      return <ShortInput {...props} question={question} />;
    case "numeric":
      return <NumericInput {...props} question={question} />;
    case "ordering":
      return <OrderingInput {...props} question={question} />;
    case "matching":
      return <MatchingInput {...props} question={question} />;
  }
}

function ChoiceInput({ question, value, onChange, disabled }: QuestionInputProps & { question: Extract<PlayerQuestion, { type: "single" | "multiple" }> }) {
  const name = React.useId();
  const multiple = question.type === "multiple";
  const selected = multiple ? (Array.isArray(value) ? value : []) : typeof value === "string" ? [value] : [];
  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="sr-only">{multiple ? "Plusieurs réponses possibles" : "Une seule réponse possible"}</legend>
      <p className="mb-2 text-sm text-muted" aria-hidden="true">
        {multiple ? "Plusieurs réponses possibles" : "Une seule réponse possible"}
      </p>
      {question.choices.map((c) => {
        const checked = selected.includes(c.id);
        return (
          <label key={c.id} className={optionClass(checked, disabled)}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              checked={checked}
              disabled={disabled}
              onChange={() => {
                if (multiple) onChange(checked ? selected.filter((id) => id !== c.id) : [...selected, c.id]);
                else onChange(c.id);
              }}
              className="mt-1 size-4 shrink-0 accent-[var(--primary)]"
            />
            <span className="min-w-0 flex-1">
              <MarkdownClient inline>{c.text}</MarkdownClient>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

function TrueFalseInput({ value, onChange, disabled }: QuestionInputProps) {
  const name = React.useId();
  return (
    <fieldset className="grid grid-cols-2 gap-2" disabled={disabled}>
      <legend className="sr-only">Vrai ou faux</legend>
      {[
        { v: true, label: "Vrai" },
        { v: false, label: "Faux" },
      ].map((o) => (
        <label key={o.label} className={cn(optionClass(value === o.v, disabled), "items-center justify-center font-medium")}>
          <input type="radio" name={name} checked={value === o.v} disabled={disabled} onChange={() => onChange(o.v)} className="size-4 accent-[var(--primary)]" />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

function ShortInput({ question, value, onChange, disabled }: QuestionInputProps & { question: Extract<PlayerQuestion, { type: "short" }> }) {
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        Votre réponse
      </label>
      <input
        id={id}
        type="text"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={question.placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={500}
        className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-base text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-80"
      />
    </div>
  );
}

function NumericInput({ question, value, onChange, disabled }: QuestionInputProps & { question: Extract<PlayerQuestion, { type: "numeric" }> }) {
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        Votre réponse (un nombre){question.unit ? ` en ${question.unit}` : ""}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={typeof value === "string" ? value : typeof value === "number" ? String(value) : ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          autoComplete="off"
          maxLength={40}
          className="h-11 w-48 max-w-full rounded-md border border-border-strong bg-surface px-3 font-mono text-base text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-80"
        />
        {question.unit ? <span className="text-muted">{question.unit}</span> : null}
      </div>
    </div>
  );
}

/* ---------------- Remise en ordre (glisser-déposer + clavier + boutons) ---------------- */

/** Reconstruit l'ordre d'affichage (indices) à partir de la réponse courante. */
function orderFromValue(items: string[], value: QuizAnswer | undefined): number[] {
  if (!Array.isArray(value) || value.length !== items.length) return items.map((_, i) => i);
  const used = new Set<number>();
  const order: number[] = [];
  for (const text of value) {
    const idx = items.findIndex((t, i) => t === text && !used.has(i));
    if (idx === -1) return items.map((_, i) => i);
    used.add(idx);
    order.push(idx);
  }
  return order;
}

function SortableRow({ id, text, position, total, onMove, disabled }: { id: string; text: string; position: number; total: number; onMove: (delta: number) => void; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-2 rounded-md border border-border bg-surface p-2 pr-1.5", isDragging && "relative z-10 border-primary shadow-md")}
    >
      <button
        type="button"
        disabled={disabled}
        className="inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-subtle active:cursor-grabbing"
        aria-label={`Déplacer « ${text} » (glisser, ou Espace puis flèches)`}
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden="true" className="size-4" />
      </button>
      <span className="w-5 shrink-0 text-center text-sm font-semibold text-muted">{position + 1}</span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
      <button type="button" disabled={disabled || position === 0} onClick={() => onMove(-1)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle disabled:opacity-30" aria-label={`Monter « ${text} »`}>
        <ArrowUp aria-hidden="true" className="size-4" />
      </button>
      <button type="button" disabled={disabled || position === total - 1} onClick={() => onMove(1)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle disabled:opacity-30" aria-label={`Descendre « ${text} »`}>
        <ArrowDown aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
}

function OrderingInput({ question, value, onChange, disabled }: QuestionInputProps & { question: Extract<PlayerQuestion, { type: "ordering" }> }) {
  const items = question.items;
  const order = orderFromValue(items, value);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const commit = (next: number[]) => onChange(next.map((i) => items[i]));
  const ids = order.map((i) => String(i));

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from >= 0 && to >= 0) commit(arrayMove(order, from, to));
  }

  return (
    <div>
      <p className="mb-2 text-sm text-muted">Remettez les éléments dans le bon ordre : glissez-les, ou utilisez les boutons « Monter » et « Descendre ».</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol className="space-y-2" aria-label="Éléments à ordonner">
            {order.map((itemIndex, pos) => (
              <SortableRow
                key={itemIndex}
                id={String(itemIndex)}
                text={items[itemIndex]}
                position={pos}
                total={order.length}
                disabled={disabled}
                onMove={(delta) => commit(arrayMove(order, pos, pos + delta))}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </div>
  );
}

/* ---------------- Association ---------------- */

function MatchingInput({ question, value, onChange, disabled }: QuestionInputProps & { question: Extract<PlayerQuestion, { type: "matching" }> }) {
  const current: Record<string, string> = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const baseId = React.useId();
  return (
    <div className="space-y-2">
      <p className="mb-2 text-sm text-muted">Associez chaque élément à la réponse qui lui correspond.</p>
      {question.lefts.map((left, i) => (
        <div key={left} className="grid gap-1.5 rounded-md border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr] sm:items-center sm:gap-3">
          <label htmlFor={`${baseId}-${i}`} className="font-medium">
            {left}
          </label>
          <select
            id={`${baseId}-${i}`}
            value={current[left] ?? ""}
            disabled={disabled}
            onChange={(e) => {
              const next = { ...current };
              if (e.target.value) next[left] = e.target.value;
              else delete next[left];
              onChange(next);
            }}
            className="h-11 w-full rounded-md border border-border-strong bg-surface px-2 text-base text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <option value="">— Choisir —</option>
            {question.rights.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
