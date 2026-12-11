"use client";
import * as React from "react";
import { Check, X } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import type { PlayerQuestion, QuestionResult } from "@/lib/quiz/grade";
import type { QuizAnswer } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <>
      <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
      <span className="sr-only">Correct. </span>
    </>
  ) : (
    <>
      <X aria-hidden="true" className="size-4 shrink-0 text-danger" />
      <span className="sr-only">Incorrect. </span>
    </>
  );
}

/** Correction d'une question : réponse donnée, bonne réponse, retours par choix et explication. */
export function QuestionReview({ question, answer, result }: { question: PlayerQuestion; answer: QuizAnswer | undefined; result: QuestionResult }) {
  const c = result.correction;
  return (
    <div className="space-y-3 text-sm" data-testid="question-review">
      <p
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
          result.correct ? "bg-success-soft text-success" : result.partial ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger",
        )}
        role="status"
      >
        {result.correct ? "Bonne réponse" : result.partial ? "Partiellement juste" : result.answered ? "Réponse incorrecte" : "Sans réponse"}
        <span className="font-normal">
          · {result.earned} / {result.points} pt{result.points > 1 ? "s" : ""}
        </span>
      </p>

      {(c.type === "single" || c.type === "multiple") && (question.type === "single" || question.type === "multiple") ? (
        <ul className="space-y-1.5">
          {question.choices.map((ch) => {
            const chosen = c.type === "multiple" ? Array.isArray(answer) && answer.includes(ch.id) : answer === ch.id;
            const right = c.correctChoiceIds.includes(ch.id);
            return (
              <li key={ch.id} className={cn("rounded-md border p-2.5", right ? "border-success/50 bg-success-soft" : chosen ? "border-danger/50 bg-danger-soft" : "border-border")}>
                <div className="flex items-start gap-2">
                  {right || chosen ? <Mark ok={right} /> : <span className="size-4 shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <MarkdownClient inline>{ch.text}</MarkdownClient>
                    {chosen ? <span className="ml-2 text-xs text-muted">(votre choix)</span> : null}
                    {c.choiceFeedback[ch.id] && (chosen || right) ? <p className="mt-1 text-muted">{c.choiceFeedback[ch.id]}</p> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {c.type === "truefalse" ? (
        <p>
          Votre réponse : <strong>{typeof answer === "boolean" ? (answer ? "Vrai" : "Faux") : "—"}</strong> · Bonne réponse : <strong>{c.answer ? "Vrai" : "Faux"}</strong>
        </p>
      ) : null}

      {c.type === "short" ? (
        <p>
          Votre réponse : <strong>{typeof answer === "string" && answer.trim() ? answer : "—"}</strong>
          {!result.correct ? (
            <>
              {" "}
              · {c.regex ? "Format attendu" : c.answers.length > 1 ? "Réponses acceptées" : "Réponse attendue"} : <strong>{c.answers.join(" / ")}</strong>
            </>
          ) : null}
        </p>
      ) : null}

      {c.type === "numeric" ? (
        <p>
          Votre réponse : <strong>{answer === null || answer === undefined || answer === "" ? "—" : String(answer)}</strong> · Réponse attendue :{" "}
          <strong>
            {c.answer}
            {c.unit ? ` ${c.unit}` : ""}
          </strong>
          {c.tolerance > 0 ? <span className="text-muted"> (± {c.tolerance})</span> : null}
        </p>
      ) : null}

      {c.type === "ordering" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 font-medium">Votre ordre</p>
            <ol className="space-y-1">
              {(Array.isArray(answer) ? answer : []).map((it, i) => (
                <li key={i} className={cn("flex items-center gap-2 rounded-sm px-2 py-1", result.itemCorrectness?.[i] ? "bg-success-soft" : "bg-danger-soft")}>
                  <Mark ok={!!result.itemCorrectness?.[i]} /> <span>{i + 1}. {it}</span>
                </li>
              ))}
              {!Array.isArray(answer) || answer.length === 0 ? <li className="text-muted">—</li> : null}
            </ol>
          </div>
          <div>
            <p className="mb-1 font-medium">Ordre attendu</p>
            <ol className="space-y-1">
              {c.items.map((it, i) => (
                <li key={i} className="rounded-sm bg-subtle px-2 py-1">{i + 1}. {it}</li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}

      {c.type === "matching" ? (
        <ul className="space-y-1">
          {c.pairs.map((p) => {
            const given = answer && typeof answer === "object" && !Array.isArray(answer) ? answer[p.left] : undefined;
            const ok = result.pairCorrectness?.[p.left] === true;
            return (
              <li key={p.left} className={cn("flex flex-wrap items-center gap-x-2 rounded-sm px-2 py-1", ok ? "bg-success-soft" : "bg-danger-soft")}>
                <Mark ok={ok} />
                <strong>{p.left}</strong> → {ok ? p.right : <><s className="text-muted">{given || "—"}</s> <span>{p.right}</span></>}
              </li>
            );
          })}
        </ul>
      ) : null}

      {result.explanation ? (
        <div className="rounded-md border-l-4 border-info bg-info-soft p-3">
          <p className="mb-1 font-semibold">Explication</p>
          <MarkdownClient>{result.explanation}</MarkdownClient>
        </div>
      ) : null}
    </div>
  );
}
