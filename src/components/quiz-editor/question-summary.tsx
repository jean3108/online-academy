import { Check, X } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import type { QuizQuestion } from "@/lib/quiz/types";

/** Lecture seule d'une question avec sa correction (cartes de propositions, aperçu enseignant). */
export function QuestionSummary({ question: q }: { question: QuizQuestion }) {
  return (
    <div className="space-y-3 text-sm">
      <MarkdownClient>{q.prompt}</MarkdownClient>
      {(q.type === "single" || q.type === "multiple") && (
        <ul className="space-y-1.5">
          {q.choices.map((c) => (
            <li key={c.id} className="flex items-start gap-2">
              {c.correct ? <Check aria-label="Bonne réponse" className="mt-0.5 size-4 shrink-0 text-success" /> : <X aria-label="Mauvaise réponse" className="mt-0.5 size-4 shrink-0 text-faint" />}
              <span className={c.correct ? "font-medium" : "text-muted"}>
                <MarkdownClient inline>{c.text}</MarkdownClient>
                {c.feedback ? <span className="block text-xs text-muted">{c.feedback}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      )}
      {q.type === "truefalse" && <p>Réponse : <strong>{q.answer ? "Vrai" : "Faux"}</strong></p>}
      {q.type === "short" && (
        <p>
          Réponse(s) acceptée(s) : <strong>{q.answers.join(" · ")}</strong>
        </p>
      )}
      {q.type === "numeric" && (
        <p>
          Réponse : <strong>{q.answer}{q.unit ? ` ${q.unit}` : ""}</strong>
          {q.tolerance ? ` (± ${q.tolerance})` : ""}
        </p>
      )}
      {q.type === "ordering" && (
        <ol className="list-decimal space-y-1 pl-5">
          {q.items.map((i, n) => (
            <li key={n}>{i}</li>
          ))}
        </ol>
      )}
      {q.type === "matching" && (
        <ul className="space-y-1">
          {q.pairs.map((p, n) => (
            <li key={n}>
              {p.left} <span aria-hidden="true">↔</span>
              <span className="sr-only">associé à</span> {p.right}
            </li>
          ))}
        </ul>
      )}
      {q.explanation ? (
        <div className="rounded-md bg-subtle px-3 py-2 text-xs text-muted">
          <span className="font-medium text-fg">Explication : </span>
          <MarkdownClient inline>{q.explanation}</MarkdownClient>
        </div>
      ) : null}
    </div>
  );
}
