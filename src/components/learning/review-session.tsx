"use client";
import * as React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { reviewFlashcard } from "@/lib/learning/actions";
import type { DueCard } from "@/lib/learning/revisions";
import type { Rating } from "@/lib/learning/sm2";
import { cn } from "@/lib/utils";

const RATINGS: { value: Rating; label: string; key: string; className: string }[] = [
  { value: "again", label: "À revoir", key: "1", className: "border-danger/50 bg-danger-soft" },
  { value: "hard", label: "Difficile", key: "2", className: "border-warning/50 bg-warning-soft" },
  { value: "good", label: "Bien", key: "3", className: "border-info/50 bg-info-soft" },
  { value: "easy", label: "Facile", key: "4", className: "border-success/50 bg-success-soft" },
];

/** Session de révision espacée : les cartes dues de tous les cours, évaluées via `reviewFlashcard` (SM-2). */
export function ReviewSession({ cards, total }: { cards: DueCard[]; total: number }) {
  const [pos, setPos] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [counts, setCounts] = React.useState<Record<Rating, number>>({ again: 0, hard: 0, good: 0, easy: 0 });
  const [error, setError] = React.useState<string | null>(null);
  const card = cards[pos];
  const finished = pos >= cards.length;

  const rate = React.useCallback(
    async (rating: Rating) => {
      if (!card || busy) return;
      setBusy(true);
      setError(null);
      const res = await reviewFlashcard({ lessonId: card.lessonId, blockId: card.blockId, index: card.index, rating }).catch(() => null);
      setBusy(false);
      if (!res || !res.ok) return setError(res && !res.ok ? res.error : "La révision n'a pas pu être enregistrée. Réessayez.");
      setCounts((c) => ({ ...c, [rating]: c[rating] + 1 }));
      setPos((p) => p + 1);
      setFlipped(false);
    },
    [card, busy],
  );

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (e.key === " " && t.tagName !== "BUTTON") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) void rate(RATINGS[Number(e.key) - 1].value);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, rate]);

  if (finished) {
    return (
      <section aria-labelledby="fin-revision" className="space-y-4 rounded-lg border border-border bg-surface p-6 text-center shadow-sm">
        <h2 id="fin-revision" className="font-display text-2xl font-semibold">
          Session terminée, bravo !
        </h2>
        <p className="text-muted">
          {cards.length} carte{cards.length > 1 ? "s" : ""} révisée{cards.length > 1 ? "s" : ""}.
          {total > cards.length ? ` Il en reste ${total - cards.length} à revoir : lancez une nouvelle session.` : " Vous êtes à jour pour aujourd'hui."}
        </p>
        <ul className="flex flex-wrap justify-center gap-2 text-sm">
          {RATINGS.map((r) => (
            <li key={r.value} className={cn("rounded-full border px-3 py-1", r.className)}>
              {r.label} : {counts[r.value]}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/revisions" className={buttonVariants()} onClick={() => window.location.reload()}>
            <RotateCcw aria-hidden="true" className="size-4" /> Nouvelle session
          </Link>
          <Link href="/tableau-de-bord" className={buttonVariants({ variant: "outline" })}>
            Tableau de bord
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Session de révision" className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <p aria-live="polite">
          Carte {pos + 1} sur {cards.length}
          {total > cards.length ? ` (${total} dues au total)` : ""}
        </p>
        <p className="truncate">
          {card.courseTitle} · {card.lessonTitle}
          {card.isNew ? " · nouvelle" : ""}
        </p>
      </div>
      <Progress value={(pos / cards.length) * 100} size="sm" label="Avancement de la session" />
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className={cn("flex min-h-60 w-full flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", flipped ? "border-primary bg-primary-soft" : "border-border-strong bg-surface-2")}
      >
        <span className={cn("text-xs font-semibold uppercase tracking-wide", flipped ? "text-primary" : "text-muted")}>{flipped ? "Réponse" : "Question"}</span>
        <span className="text-xl font-medium">
          <MarkdownClient inline>{flipped ? card.back : card.front}</MarkdownClient>
        </span>
        {flipped ? null : <span className="text-xs text-faint">Cliquez ou appuyez sur Espace pour retourner</span>}
      </button>
      {flipped ? (
        <div role="group" aria-label="Comment avez-vous trouvé cette carte ?" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RATINGS.map((r) => (
            <button key={r.value} type="button" disabled={busy} onClick={() => void rate(r.value)} className={cn("min-h-11 rounded-md border px-3 py-2 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60", r.className)}>
              {r.label} <kbd className="ml-1 rounded-sm border border-border-strong px-1 text-xs">{r.key}</kbd>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setFlipped(true)}>
            Afficher la réponse
          </Button>
        </div>
      )}
      {error ? (
        <p role="alert" className="text-center text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
