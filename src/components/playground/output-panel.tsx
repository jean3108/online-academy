"use client";
import * as React from "react";
import { AlertTriangle, CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { CheckReport, OutputChunk, RunResult, RuntimeStatus } from "./runner";
import { cn } from "@/lib/utils";

const LOADING_TEXT: Record<string, string> = {
  python: "Chargement de Python (environ 10 Mo, une seule fois)…",
  sql: "Chargement de SQLite…",
  javascript: "Démarrage…",
};

export function CheckReportView({ check }: { check: CheckReport }) {
  return (
    <div
      role="status"
      className={cn(
        "flex gap-3 rounded-md border p-3 text-sm",
        check.passed ? "border-success/40 bg-success-soft text-fg" : "border-danger/40 bg-danger-soft text-fg",
      )}
    >
      {check.passed ? <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" /> : <XCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />}
      <div className="min-w-0 space-y-1">
        <p className="font-semibold">
          {check.passed ? "Bravo, tous les tests sont réussis !" : "Un test a échoué"}
          {check.total ? <span className="ml-2 font-normal text-muted">({check.passedCount ?? 0}/{check.total})</span> : null}
        </p>
        {check.test ? <pre className="overflow-x-auto rounded-sm bg-surface px-2 py-1 font-mono text-xs">{check.test}</pre> : null}
        {check.message ? <p className="whitespace-pre-wrap break-words text-muted">{check.message}</p> : null}
      </div>
    </div>
  );
}

export interface OutputPanelProps {
  language: string;
  status: RuntimeStatus;
  running: boolean;
  output: OutputChunk[];
  result: RunResult | null;
  /** Message affiché quand rien n'a encore été exécuté. */
  emptyHint?: string;
  hideCheck?: boolean;
}

export function OutputPanel({ language, status, running, output, result, emptyHint = "Cliquez sur « Exécuter » pour voir le résultat ici.", hideCheck }: OutputPanelProps) {
  const loading = status === "loading";
  const hasOutput = output.length > 0 || (result && (result.error || result.tables));
  return (
    <div className="rounded-md border border-border bg-surface" data-testid="output-panel">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-xs font-medium text-muted">
        <span>Sortie</span>
        {loading || running ? (
          <span className="inline-flex items-center gap-1.5" role="status">
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            {loading ? (LOADING_TEXT[language] ?? "Chargement…") : "Exécution…"}
          </span>
        ) : null}
      </div>
      <div role="log" aria-live="polite" aria-label="Sortie du programme" className="max-h-80 space-y-2 overflow-auto p-3 font-mono text-sm leading-relaxed">
        {!hasOutput && !loading && !running && !result ? <p className="font-body text-sm text-faint">{emptyHint}</p> : null}
        {output.length > 0 ? (
          <pre className="whitespace-pre-wrap break-words">
            {output.map((c, i) => (
              <span key={i} className={c.stream === "stderr" ? "text-warning" : undefined}>
                {c.text}
              </span>
            ))}
          </pre>
        ) : null}
        {result?.tables?.map((t, i) => (
          <SqlResultTable key={i} table={t} />
        ))}
        {result && result.status === "ok" && !hasOutput && !result.check ? <p className="font-body text-sm text-muted">Exécuté sans afficher de résultat.</p> : null}
        {result?.error ? (
          <div className="flex gap-2 rounded-sm border border-danger/40 bg-danger-soft p-2 text-fg">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
            <pre className="min-w-0 whitespace-pre-wrap break-words text-sm">{result.error}</pre>
          </div>
        ) : null}
      </div>
      {result?.check && !hideCheck ? (
        <div className="border-t border-border p-3">
          <CheckReportView check={result.check} />
        </div>
      ) : null}
    </div>
  );
}

function cell(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (v instanceof Uint8Array) return `[${v.length} octets]`;
  return String(v);
}

export function SqlResultTable({ table }: { table: { columns: string[]; rows: unknown[][]; total: number } }) {
  return (
    <div className="font-body">
      <div className="overflow-x-auto rounded-sm border border-border" tabIndex={0} role="region" aria-label="Résultat de la requête">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-surface-2">
            <tr>
              {table.columns.map((c, i) => (
                <th key={i} scope="col" className="whitespace-nowrap border-b border-border px-2.5 py-1.5 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} className="odd:bg-subtle/50">
                {row.map((v, j) => (
                  <td key={j} className={cn("whitespace-nowrap border-b border-border px-2.5 py-1 font-mono", v === null && "italic text-faint")}>
                    {cell(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted">
        {table.total} ligne{table.total > 1 ? "s" : ""}
        {table.total > table.rows.length ? ` (${table.rows.length} affichées)` : ""}
      </p>
    </div>
  );
}
