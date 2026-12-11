"use client";
import * as React from "react";
import { RotateCcw, Settings2, Sparkles, Target } from "lucide-react";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { QuizRenderData } from "@/lib/learning/types";
import { startPracticeAction } from "../actions";

type Difficulty = "facile" | "moyen" | "difficile" | "mixte";
interface Props {
  courses: { id: string; title: string; emoji: string | null }[];
  weakCount: number;
  provider: { label: string; real: boolean };
}
interface Session {
  quiz: QuizRenderData;
  courseTitle: string;
  providerLabel: string;
  real: boolean;
  notes: string[];
  settings: { target: string; count: number; difficulty: Difficulty };
}

export function PracticeClient({ courses, weakCount, provider }: Props) {
  const [target, setTarget] = React.useState(courses[0]?.id ?? "");
  const [count, setCount] = React.useState(8);
  const [difficulty, setDifficulty] = React.useState<Difficulty>("mixte");
  const [session, setSession] = React.useState<Session | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  async function start(settings = { target, count, difficulty }) {
    setLoading(true);
    setError(null);
    const res = await startPracticeAction(settings).catch(() => ({ ok: false as const, error: "La requête a échoué. Vérifiez votre connexion puis réessayez." }));
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSession({ quiz: res.quiz, courseTitle: res.courseTitle, providerLabel: res.provider.label, real: res.provider.real, notes: res.notes, settings });
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  if (session) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-xl font-semibold outline-none">
            {session.courseTitle}
          </h2>
          <Badge variant={session.real ? "success" : "warning"}>{session.real ? "Généré par IA" : "Mode démonstration (sans IA)"}</Badge>
        </div>
        {session.notes.map((n) => (
          <Alert key={n} variant="info">
            {n}
          </Alert>
        ))}
        {error ? <Alert variant="danger">{error}</Alert> : null}
        <QuizPlayer key={session.quiz.id} quiz={session.quiz} context={{ mode: "learn" }} />
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button onClick={() => start(session.settings)} loading={loading} disabled={loading}>
            <RotateCcw aria-hidden="true" className="size-4" /> Rejouer avec de nouvelles questions
          </Button>
          <Button variant="outline" onClick={() => setSession(null)} disabled={loading}>
            <Settings2 aria-hidden="true" className="size-4" /> Changer les réglages
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card className="p-6">
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          void start();
        }}
      >
        <Field label="Sujet" htmlFor="pr-target" className="sm:col-span-2">
          <Select id="pr-target" value={target} onChange={(e) => setTarget(e.target.value)}>
            {weakCount > 0 ? <option value="weak">Mes points faibles ({weakCount} question(s) ratée(s))</option> : null}
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji ? `${c.emoji} ` : ""}
                {c.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nombre de questions" htmlFor="pr-count">
          <Select id="pr-count" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[5, 8, 10, 15].map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Difficulté" htmlFor="pr-diff">
          <Select id="pr-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            <option value="mixte">Mixte</option>
            <option value="facile">Facile</option>
            <option value="moyen">Moyenne</option>
            <option value="difficile">Difficile</option>
          </Select>
        </Field>
        {weakCount === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
            <Target aria-hidden="true" className="size-4" /> L&apos;option « Mes points faibles » apparaîtra dès que vous aurez raté des questions de quiz.
          </p>
        ) : null}
        {error ? (
          <div className="sm:col-span-2" role="alert">
            <Alert variant="danger">{error}</Alert>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" size="lg" loading={loading} disabled={loading || !target}>
            <Sparkles aria-hidden="true" className="size-4" /> Générer mon quiz
          </Button>
          {loading ? (
            <span role="status" className="flex items-center gap-2 text-sm text-muted">
              <Spinner size="sm" label="Génération en cours…" /> Préparation de vos questions…
            </span>
          ) : null}
          <span className="ml-auto text-xs text-muted">{provider.real ? `Questions générées par ${provider.label}` : "Mode démonstration (sans IA) : questions tirées de vos leçons et de la banque du cours."}</span>
        </div>
      </form>
    </Card>
  );
}
