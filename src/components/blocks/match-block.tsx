"use client";
import * as React from "react";
import { CheckCircle2, PartyPopper, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlockOf } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { seededShuffle } from "@/lib/quiz/grade";
import { cn } from "@/lib/utils";
import { GameShell, useSaveResult } from "./game-shell";

export function MatchBlock({ block, context, solved: initiallySolved, instructions }: { block: BlockOf<"match">; context: Pick<LessonRenderContext, "lessonId" | "mode">; solved?: boolean; instructions?: React.ReactNode }) {
  const lefts = block.pairs.map((p, i) => ({ id: i, text: p[0] }));
  const rights = React.useMemo(() => seededShuffle(block.pairs.map((p, i) => ({ id: i, text: p[1] })), block.id), [block]);
  const [selected, setSelected] = React.useState<number | null>(null);
  const [matched, setMatched] = React.useState<Set<number>>(new Set());
  const [wrong, setWrong] = React.useState<{ left: number; right: number } | null>(null);
  const [mistakes, setMistakes] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const [solved, setSolved] = React.useState(initiallySolved ?? false);
  const save = useSaveResult(context, block.id);
  const complete = matched.size === block.pairs.length;

  function pickLeft(id: number) {
    if (matched.has(id)) return;
    setSelected((s) => (s === id ? null : id));
    setWrong(null);
  }

  async function pickRight(rightId: number) {
    if (selected === null || matched.has(rightId)) {
      if (selected === null) setAnnounce("Choisissez d'abord un élément dans la colonne de gauche.");
      return;
    }
    const leftText = block.pairs[selected][1];
    const rightText = block.pairs[rightId][1];
    if (leftText === rightText) {
      const next = new Set(matched).add(selected);
      // Si deux définitions identiques existent, on marque la paire de gauche choisie (pas celle de droite).
      setMatched(next);
      setWrong(null);
      setSelected(null);
      setAnnounce(`Bonne association : ${block.pairs[selected][0]} avec ${rightText}.`);
      if (next.size === block.pairs.length) {
        setSolved(true);
        setAnnounce("Bravo, toutes les paires sont associées !");
        await save(true);
      }
    } else {
      setWrong({ left: selected, right: rightId });
      setMistakes((m) => m + 1);
      setAnnounce("Ce n'est pas la bonne association, essayez encore.");
      await save(false);
    }
  }

  const rightMatched = (rightId: number) => {
    // Une carte de droite est « résolue » si une paire de gauche appariée porte le même texte.
    const text = block.pairs[rightId][1];
    const usedByMatched = [...matched].filter((l) => block.pairs[l][1] === text).length;
    const sameTextBefore = rights.filter((r) => r.text === text && r.id < rightId).length;
    return usedByMatched > sameTextBefore;
  };

  function reset() {
    setMatched(new Set());
    setSelected(null);
    setWrong(null);
    setMistakes(0);
    setAnnounce("");
  }

  return (
    <GameShell title={block.title} kind="Associer les paires" solved={solved} instructions={instructions ?? <p className="text-muted">Cliquez sur un élément à gauche, puis sur sa correspondance à droite.</p>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <ul aria-label="Éléments à associer" className="space-y-2">
          {lefts.map((l) => {
            const ok = matched.has(l.id);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  disabled={ok}
                  aria-pressed={selected === l.id}
                  onClick={() => pickLeft(l.id)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-2 rounded-md border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-ring",
                    ok && "border-success bg-success-soft",
                    !ok && selected === l.id && "border-primary bg-primary-soft ring-2 ring-primary",
                    !ok && selected !== l.id && "border-border-strong bg-surface hover:bg-subtle",
                    wrong?.left === l.id && "animate-[oa-pop-in_200ms_ease-out] border-danger bg-danger-soft",
                  )}
                >
                  {ok ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-success" /> : null}
                  <span className="min-w-0 flex-1 break-words">{l.text}</span>
                  {ok ? <span className="sr-only">(associé)</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
        <ul aria-label="Correspondances" className="space-y-2">
          {rights.map((r) => {
            const ok = rightMatched(r.id);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  disabled={ok}
                  onClick={() => pickRight(r.id)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-2 rounded-md border px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-ring",
                    ok ? "border-success bg-success-soft" : "border-border-strong bg-surface hover:bg-subtle",
                    wrong?.right === r.id && "animate-[oa-pop-in_200ms_ease-out] border-danger bg-danger-soft",
                  )}
                >
                  {ok ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-success" /> : null}
                  <span className="min-w-0 flex-1 break-words">{r.text}</span>
                  {ok ? <span className="sr-only">(associé)</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-muted">
          {matched.size} / {block.pairs.length} paires · {mistakes} erreur{mistakes > 1 ? "s" : ""}
        </p>
        {complete ? (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-success oa-pop-in">
            <PartyPopper aria-hidden="true" className="size-4" /> Bravo, tout est associé !
          </p>
        ) : null}
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw aria-hidden="true" className="size-4" /> Recommencer
        </Button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
    </GameShell>
  );
}
