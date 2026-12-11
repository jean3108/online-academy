"use client";
import * as React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, RotateCcw, Trophy, XCircle } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress, ProgressRing } from "@/components/ui/progress";
import { submitQuizAttempt } from "@/lib/learning/actions";
import type { AttemptSummary, LessonRenderContext, QuizRenderData, QuizSubmitResult } from "@/lib/learning/types";
import { gradeQuestion, isAnswered, seededShuffle, type PlayerQuestion, type QuestionResult } from "@/lib/quiz/grade";
import type { QuizAnswer, QuizAnswers } from "@/lib/quiz/types";
import { QUESTION_TYPE_LABELS } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";
import { QuestionInput } from "./question-inputs";
import { QuestionReview } from "./question-review";

type Phase = "intro" | "playing" | "submitting" | "result";

export interface QuizPlayerProps {
  quiz: QuizRenderData;
  context: Pick<LessonRenderContext, "mode">;
}

const KIND_LABEL = { practice: "Entraînement", graded: "Quiz noté", final: "Examen final" } as const;

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Réorganise questions et choix pour une nouvelle tentative (le serveur a déjà mélangé la première). */
function reshuffle(quiz: QuizRenderData, round: number): PlayerQuestion[] {
  if (round === 0) return quiz.questions;
  const seed = `${quiz.id}:round:${round}:${Date.now()}`;
  let qs = quiz.shuffleQuestions ? seededShuffle(quiz.questions, `${seed}:q`) : quiz.questions;
  qs = qs.map((q) => {
    if (quiz.shuffleChoices && (q.type === "single" || q.type === "multiple")) return { ...q, choices: seededShuffle(q.choices, `${seed}:${q.id}`) };
    if (q.type === "ordering") return { ...q, items: seededShuffle(q.items, `${seed}:${q.id}:o`) };
    if (q.type === "matching") return { ...q, rights: seededShuffle(q.rights, `${seed}:${q.id}:m`) };
    return q;
  });
  return qs;
}

