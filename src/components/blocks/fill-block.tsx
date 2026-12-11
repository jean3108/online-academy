"use client";
import * as React from "react";
import { Check, Eye, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlockOf } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { cn } from "@/lib/utils";
import { matchesBlank, parseFillText } from "./fill-parse";
import { GameShell, useSaveResult } from "./game-shell";

type Status = "idle" | "ok" | "ko";

export function FillBlock({ block, context, solved: initiallySolved, instructions }: { block: BlockOf<"fill">; context: Pick<LessonRenderContext, "lessonId" | "mode">; solved?: boolean; instructions?: React.ReactNode }) {
  const segments = React.useMemo(() => parseFillText(block.text), [block.text]);
  const blanks = segments.filter((s): s is Extract<(typeof segments)[number], { kind: "blank" }> => s.kind === "blank");
  const caseSensitive = block.code === true;
  const [values, setValues] = React.useState<string[]>(() => blanks.map(() => ""));
  const [status, setStatus] = React.useState<Status[]>(() => blanks.map(() => "idle"));
  const [revealed, setRevealed] = React.useState(false);
  const [solved, setSolved] = React.useState(initiallySolved ?? false);
  const save = useSaveResult(context, block.id);
  const baseId = React.useId();

  const evaluate = React.useCallback(
    (i: number, value: string): Status => (value.trim() === "" ? "idle" : matchesBlank(value, blanks[i].answers, caseSensitive) ? "ok" : "ko"),
    [blanks, caseSensitive],
  );

  async function commit(nextValues: string[]) {
    const nextStatus = nextValues.map((v, i) => evaluate(i, v));
    setStatus(nextStatus);
    if (nextStatus.every((s) => s === "ok") && !solved) {
      setSolved(true);
      await save(true);
    }
    return nextStatus;
  }

  async function checkAll() {
    const st = await commit(values);
    if (!st.every((s) => s === "ok")) await save(false);
  }

  const done = status.every((s) => s === "ok");
  const wrongCount = status.filter((s) => s === "ko").length;

  return (
    <GameShell title={block.title} kind={block.code ? "Code à trous" : "Texte à trous"} solved={solved} instructions={instructions}>
      <div
        className={cn("rounded-md border border-border bg-surface-2 p-4 leading-[2.6] whitespace-pre-wrap break-words", block.code ? "font-mono text-sm" : "text-base")}
      >
        {segments.map((seg, k) => {
          if (seg.kind === "text") return <React.Fragment key={k}>{seg.text}</React.Fragment>;
          const i = seg.index;
          const st = status[i];
          const width = Math.max(4, Math.min(28, Math.max(...seg.answers.map((a) => a.length)) + 2));
          return (
            <span key={k} className="inline-flex items-center align-middle leading-normal">
              <input
                id={`${baseId}-${i}`}
                type="text"
                value={revealed ? seg.answers[0] : values[i]}
                readOnly={revealed}
                onChange={(e) => {
                  const next = values.slice();
                  next[i] = e.target.value;
                  setValues(next);
                  if (st !== "idle") setStatus((s) => s.map((x, j) => (j === i ? "idle" : x)));
                }}
                onBlur={() => void commit(values)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const next = document.getElementById(`${baseId}-${i + 1}`);
                    if (next) next.focus();
                    else void commit(values);
                  }
                }}
                aria-label={`Trou ${i + 1} sur ${blanks.length}`}
                aria-invalid={st === "ko" || undefined}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                style={{ width: `${width}ch` }}
                className={cn(
                  "mx-1 h-9 min-w-16 rounded-sm border-2 bg-surface px-2 text-center font-mono text-sm text-fg focus-visible:outline-2 focus-visible:outline-ring",
                  st === "idle" && "border-border-strong",
                  st === "ok" && "border-success bg-success-soft",
                  st === "ko" && "border-danger bg-danger-soft",
                )}
              />
              {st === "ok" ? (
                <>
                  <Check aria-hidden="true" className="size-4 text-success" />
                  <span className="sr-only">Correct</span>
                </>
              ) : st === "ko" ? (
                <>
                  <X aria-hidden="true" className="size-4 text-danger" />
                  <span className="sr-only">Incorrect</span>
                </>
              ) : null}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={checkAll} disabled={revealed}>
          Vérifier
        </Button>
        <Button variant="ghost" onClick={() => setRevealed((r) => !r)}>
          <Eye aria-hidden="true" className="size-4" /> {revealed ? "Masquer les réponses" : "Voir les réponses"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setValues(blanks.map(() => ""));
            setStatus(blanks.map(() => "idle"));
            setRevealed(false);
          }}
        >
          <RotateCcw aria-hidden="true" className="size-4" /> Effacer
        </Button>
        <p role="status" className={cn("text-sm font-medium", done ? "text-success" : "text-muted")}>
          {done && blanks.length > 0 ? "Bravo, tous les trous sont corrects !" : wrongCount > 0 ? `${wrongCount} trou${wrongCount > 1 ? "s" : ""} à corriger.` : ""}
        </p>
      </div>
    </GameShell>
  );
}
