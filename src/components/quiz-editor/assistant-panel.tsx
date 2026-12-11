"use client";
import * as React from "react";
import { Check, ChevronDown, Pencil, RefreshCw, Send, Sparkles, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { generateProposalsAction, recordDecisionsAction, refineProposalAction, type ProviderBadge } from "@/lib/ai/quiz-actions";
import { LEVEL_LABELS, type Level } from "@/lib/ai/types";
import { checkQuestion } from "@/lib/ai/validate";
import { QUESTION_TYPE_LABELS, questionTypes, type QuestionType, type QuizQuestion } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";
import { QuestionForm } from "./question-form";
import { QuestionSummary } from "./question-summary";
import type { AssistantInit, LessonOption } from "./types";

type Refine = "regenerate" | "harder" | "easier" | "rephrase" | "distractors";
const REFINE: { mode: Refine; label: string }[] = [
  { mode: "regenerate", label: "Régénérer cette question" },
  { mode: "harder", label: "Plus difficile" },
  { mode: "easier", label: "Plus facile" },
  { mode: "rephrase", label: "Reformuler" },
  { mode: "distractors", label: "Améliorer les distracteurs" },
];

interface Card {
  pid: string;
  question: QuizQuestion;
  busy?: boolean;
  editing?: boolean;
}
interface Msg {
  role: "user" | "assistant";
  content: string;
}

let counter = 0;
const pid = () => `p${Date.now().toString(36)}${counter++}`;

export interface AssistantPanelProps {
  quizId: string;
  lessons: LessonOption[];
  init: AssistantInit;
  /** Énoncés déjà présents dans le quiz (pour éviter les doublons). */
  existingPrompts: () => string[];
  onAccept: (q: QuizQuestion) => void;
}

export function AssistantPanel({ quizId, lessons, init, existingPrompts, onAccept }: AssistantPanelProps) {
  const [provider, setProvider] = React.useState<ProviderBadge>(init.provider);
  const [quota, setQuota] = React.useState<number | null>(init.quotaRemaining);
  const [sourceKind, setSourceKind] = React.useState<"course" | "module" | "lessons" | "text">("course");
  const modules = React.useMemo(() => Array.from(new Map(lessons.map((l) => [l.moduleId, l.moduleTitle])).entries()), [lessons]);
  const [moduleId, setModuleId] = React.useState(modules[0]?.[0] ?? "");
  const [lessonIds, setLessonIds] = React.useState<string[]>([]);
  const [text, setText] = React.useState("");
  const [count, setCount] = React.useState(5);
  const [types, setTypes] = React.useState<QuestionType[]>(["single", "truefalse", "short", "multiple"]);
  const [mix, setMix] = React.useState({ facile: 2, moyen: 2, difficile: 1 });
  const [level, setLevel] = React.useState<Level>("comprehension");
  const [instruction, setInstruction] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [messages, setMessages] = React.useState<Msg[]>(init.thread?.messages ?? []);
  const decided = React.useRef({ accepted: init.thread?.accepted ?? [], rejected: init.thread?.rejected ?? [] });
  const generationId = React.useRef<string | null>(init.thread?.generationId ?? null);
  const [cards, setCards] = React.useState<Card[]>(() => {
    const done = new Set([...(init.thread?.accepted ?? []), ...(init.thread?.rejected ?? [])]);
    return (init.thread?.proposals ?? []).filter((q) => !done.has(q.prompt)).map((question) => ({ pid: pid(), question }));
  });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState<string[]>([]);
  const [hasThread, setHasThread] = React.useState(Boolean(init.thread));
  const [settingsOpen, setSettingsOpen] = React.useState(!init.thread);
  const liveRef = React.useRef<HTMLDivElement>(null);

  const source = React.useMemo(() => {
    if (sourceKind === "module") return { kind: "module" as const, moduleId };
    if (sourceKind === "lessons") return { kind: "lessons" as const, lessonIds };
    if (sourceKind === "text") return { kind: "text" as const, text };
    return { kind: "course" as const };
  }, [sourceKind, moduleId, lessonIds, text]);

  const sourceError =
    sourceKind === "lessons" && lessonIds.length === 0
      ? "Choisissez au moins une leçon."
      : sourceKind === "text" && text.trim().length < 40
        ? "Collez un texte d'au moins 40 caractères."
        : sourceKind === "module" && !moduleId
          ? "Choisissez un module."
          : lessons.length === 0 && sourceKind !== "text"
            ? "Ce cours n'a pas encore de leçon : collez un texte à la place."
            : null;

  async function run(opts: { continueThread: boolean; instruction: string }) {
    const problem = sourceError ?? (types.length === 0 ? "Choisissez au moins un type de question." : null);
    if (problem) {
      setSettingsOpen(true);
      return setError(problem);
    }
    setBusy(true);
    setError(null);
    setNotes([]);
    const res = await generateProposalsAction({
      quizId,
      source,
      params: { count, types, mix, level, instruction: opts.instruction.trim() || undefined },
      accepted: decided.current.accepted,
      rejected: decided.current.rejected,
      existing: existingPrompts(),
      continueThread: opts.continueThread,
    }).catch(() => ({ ok: false as const, error: "La requête a échoué. Vérifiez votre connexion puis réessayez." }));
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setProvider(res.provider);
    setQuota(res.quotaRemaining);
    setNotes(res.notes);
    generationId.current = res.generationId;
    setHasThread(true);
    setSettingsOpen(false);
    setMessages((m) => [...m, { role: "user", content: res.userMessage }, { role: "assistant", content: `${res.proposals.length} proposition(s) ajoutée(s) ci-dessous.` }]);
    setCards((c) => [...res.proposals.map((question) => ({ pid: pid(), question })), ...c]);
    requestAnimationFrame(() => liveRef.current?.scrollIntoView({ block: "nearest" }));
  }

  function persistDecisions() {
    if (!generationId.current) return;
    void recordDecisionsAction({ generationId: generationId.current, ...decided.current });
  }

  function accept(card: Card) {
    const problems = checkQuestion(card.question);
    if (problems.length) {
      toast.error("Cette proposition est incomplète.", { description: problems[0] });
      setCards((c) => c.map((x) => (x.pid === card.pid ? { ...x, editing: true } : x)));
      return;
    }
    onAccept({ ...card.question, id: card.question.id });
    decided.current.accepted = [...decided.current.accepted, card.question.prompt];
    persistDecisions();
    setCards((c) => c.filter((x) => x.pid !== card.pid));
  }

  function reject(card: Card) {
    decided.current.rejected = [...decided.current.rejected, card.question.prompt];
    persistDecisions();
    setCards((c) => c.filter((x) => x.pid !== card.pid));
  }

  async function refine(card: Card, mode: Refine) {
    setCards((c) => c.map((x) => (x.pid === card.pid ? { ...x, busy: true } : x)));
    const res = await refineProposalAction({ quizId, question: card.question, mode, source, existing: existingPrompts() }).catch(() => ({
      ok: false as const,
      error: "La requête a échoué. Réessayez.",
    }));
    if (!res.ok) {
      toast.error("Modification impossible", { description: res.error });
      setCards((c) => c.map((x) => (x.pid === card.pid ? { ...x, busy: false } : x)));
      return;
    }
    setProvider(res.provider);
    setQuota(res.quotaRemaining);
    if (res.note) toast.info(res.note);
    // L'ancienne version est traitée comme « rejetée » pour que l'IA ne la reproduise pas.
    decided.current.rejected = [...decided.current.rejected, card.question.prompt];
    persistDecisions();
    setCards((c) => c.map((x) => (x.pid === card.pid ? { pid: x.pid, question: res.question } : x)));
  }

  const toggleType = (t: QuestionType) => setTypes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const toggleLesson = (id: string) => setLessonIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <section aria-labelledby="assistant-title" className="flex flex-col gap-4">
      <div>
        <h2 id="assistant-title" className="flex items-center gap-2 font-display text-lg font-semibold">
          <Sparkles aria-hidden="true" className="size-5 text-primary" /> Assistant de création
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <Badge variant={provider.real ? "success" : "warning"}>{provider.real ? provider.label : "Mode démonstration (sans IA)"}</Badge>
          {provider.model ? <span className="text-muted">{provider.model}</span> : null}
          {quota !== null ? <span className="text-muted">{quota} appel(s) restant(s) aujourd&apos;hui</span> : null}
        </div>
        {!provider.real ? (
          <p className="mt-2 text-xs text-muted">
            Aucune clé d&apos;IA n&apos;est configurée : les questions sont fabriquées à partir des termes en gras, définitions, listes et exemples de vos leçons. Pour une génération par IA, l&apos;administrateur doit définir ANTHROPIC_API_KEY.
          </p>
        ) : null}
      </div>

      <Card className="p-4">
        <button
          type="button"
          className="flex min-h-9 w-full items-center justify-between text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring"
          aria-expanded={settingsOpen}
          aria-controls="ai-settings"
          onClick={() => setSettingsOpen((o) => !o)}
        >
          Paramètres de génération
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", settingsOpen && "rotate-180")} />
        </button>
        <div id="ai-settings" hidden={!settingsOpen} className="mt-4 space-y-4">
        <Field label="Source des questions" htmlFor="ai-source">
          <Select id="ai-source" value={sourceKind} onChange={(e) => setSourceKind(e.target.value as typeof sourceKind)}>
            <option value="course">Tout le cours</option>
            <option value="module">Un module</option>
            <option value="lessons">Des leçons choisies</option>
            <option value="text">Un texte collé</option>
          </Select>
        </Field>
        {sourceKind === "module" && (
          <Field label="Module" htmlFor="ai-module">
            <Select id="ai-module" value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
              {modules.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {sourceKind === "lessons" && (
          <fieldset className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-2">
            <legend className="px-1 text-sm font-medium">Leçons</legend>
            {lessons.map((l) => (
              <label key={l.id} className="flex min-h-9 items-start gap-2 text-sm">
                <Checkbox className="mt-0.5" checked={lessonIds.includes(l.id)} onCheckedChange={() => toggleLesson(l.id)} />
                <span>
                  {l.title} <span className="text-xs text-muted">· {l.moduleTitle}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {sourceKind === "text" && (
          <Field label="Texte source" htmlFor="ai-text" hint="Cours, article ou notes : l'assistant s'en tient à ce texte.">
            <Textarea id="ai-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Nombre de questions" htmlFor="ai-count">
            <Input id="ai-count" type="number" min={1} max={15} value={count} onChange={(e) => setCount(Math.min(15, Math.max(1, Number(e.target.value) || 1)))} />
          </Field>
          <Field label="Niveau visé" htmlFor="ai-level">
            <Select id="ai-level" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              {(Object.keys(LEVEL_LABELS) as Level[]).map((l) => (
                <option key={l} value={l}>
                  {LEVEL_LABELS[l]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <fieldset>
          <legend className="mb-1 text-sm font-medium">Types de questions</legend>
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            {questionTypes.map((t) => (
              <label key={t} className="flex min-h-9 items-center gap-2 text-sm">
                <Checkbox checked={types.includes(t)} onCheckedChange={() => toggleType(t)} />
                {QUESTION_TYPE_LABELS[t]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-sm font-medium">Répartition de la difficulté</legend>
          <div className="grid grid-cols-3 gap-2">
            {(["facile", "moyen", "difficile"] as const).map((d) => (
              <Field key={d} label={d.charAt(0).toUpperCase() + d.slice(1)} htmlFor={`ai-mix-${d}`}>
                <Input id={`ai-mix-${d}`} type="number" min={0} max={10} value={mix[d]} onChange={(e) => setMix((m) => ({ ...m, [d]: Math.min(10, Math.max(0, Number(e.target.value) || 0)) }))} />
              </Field>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">Poids relatifs (ex. 2 / 2 / 1).</p>
        </fieldset>

        <Field label="Consigne libre (facultatif)" htmlFor="ai-instruction">
          <Textarea id="ai-instruction" rows={2} value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Ex. insister sur les boucles for, éviter le jargon…" />
        </Field>

        </div>
        <Button type="button" className="mt-4 w-full" onClick={() => run({ continueThread: false, instruction })} loading={busy} disabled={busy}>
          <Sparkles aria-hidden="true" className="size-4" /> {hasThread ? "Générer de nouvelles propositions" : "Générer des propositions"}
        </Button>
      </Card>

      <div ref={liveRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
        {busy ? (
          <div className="flex items-center gap-3 rounded-md border border-border bg-subtle px-3 py-3 text-sm">
            <Spinner size="sm" label="Génération en cours…" />
            <div>
              <p className="font-medium">Génération en cours…</p>
              <p className="text-xs text-muted">{provider.real ? "Le modèle rédige vos questions (10 à 40 secondes)." : "Analyse des leçons…"}</p>
            </div>
          </div>
        ) : null}
        {notes.map((n) => (
          <p key={n} className="mb-2 text-xs text-muted">
            {n}
          </p>
        ))}
      </div>
      {error ? (
        <Alert variant="danger" title="La génération a échoué">
          {error}
        </Alert>
      ) : null}

      {hasThread ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const m = message.trim();
            if (!m || busy) return;
            setMessage("");
            void run({ continueThread: true, instruction: m });
          }}
        >
          <label htmlFor="ai-message" className="text-sm font-medium">
            Affiner avec un message
          </label>
          <div className="flex gap-2">
            <Input id="ai-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex. ajoute 3 questions sur les boucles" maxLength={500} />
            <Button type="submit" size="icon" aria-label="Envoyer le message" disabled={busy || !message.trim()}>
              <Send aria-hidden="true" className="size-4" />
            </Button>
          </div>
          {messages.length > 0 ? (
            <details className="text-xs text-muted">
              <summary className="cursor-pointer">Historique de la conversation ({messages.length})</summary>
              <ul className="mt-2 space-y-1">
                {messages.slice(-12).map((m, i) => (
                  <li key={i} className={cn("rounded px-2 py-1", m.role === "user" ? "bg-primary-soft text-fg" : "bg-subtle")}>
                    <span className="font-medium">{m.role === "user" ? "Vous" : "Assistant"} : </span>
                    {m.content.length > 160 ? `${m.content.slice(0, 160)}…` : m.content}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </form>
      ) : null}

      {cards.length > 0 ? (
        <div>
          <h3 className="mb-2 text-sm font-semibold">
            Propositions à examiner <Badge variant="primary">{cards.length}</Badge>
          </h3>
          <ul className="space-y-3">
            {cards.map((card) => (
              <li key={card.pid}>
                <ProposalCard
                  card={card}
                  onAccept={() => accept(card)}
                  onReject={() => reject(card)}
                  onRefine={(m) => refine(card, m)}
                  onEdit={(q) => setCards((c) => c.map((x) => (x.pid === card.pid ? { ...x, question: q } : x)))}
                  onToggleEdit={() => setCards((c) => c.map((x) => (x.pid === card.pid ? { ...x, editing: !x.editing } : x)))}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function ProposalCard({
  card,
  onAccept,
  onReject,
  onRefine,
  onEdit,
  onToggleEdit,
}: {
  card: Card;
  onAccept: () => void;
  onReject: () => void;
  onRefine: (m: Refine) => void;
  onEdit: (q: QuizQuestion) => void;
  onToggleEdit: () => void;
}) {
  const q = card.question;
  return (
    <Card className={cn("space-y-3 border-primary/30 p-4", card.busy && "opacity-70")} aria-busy={card.busy}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{QUESTION_TYPE_LABELS[q.type]}</Badge>
        {q.difficulty ? <Badge variant={q.difficulty === "facile" ? "success" : q.difficulty === "moyen" ? "info" : "danger"}>{q.difficulty}</Badge> : null}
        {card.busy ? <Spinner size="sm" label="Modification en cours…" /> : null}
      </div>
      {card.editing ? <QuestionForm question={q} onChange={onEdit} errors={checkQuestion(q)} idPrefix={`prop-${card.pid}`} /> : <QuestionSummary question={q} />}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={onAccept} disabled={card.busy}>
          <Check aria-hidden="true" className="size-4" /> Accepter
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onReject} disabled={card.busy}>
          <X aria-hidden="true" className="size-4" /> Rejeter
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onToggleEdit} disabled={card.busy} aria-pressed={card.editing === true}>
          <Pencil aria-hidden="true" className="size-4" /> {card.editing ? "Terminer" : "Modifier"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="ghost" disabled={card.busy}>
              <RefreshCw aria-hidden="true" className="size-4" /> Affiner <ChevronDown aria-hidden="true" className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {REFINE.map((r) => (
              <DropdownMenuItem key={r.mode} onSelect={() => onRefine(r.mode)}>
                {r.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