export function QuizPlayer({ quiz, context }: QuizPlayerProps) {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [round, setRound] = React.useState(0);
  const [questions, setQuestions] = React.useState<PlayerQuestion[]>(quiz.questions);
  const [answers, setAnswers] = React.useState<QuizAnswers>({});
  const [index, setIndex] = React.useState(0);
  const [validated, setValidated] = React.useState<Record<string, QuestionResult>>({});
  const [result, setResult] = React.useState<QuizSubmitResult | null>(null);
  const [attempts, setAttempts] = React.useState<AttemptSummary[]>(quiz.attempts);
  const [error, setError] = React.useState<string | null>(null);
  const [remaining, setRemaining] = React.useState<number | null>(null);
  const startedAt = React.useRef(0);
  const headingRef = React.useRef<HTMLDivElement>(null);
  const answersRef = React.useRef(answers);
  React.useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const submittingRef = React.useRef(false);

  const preview = context.mode === "preview";
  const immediate = quiz.feedback === "immediate" && !!quiz.answerKey;
  const attemptsLeft = quiz.maxAttempts ? Math.max(0, quiz.maxAttempts - attempts.length) : null;
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const total = questions.length;
  const current = questions[index];

  const submit = React.useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPhase("submitting");
    setError(null);
    const durationSec = Math.round((Date.now() - startedAt.current) / 1000);
    try {
      const res = await submitQuizAttempt(quiz.id, answersRef.current, durationSec, preview ? { preview: true } : undefined);
      setResult(res);
      if (res.ok) {
        if (res.saved) setAttempts((prev) => [{ score: res.score, passed: res.passed, at: new Date().toISOString(), durationSec }, ...prev]);
        setPhase("result");
      } else {
        setError(res.error);
        setPhase(res.code === "max_attempts" ? "intro" : "playing");
      }
    } catch {
      setError("La correction n'a pas pu être envoyée. Vérifiez votre connexion puis réessayez.");
      setPhase("playing");
    } finally {
      submittingRef.current = false;
    }
  }, [preview, quiz.id]);

  // Compte à rebours.
  React.useEffect(() => {
    if (phase !== "playing" || !quiz.timeLimitMinutes) return;
    const deadline = startedAt.current + quiz.timeLimitMinutes * 60_000;
    const tick = () => {
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) void submit();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [phase, quiz.timeLimitMinutes, submit]);

  // Focus sur l'énoncé à chaque changement de question.
  React.useEffect(() => {
    if (phase === "playing") headingRef.current?.focus();
  }, [index, phase]);

  function start() {
    setQuestions(reshuffle(quiz, round));
    setAnswers({});
    setValidated({});
    setIndex(0);
    setResult(null);
    setError(null);
    startedAt.current = Date.now();
    setRemaining(quiz.timeLimitMinutes ? quiz.timeLimitMinutes * 60 : null);
    setPhase("playing");
  }

  function restart() {
    setRound((r) => r + 1);
    setPhase("intro");
  }

  const setAnswer = (q: PlayerQuestion, value: QuizAnswer) => setAnswers((prev) => ({ ...prev, [q.id]: value }));

  function validateCurrent() {
    if (!current || !quiz.answerKey) return;
    const key = quiz.answerKey.find((k) => k.id === current.id);
    if (!key) return;
    setValidated((prev) => ({ ...prev, [current.id]: gradeQuestion(key, answers[current.id]) }));
  }

  /* ------------------------------ Introduction ------------------------------ */
  if (phase === "intro") {
    const blocked = attemptsLeft !== null && attemptsLeft <= 0;
    return (
      <section aria-label={`Quiz : ${quiz.title}`} className="my-8 rounded-lg border border-border bg-surface p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={quiz.kind === "practice" ? "info" : "accent"}>{KIND_LABEL[quiz.kind]}</Badge>
          {best !== null ? <Badge variant="outline">Meilleur score : {Math.round(best)} %</Badge> : null}
        </div>
        <h3 className="mt-2 font-display text-xl font-semibold">{quiz.title}</h3>
        {quiz.description ? <p className="mt-1 text-muted">{quiz.description}</p> : null}
        {questions.length === 0 ? (
          <p className="mt-4 text-muted">Ce quiz ne contient pas encore de question.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            <li>
              {total} question{total > 1 ? "s" : ""}
            </li>
            <li>Réussite à partir de {quiz.passingScore} %</li>
            {quiz.timeLimitMinutes ? <li>Durée limitée : {quiz.timeLimitMinutes} min</li> : null}
            <li>
              {quiz.feedback === "immediate" ? "Correction après chaque question" : quiz.feedback === "end" ? "Correction à la fin" : "Score seulement, sans correction"}
            </li>
            {quiz.maxAttempts ? (
              <li>
                Tentatives : {attempts.length} / {quiz.maxAttempts}
              </li>
            ) : null}
          </ul>
        )}
        {error ? (
          <Alert variant="danger" className="mt-4">
            {error}
          </Alert>
        ) : null}
        {attempts.length > 0 ? (
          <div className="mt-4">
            <h4 className="mb-1 text-sm font-semibold">Vos tentatives</h4>
            <ul className="space-y-1 text-sm">
              {attempts.slice(0, 5).map((a, i) => (
                <li key={`${a.at}-${i}`} className="flex items-center gap-2">
                  {a.passed ? <CheckCircle2 aria-hidden="true" className="size-4 text-success" /> : <XCircle aria-hidden="true" className="size-4 text-danger" />}
                  <span className="font-medium">{Math.round(a.score)} %</span>
                  <span className="text-muted">
                    · {new Date(a.at).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · {a.passed ? "réussi" : "non réussi"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-5">
          {blocked ? (
            <Alert variant="warning">Vous avez utilisé toutes vos tentatives pour ce quiz.</Alert>
          ) : (
            <Button onClick={start} disabled={questions.length === 0} size="lg">
              {attempts.length > 0 || round > 0 ? "Recommencer le quiz" : "Commencer le quiz"}
            </Button>
          )}
        </div>
      </section>
    );
  }

  /* -------------------------------- Résultats -------------------------------- */
  if (phase === "result" && result?.ok) {
    const detailed = result.results;
    const canRetry = result.attemptsLeft === null || result.attemptsLeft > 0;
    return (
      <section aria-label={`Résultats : ${quiz.title}`} className="my-8 space-y-5 rounded-lg border border-border bg-surface p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-5">
          <ProgressRing value={result.score} size={96} tone={result.passed ? "success" : "accent"} label="Score" >
            <span className="text-lg font-bold">{Math.round(result.score)}%</span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold" role="status">
              {result.passed ? <Trophy aria-hidden="true" className="size-5 text-success" /> : null}
              {result.passed ? "Bravo, quiz réussi !" : "Pas encore réussi"}
            </h3>
            <p className="text-muted">
              Score : {result.earned} / {result.total} point{result.total > 1 ? "s" : ""}
              {detailed ? ` · ${result.correctCount} question${result.correctCount > 1 ? "s" : ""} sur ${result.questionCount} entièrement juste${result.correctCount > 1 ? "s" : ""}` : ""}
              {" "}· seuil de réussite : {result.passingScore} %
            </p>
            {!result.saved && !preview ? <p className="mt-1 text-sm text-muted">Connectez-vous pour enregistrer vos résultats.</p> : null}
            {preview ? <p className="mt-1 text-sm text-muted">Prévisualisation : cette tentative n&apos;est pas enregistrée.</p> : null}
            {result.attemptsLeft !== null ? <p className="mt-1 text-sm text-muted">Tentatives restantes : {result.attemptsLeft}</p> : null}
          </div>
        </div>

        {detailed ? (
          <div className="space-y-3">
            <h4 className="font-display text-lg font-semibold">Correction détaillée</h4>
            {questions.map((q, i) => {
              const r = detailed.find((x) => x.questionId === q.id);
              if (!r) return null;
              return (
                <details key={q.id} open={!r.correct} className="rounded-md border border-border bg-bg p-3 [&_summary]:cursor-pointer">
                  <summary className="flex items-center gap-2 font-medium">
                    {r.correct ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-success" /> : <XCircle aria-hidden="true" className="size-4 shrink-0 text-danger" />}
                    <span>Question {i + 1}</span>
                    <span className="text-sm font-normal text-muted">· {QUESTION_TYPE_LABELS[q.type]}</span>
                  </summary>
                  <div className="mt-3 space-y-3">
                    <MarkdownClient>{q.prompt}</MarkdownClient>
                    <QuestionReview question={q} answer={answers[q.id]} result={r} />
                  </div>
                </details>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted">La correction détaillée n&apos;est pas affichée pour ce quiz.</p>
        )}
        {canRetry ? (
          <Button variant="outline" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" /> Recommencer
          </Button>
        ) : (
          <Alert variant="warning">Vous avez utilisé toutes vos tentatives pour ce quiz.</Alert>
        )}
      </section>
    );
  }

  /* --------------------------------- Questions --------------------------------- */
  if (!current) return null;
  const isLast = index === total - 1;
  const currentResult = validated[current.id];
  const answeredCount = questions.filter((q) => isAnswered(q.type, answers[q.id])).length;
  const currentAnswered = isAnswered(current.type, answers[current.id]);
  const unanswered = total - answeredCount;
  const lowTime = remaining !== null && remaining <= 60;

  return (
    <section aria-label={`Quiz : ${quiz.title}`} className="my-8 space-y-4 rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">
          <span className="sr-only">{quiz.title} — </span>Question {index + 1} sur {total}
        </p>
        {remaining !== null ? (
          <p className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold tabular-nums", lowTime ? "bg-danger-soft text-danger" : "bg-subtle text-fg")}>
            <Clock aria-hidden="true" className="size-4" />
            <span className="sr-only">Temps restant : </span>
            <span role="timer" aria-live={lowTime && remaining % 15 === 0 ? "polite" : "off"}>{formatClock(remaining)}</span>
          </p>
        ) : null}
      </div>
      <Progress value={((index + (currentResult ? 1 : 0)) / total) * 100} label={`Progression du quiz : question ${index + 1} sur ${total}`} size="sm" />

      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{QUESTION_TYPE_LABELS[current.type]}</Badge>
          <span className="text-xs text-muted">
            {current.points} point{current.points > 1 ? "s" : ""}
          </span>
        </div>
        <div ref={headingRef} tabIndex={-1} className="text-lg font-semibold leading-snug outline-none">
          <span className="sr-only">Question {index + 1} : </span>
          <MarkdownClient>{current.prompt}</MarkdownClient>
        </div>
      </div>

      {currentResult ? (
        <QuestionReview question={current} answer={answers[current.id]} result={currentResult} />
      ) : (
        <QuestionInput key={current.id} question={current} value={answers[current.id]} onChange={(v) => setAnswer(current, v)} disabled={phase === "submitting"} />
      )}
      {error ? <Alert variant="danger">{error}</Alert> : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <Button variant="ghost" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0 || phase === "submitting" || immediate}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Précédent
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          {unanswered > 0 && isLast && !immediate ? <span className="text-sm text-warning">{unanswered} question{unanswered > 1 ? "s" : ""} sans réponse</span> : null}
          {immediate && !currentResult ? (
            <Button onClick={validateCurrent} disabled={!currentAnswered}>
              Valider ma réponse
            </Button>
          ) : isLast ? (
            <Button onClick={submit} loading={phase === "submitting"} disabled={immediate && !currentResult}>
              Terminer le quiz
            </Button>
          ) : (
            <Button onClick={() => setIndex((i) => i + 1)}>
              Question suivante <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
