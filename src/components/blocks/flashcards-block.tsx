"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { reviewFlashcard } from "@/lib/learning/actions";
import type { LessonRenderContext } from "@/lib/learning/types";
import type { BlockOf } from "@/lib/blocks/types";
import type { Rating } from "@/lib/learning/sm2";
import { cn } from "@/lib/utils";

const RATINGS: { value: Rating; label: string; key: string; className: string }[] = [
  { value: "again", label: "À revoir", key: "1", className: "border-danger/50 bg-danger-soft hover:bg-danger-soft/70" },
  { value: "hard", label: "Difficile", key: "2", className: "border-warning/50 bg-warning-soft hover:bg-warning-soft/70" },
  { value: "good", label: "Bien", key: "3", className: "border-info/50 bg-info-soft hover:bg-info-soft/70" },
  { value: "easy", label: "Facile", key: "4", className: "border-success/50 bg-success-soft hover:bg-success-soft/70" },
];

function intervalLabel(days: number): string {
  if (days < 1) return "dans quelques minutes";
  if (days < 2) return "demain";
  return `dans ${Math.round(days)} jours`;
}

export function FlashcardsBlock({ block, context }: { block: BlockOf<"flashcards">; context: Pick<LessonRenderContext, "lessonId" | "mode" | "flashcards"> }) {
  const cards = block.cards;
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [done, setDone] = React.useState<Record<number, Rating>>({});
  const [note, setNote] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const finished = Object.keys(done).length === cards.length;
  const card = cards[index];
  const dueSoon = context.flashcards[`${context.lessonId}:${block.id}:${index}`];

  const go = React.useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(cards.length - 1, Math.max(0, i + delta)));
      setFlipped(false);
      setNote(null);
    },
    [cards.length],
  );

  async function rate(rating: Rating) {
    if (busy) return;
    setBusy(true);
    setDone((d) => ({ ...d, [index]: rating }));
    try {
      if (context.mode === "preview") setNote(null);
      else {
        const res = await reviewFlashcard({ lessonId: context.lessonId, blockId: block.id, index, rating });
        setNote(res.ok ? (res.saved ? `Prochaine révision ${intervalLabel(res.intervalDays)}.` : "Connectez-vous pour planifier vos révisions.") : res.error);
      }
    } catch {
      setNote("La révision n'a pas pu être enregistrée.");
    }
    setBusy(false);
    if (index < cards.length - 1) {
      setIndex(index + 1);
      setFlipped(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (flipped && ["1", "2", "3", "4"].includes(e.key)) void rate(RATINGS[Number(e.key) - 1].value);
    else return;
    e.preventDefault();
  }

  function restart() {
    setDone({});
    setIndex(0);
    setFlipped(false);
    setNote(null);
  }

  if (finished) {
    const counts = RATINGS.map((r) => ({ ...r, n: Object.values(done).filter((d) => d === r.value).length }));
    return (
      <section aria-label="Cartes mémoire terminées" className="space-y-3 rounded-lg border border-border bg-surface p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold">Série terminée</h3>
        <p className="text-muted">Vous avez révisé {cards.length} carte{cards.length > 1 ? "s" : ""}.</p>
        <ul className="flex flex-wrap gap-2 text-sm">
          {counts.map((c) => (
            <li key={c.value} className={cn("rounded-full border px-3 py-1", c.className)}>
              {c.label} : {c.n}
            </li>
          ))}
        </ul>
        <Button variant="outline" onClick={restart}>
          <RotateCcw aria-hidden="true" className="size-4" /> Recommencer la série
        </Button>
      </section>
    );
  }

  return (
    <section aria-label={`Cartes mémoire${block.title ? ` : ${block.title}` : ""}`} className="space-y-3 rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5" onKeyDown={onKeyDown} ref={rootRef}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold">{block.title ?? "Cartes mémoire"}</h3>
        <p className="text-sm text-muted" aria-live="polite">
          Carte {index + 1} sur {cards.length}
        </p>
      </header>
      <Progress value={(Object.keys(done).length / cards.length) * 100} size="sm" label="Cartes révisées" />

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={flipped ? "Carte retournée, afficher la question" : "Retourner la carte pour voir la réponse"}
        className="relative block min-h-52 w-full rounded-lg [perspective:1200px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className={cn("relative block min-h-52 w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none", flipped && "[transform:rotateY(180deg)]")}>
          <span
            aria-hidden={flipped}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-auto rounded-lg border border-border-strong bg-surface-2 p-5 text-center [backface-visibility:hidden]"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Question</span>
            <span className="text-lg font-medium"><MarkdownClient inline>{card.front}</MarkdownClient></span>
            <span className="text-xs text-faint">Cliquez ou appuyez sur Entrée pour retourner</span>
          </span>
          <span
            aria-hidden={!flipped}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-auto rounded-lg border border-primary bg-primary-soft p-5 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Réponse</span>
            <span className="text-lg"><MarkdownClient inline>{card.back}</MarkdownClient></span>
          </span>
        </span>
      </button>

      {flipped ? (
        <div role="group" aria-label="Comment avez-vous trouvé cette carte ?" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RATINGS.map((r) => (
            <button key={r.value} type="button" disabled={busy} onClick={() => rate(r.value)} className={cn("min-h-11 rounded-md border px-3 py-2 text-sm font-medium text-fg transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60", r.className)}>
              {r.label} <kbd className="ml-1 rounded-sm border border-border-strong px-1 text-xs">{r.key}</kbd>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-muted">Retournez la carte, puis évaluez-vous honnêtement.</p>
      )}
      {note ? <p className="text-center text-sm text-muted" role="status">{note}</p> : null}
      {dueSoon && !flipped ? <p className="text-center text-xs text-faint">Déjà révisée {dueSoon.reps} fois.</p> : null}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => go(-1)} disabled={index === 0}>
          <ChevronLeft aria-hidden="true" className="size-4" /> Précédente
        </Button>
        <p className="hidden text-xs text-faint sm:block">Flèches ← → pour naviguer, 1 à 4 pour évaluer</p>
        <Button variant="ghost" size="sm" onClick={() => go(1)} disabled={index === cards.length - 1}>
          Suivante <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </section>
  );
}
