"use client";
import * as React from "react";
import { CheckCircle2, Eye, Lightbulb, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { saveExerciseResult } from "@/lib/learning/actions";
import type { BlockOf } from "@/lib/blocks/types";
import type { ExerciseState, LessonRenderContext } from "@/lib/learning/types";
import { languageLabel } from "@/lib/highlight";
import { CodeEditor } from "./playground";
import { HtmlPreview } from "./html-preview";
import { OutputPanel, CheckReportView } from "./output-panel";
import { useCodeRunner } from "./use-code-runner";
import type { CheckReport } from "./runner";

/** Nombre d'échecs de vérification après lequel la solution est proposée sans confirmation. */
export const SOLUTION_UNLOCK_ATTEMPTS = 3;

export interface ExerciseProps {
  block: BlockOf<"exercise">;
  context: Pick<LessonRenderContext, "lessonId" | "mode">;
  state?: ExerciseState;
  /** Énoncé déjà rendu (Markdown serveur ou client). */
  instructions: React.ReactNode;
}

export function Exercise({ block, context, state, instructions }: ExerciseProps) {
  const isHtml = block.language === "html";
  const runner = useCodeRunner(block.language === "html" ? "javascript" : block.language);
  const [code, setCode] = React.useState(state?.lastCode && !state.solved ? state.lastCode : block.starter);
  const [solved, setSolved] = React.useState(state?.solved ?? false);
  const [failures, setFailures] = React.useState(0);
  const [hintsShown, setHintsShown] = React.useState(0);
  const [solutionShown, setSolutionShown] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [check, setCheck] = React.useState<CheckReport | null>(null);
  const [previewHtml, setPreviewHtml] = React.useState<string | null>(null);
  const [saveNote, setSaveNote] = React.useState<string | null>(null);
  const preview = context.mode === "preview";
  const stdinId = React.useId();
  const [stdin, setStdin] = React.useState("");
  const usesInput = block.language === "python" && /\binput\s*\(/.test(code);

  const persist = React.useCallback(
    async (didSolve: boolean, submitted: string) => {
      if (preview) return;
      try {
        const res = await saveExerciseResult({ lessonId: context.lessonId, blockId: block.id, solved: didSolve, code: submitted });
        if (res.ok && !res.saved) setSaveNote("Connectez-vous pour enregistrer votre progression.");
        if (!res.ok) setSaveNote("Votre résultat n'a pas pu être enregistré.");
      } catch {
        setSaveNote("Votre résultat n'a pas pu être enregistré (connexion ?).");
      }
    },
    [block.id, context.lessonId, preview],
  );

  const execute = React.useCallback(
    async (withTests: boolean) => {
      setCheck(null);
      if (isHtml) {
        setPreviewHtml(code);
        return;
      }
      const res = await runner.run({
        code,
        setup: block.setup,
        tests: withTests ? block.tests : undefined,
        stdin: usesInput ? stdin.split("\n") : [],
      });
      if (!withTests) return;
      if (res.status !== "ok" && res.status !== "error") return; // délai dépassé / runtime indisponible : pas une tentative
      const report: CheckReport =
        res.status === "error" ? { passed: false, message: "Votre code produit une erreur avant les tests : corrigez-la d'abord." } : (res.check ?? { passed: true });
      setCheck(report);
      if (report.passed) {
        setSolved(true);
        await persist(true, code);
      } else {
        setFailures((n) => n + 1);
        await persist(false, code);
      }
    },
    [block.setup, block.tests, code, isHtml, persist, runner, stdin, usesInput],
  );

  const selfAssess = async (ok: boolean) => {
    if (ok) {
      setSolved(true);
      await persist(true, code);
    } else {
      setFailures((n) => n + 1);
      await persist(false, code);
    }
  };

  const solutionUnlocked = failures >= SOLUTION_UNLOCK_ATTEMPTS || solved;
  const hasTests = !isHtml && !!block.tests?.trim();

  return (
    <section aria-label={`Exercice : ${block.title}`} className="my-8 space-y-4 rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-semibold">{block.title}</h3>
        <Badge variant="primary">Exercice · {languageLabel(block.language)}</Badge>
        {solved ? (
          <Badge variant="success">
            <CheckCircle2 aria-hidden="true" className="size-3.5" /> Réussi
          </Badge>
        ) : null}
      </header>
      <div>{instructions}</div>

      <CodeEditor value={code} onChange={setCode} language={block.language} onRun={() => execute(false)} ariaLabel={`Votre code — ${block.title}`} minHeight="9rem" />

      {usesInput ? (
        <div>
          <label htmlFor={stdinId} className="mb-1 block text-xs font-medium text-muted">
            Entrées pour <code className="font-mono">input()</code> (une valeur par ligne)
          </label>
          <textarea id={stdinId} value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="w-full rounded-md border border-border-strong bg-surface p-2 font-mono text-sm focus-visible:outline-2 focus-visible:outline-ring" />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => execute(false)} disabled={runner.running}>
          <Play aria-hidden="true" className="size-4" /> Exécuter
          <span className="sr-only">(Ctrl ou Cmd + Entrée)</span>
        </Button>
        {hasTests ? (
          <Button size="sm" onClick={() => execute(true)} disabled={runner.running}>
            <ShieldCheck aria-hidden="true" className="size-4" /> Vérifier
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setCode(block.starter);
            setCheck(null);
            runner.clear();
          }}
        >
          <RotateCcw aria-hidden="true" className="size-4" /> Réinitialiser
        </Button>
      </div>

      {isHtml ? (
        <div className="space-y-3">
          {previewHtml !== null ? <HtmlPreview html={previewHtml} /> : <p className="rounded-md border border-dashed border-border p-4 text-sm text-faint">Cliquez sur « Exécuter » pour afficher l&apos;aperçu.</p>}
          {!solved ? (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-subtle p-3 text-sm">
              <span className="font-medium">Auto-évaluation :</span>
              <span className="text-muted">votre page correspond-elle à la consigne ?</span>
              <Button size="sm" variant="secondary" onClick={() => selfAssess(true)}>
                Oui, c&apos;est réussi
              </Button>
              <Button size="sm" variant="ghost" onClick={() => selfAssess(false)}>
                Pas encore
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <OutputPanel language={block.language} status={runner.status} running={runner.running} output={runner.output} result={runner.result} hideCheck />
      )}
      {check ? <CheckReportView check={check} /> : null}
      {saveNote ? <p className="text-xs text-muted">{saveNote}</p> : null}

      {block.hints.length > 0 ? (
        <div className="space-y-2">
          {block.hints.slice(0, hintsShown).map((hint, i) => (
            <div key={i} className="flex gap-2 rounded-md bg-warning-soft p-3 text-sm">
              <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
              <p>
                <span className="font-semibold">Indice {i + 1} : </span>
                {hint}
              </p>
            </div>
          ))}
          {hintsShown < block.hints.length ? (
            <Button size="sm" variant="ghost" onClick={() => setHintsShown((n) => n + 1)}>
              <Lightbulb aria-hidden="true" className="size-4" /> Voir un indice ({hintsShown}/{block.hints.length})
            </Button>
          ) : null}
        </div>
      ) : null}

      {block.solution ? (
        <div className="space-y-2">
          {solutionShown ? (
            <div>
              <p className="mb-1 text-sm font-semibold">Solution proposée</p>
              <CodeEditor value={block.solution} language={block.language} readOnly ariaLabel="Solution proposée" minHeight="4rem" />
            </div>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => (solutionUnlocked ? setSolutionShown(true) : setConfirmOpen(true))}>
              <Eye aria-hidden="true" className="size-4" /> Voir la solution
            </Button>
          )}
          {!solutionShown && !solutionUnlocked ? <p className="text-xs text-faint">Proposée automatiquement après {SOLUTION_UNLOCK_ATTEMPTS} vérifications ratées ; vous pouvez aussi la demander à tout moment.</p> : null}
        </div>
      ) : null}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Afficher la solution ?"
        description="Chercher par vous-même est la meilleure façon d'apprendre. Souhaitez-vous tout de même voir la solution maintenant ?"
        confirmLabel="Afficher la solution"
        cancelLabel="Je continue à chercher"
        onConfirm={() => setSolutionShown(true)}
      />
    </section>
  );
}
