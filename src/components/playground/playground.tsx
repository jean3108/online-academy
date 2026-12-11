"use client";
import * as React from "react";
import dynamic from "next/dynamic";
import { Copy, Check, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { languageLabel } from "@/lib/highlight";
import { HtmlPreview } from "./html-preview";
import { OutputPanel } from "./output-panel";
import { useCodeRunner } from "./use-code-runner";
import type { RunnableLanguage } from "./runner";

export const CodeEditor = dynamic(() => import("./code-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-28 w-full" />,
});

export interface PlaygroundProps {
  language: RunnableLanguage | "html";
  code: string;
  /** Script d'initialisation SQL (schéma et données) exécuté avant la requête. */
  setup?: string;
  filename?: string;
  title?: string;
  className?: string;
}

export function Playground({ language, code: initialCode, setup, filename, title, className }: PlaygroundProps) {
  const [code, setCode] = React.useState(initialCode);
  const [stdin, setStdin] = React.useState("");
  const [previewHtml, setPreviewHtml] = React.useState(language === "html" ? initialCode : "");
  const [copied, setCopied] = React.useState(false);
  const runner = useCodeRunner(language === "html" ? "javascript" : language);
  const isHtml = language === "html";
  const stdinId = React.useId();
  const usesInput = language === "python" && /\binput\s*\(/.test(code);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resynchronise l'éditeur quand la source change (aperçu en direct)
    setCode(initialCode);
  }, [initialCode]);

  const run = React.useCallback(async () => {
    if (isHtml) {
      setPreviewHtml(code);
      return;
    }
    await runner.run({ code, setup, stdin: usesInput ? stdin.split("\n") : [] });
  }, [code, isHtml, runner, setup, stdin, usesInput]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* presse-papiers indisponible : rien à faire */
    }
  }

  return (
    <section
      aria-label={title ?? `Bac à sable ${languageLabel(language)}`}
      className={cn("my-6 space-y-3 rounded-lg border border-border bg-surface p-3 shadow-sm", className)}
      onPointerEnter={isHtml ? undefined : runner.warmUp}
      onFocusCapture={isHtml ? undefined : runner.warmUp}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-sm bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{languageLabel(language)}</span>
        {filename ? <span className="font-mono text-xs text-muted">{filename}</span> : null}
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={run} disabled={runner.running}>
            <Play aria-hidden="true" className="size-4" /> Exécuter
            <span className="sr-only">(Ctrl ou Cmd + Entrée)</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCode(initialCode);
              runner.clear();
              if (isHtml) setPreviewHtml(initialCode);
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" /> Réinitialiser
          </Button>
          <Button size="sm" variant="ghost" onClick={copy}>
            {copied ? <Check aria-hidden="true" className="size-4 text-success" /> : <Copy aria-hidden="true" className="size-4" />}
            <span aria-live="polite">{copied ? "Copié !" : "Copier"}</span>
          </Button>
        </div>
      </div>
      <CodeEditor value={code} onChange={setCode} language={language} onRun={run} ariaLabel={`Code ${languageLabel(language)}${title ? ` — ${title}` : ""}`} />
      <p className="text-xs text-faint">
        Astuce : <kbd className="rounded-sm border border-border-strong px-1">Ctrl</kbd>/<kbd className="rounded-sm border border-border-strong px-1">Cmd</kbd> + <kbd className="rounded-sm border border-border-strong px-1">Entrée</kbd> pour exécuter · <kbd className="rounded-sm border border-border-strong px-1">Échap</kbd> puis <kbd className="rounded-sm border border-border-strong px-1">Tab</kbd> pour quitter l&apos;éditeur.
      </p>
      {usesInput ? (
        <div>
          <label htmlFor={stdinId} className="mb-1 block text-xs font-medium text-muted">
            Entrées pour <code className="font-mono">input()</code> (une valeur par ligne)
          </label>
          <textarea
            id={stdinId}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={2}
            className="w-full rounded-md border border-border-strong bg-surface p-2 font-mono text-sm text-fg focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>
      ) : null}
      {isHtml ? (
        <div>
          <p className="mb-1 text-xs font-medium text-muted">Aperçu</p>
          {previewHtml ? <HtmlPreview html={previewHtml} /> : <p className="rounded-md border border-dashed border-border p-4 text-sm text-faint">Cliquez sur « Exécuter » pour afficher l&apos;aperçu.</p>}
        </div>
      ) : (
        <OutputPanel language={language} status={runner.status} running={runner.running} output={runner.output} result={runner.result} />
      )}
    </section>
  );
}
