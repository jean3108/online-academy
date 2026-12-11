"use client";
import * as React from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Check, GripVertical, Plus, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlockOf } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { seededShuffle } from "@/lib/quiz/grade";
import { cn } from "@/lib/utils";
import { GameShell, useSaveResult } from "./game-shell";

interface Line {
  id: string;
  text: string;
  /** Position correcte (lignes valides) ou -1 pour un distracteur. */
  pos: number;
}

function SolutionRow({ line, position, total, status, onMove, onRemove, disabled }: { line: Line; position: number; total: number; status?: "ok" | "ko"; onMove: (d: number) => void; onRemove: () => void; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: line.id, disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-1.5 rounded-md border bg-surface p-1.5",
        status === "ok" && "border-success bg-success-soft",
        status === "ko" && "border-danger bg-danger-soft",
        !status && "border-border",
        isDragging && "relative z-10 border-primary shadow-md",
      )}
    >
      <button type="button" disabled={disabled} className="inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-subtle" aria-label={`Déplacer la ligne ${position + 1} : ${line.text.trim()} (Espace puis flèches)`} {...attributes} {...listeners}>
        <GripVertical aria-hidden="true" className="size-4" />
      </button>
      <code className="min-w-0 flex-1 whitespace-pre overflow-x-auto font-mono text-sm">{line.text}</code>
      {status ? (
        <span className="inline-flex shrink-0 items-center">
          {status === "ok" ? <Check aria-hidden="true" className="size-4 text-success" /> : <X aria-hidden="true" className="size-4 text-danger" />}
          <span className="sr-only">{status === "ok" ? "Bien placée" : "Mal placée ou piège"}</span>
        </span>
      ) : null}
      <button type="button" disabled={disabled || position === 0} onClick={() => onMove(-1)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle disabled:opacity-30" aria-label={`Monter la ligne ${position + 1}`}>
        <ArrowUp aria-hidden="true" className="size-4" />
      </button>
      <button type="button" disabled={disabled || position === total - 1} onClick={() => onMove(1)} className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle disabled:opacity-30" aria-label={`Descendre la ligne ${position + 1}`}>
        <ArrowDown aria-hidden="true" className="size-4" />
      </button>
      <button type="button" disabled={disabled} onClick={onRemove} className="inline-flex size-9 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle" aria-label={`Retirer la ligne ${position + 1}`}>
        <X aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
}

export function ParsonsBlock({ block, context, solved: initiallySolved, instructions }: { block: BlockOf<"parsons">; context: Pick<LessonRenderContext, "lessonId" | "mode">; solved?: boolean; instructions?: React.ReactNode }) {
  const all = React.useMemo<Line[]>(() => {
    const real = block.lines.map((text, i) => ({ id: `l${i}`, text, pos: i }));
    const traps = block.distractors.map((text, i) => ({ id: `d${i}`, text, pos: -1 }));
    // Mélange déterministe (même ordre au rendu serveur et navigateur).
    let shuffled = seededShuffle([...real, ...traps], block.id);
    if (shuffled.every((l, i) => l === [...real, ...traps][i]) && shuffled.length > 1) shuffled = [...shuffled.slice(1), shuffled[0]];
    return shuffled;
  }, [block]);
  const byId = React.useMemo(() => new Map(all.map((l) => [l.id, l])), [all]);

  const [chosen, setChosen] = React.useState<string[]>([]);
  const [checked, setChecked] = React.useState(false);
  const [solved, setSolved] = React.useState(initiallySolved ?? false);
  const [message, setMessage] = React.useState<string | null>(null);
  const save = useSaveResult(context, block.id);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const pool = all.filter((l) => !chosen.includes(l.id));

  const statuses = React.useMemo(() => {
    if (!checked) return {} as Record<string, "ok" | "ko">;
    return Object.fromEntries(chosen.map((id, i) => [id, byId.get(id)?.pos === i ? "ok" : "ko"] as const));
  }, [checked, chosen, byId]);

  function change(next: string[]) {
    setChosen(next);
    setChecked(false);
    setMessage(null);
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = chosen.indexOf(String(active.id));
    const to = chosen.indexOf(String(over.id));
    if (from >= 0 && to >= 0) change(arrayMove(chosen, from, to));
  }

  async function verify() {
    const ok = chosen.length === block.lines.length && chosen.every((id, i) => byId.get(id)?.pos === i);
    setChecked(true);
    if (ok) {
      setMessage("Bravo ! Le programme est dans le bon ordre.");
      setSolved(true);
    } else {
      const wrongTraps = chosen.filter((id) => byId.get(id)?.pos === -1).length;
      const good = chosen.filter((id, i) => byId.get(id)?.pos === i).length;
      setMessage(
        `${good} ligne${good > 1 ? "s" : ""} bien placée${good > 1 ? "s" : ""} sur ${block.lines.length}.` +
          (wrongTraps ? ` ${wrongTraps} ligne${wrongTraps > 1 ? "s" : ""} piège${wrongTraps > 1 ? "s" : ""} à écarter.` : "") +
          (chosen.length < block.lines.length ? " Il manque encore des lignes." : ""),
      );
    }
    await save(ok);
  }

  return (
    <GameShell title={block.title} kind="Remettre dans l'ordre" solved={solved} instructions={instructions ?? <p className="text-muted">Construisez le programme en cliquant sur les lignes, puis remettez-les dans le bon ordre. Attention : certaines lignes sont des pièges.</p>}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-muted" id={`${block.id}-pool`}>Lignes disponibles ({pool.length})</h4>
          <ul aria-labelledby={`${block.id}-pool`} className="space-y-1.5">
            {pool.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => change([...chosen, l.id])} className="flex w-full items-center gap-2 rounded-md border border-dashed border-border-strong bg-subtle px-2.5 py-2 text-left hover:border-primary hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-ring">
                  <Plus aria-hidden="true" className="size-4 shrink-0 text-muted" />
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-sm">{l.text}</code>
                  <span className="sr-only">Ajouter à la solution</span>
                </button>
              </li>
            ))}
            {pool.length === 0 ? <li className="rounded-md border border-dashed border-border p-3 text-sm text-faint">Toutes les lignes sont placées.</li> : null}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-semibold text-muted" id={`${block.id}-sol`}>Votre programme ({chosen.length})</h4>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={chosen} strategy={verticalListSortingStrategy}>
              <ol aria-labelledby={`${block.id}-sol`} className="min-h-16 space-y-1.5 rounded-md border border-border bg-surface-2 p-1.5">
                {chosen.map((id, i) => (
                  <SolutionRow key={id} line={byId.get(id)!} position={i} total={chosen.length} status={statuses[id]} onMove={(d) => change(arrayMove(chosen, i, i + d))} onRemove={() => change(chosen.filter((c) => c !== id))} />
                ))}
                {chosen.length === 0 ? <li className="p-3 text-sm text-faint">Cliquez sur une ligne à gauche pour l&apos;ajouter ici.</li> : null}
              </ol>
            </SortableContext>
          </DndContext>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={verify} disabled={chosen.length === 0}>
          Vérifier
        </Button>
        <Button variant="ghost" onClick={() => change([])} disabled={chosen.length === 0}>
          <RotateCcw aria-hidden="true" className="size-4" /> Recommencer
        </Button>
        {message ? (
          <p role="status" className={cn("text-sm font-medium", solved && checked ? "text-success" : "text-fg")}>
            {message}
          </p>
        ) : null}
      </div>
    </GameShell>
  );
}
