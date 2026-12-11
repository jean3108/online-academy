"use client";

import * as React from "react";
import { CheckCircle2, FlaskConical, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OutputPanel } from "@/components/playground/output-panel";
import { useCodeRunner } from "@/components/playground/use-code-runner";
import type { CheckReport } from "@/components/playground/runner";
import type { BlockOf } from "@/lib/blocks/types";

/** Exécute réellement la solution de l'enseignant contre ses tests (Web Worker, comme côté étudiant). */
export function ExerciseTester({ block }: { block: BlockOf<"exercise"> }) {
  const runner = useCodeRunner(block.language === "html" ? "javascript" : block.language);
  const [report, setReport] = React.useState<CheckReport | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  const disabled = block.language === "html" || !block.solution?.trim() || !block.tests?.trim();

  const test = async () => {
    setReport(null);
    setMessage(null);
    const res = await runner.run({ code: block.solution ?? "", tests: block.tests, setup: block.setup, stdin: [] });
    if (res.status === "unavailable") setMessage(res.error ?? "Environnement d'exécution indisponible : vérifiez votre connexion.");
    else if (res.status === "timeout") setMessage("Délai dépassé : la solution est trop longue ou boucle indéfiniment.");
    else if (res.status === "error") setMessage("La solution produit une erreur avant les tests : voir la sortie ci-dessous.");
    else setReport(res.check ?? { passed: true });
  };

  return (
    <div className="space-y-3 rounded-md border border-border bg-surface-2 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" variant="outline" onClick={test} loading={runner.running} disabled={disabled}>
          <FlaskConical className="size-4" aria-hidden="true" /> Tester la solution
        </Button>
        <p className="text-xs text-muted">
          {block.language === "html" ? "Les exercices HTML sont en auto-évaluation : pas de test automatique." : disabled ? "Renseignez la solution et les tests pour pouvoir les vérifier." : "Exécute la solution contre les tests, dans le navigateur."}
        </p>
      </div>
      {report ? (
        <p role="status" className={report.passed ? "flex items-center gap-2 text-sm font-medium text-success" : "flex items-start gap-2 text-sm font-medium text-danger"}>
          {report.passed ? <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
          <span>
            {report.passed ? "La solution passe tous les tests." : "La solution échoue aux tests."}
            {!report.passed && (report.test || report.message) ? <span className="block break-words font-mono text-xs font-normal">{report.test ?? report.message}</span> : null}
          </span>
        </p>
      ) : null}
      {message ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      ) : null}
      {runner.output.length || runner.result ? <OutputPanel language={block.language} status={runner.status} running={runner.running} output={runner.output} result={runner.result} hideCheck /> : null}
    </div>
  );
}
