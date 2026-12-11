"use client";
/** Îlots interactifs des questions / réponses (formulaires, votes, actions de modération). */
import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Pin, ThumbsUp, Trash2 } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  acceptAnswerAction,
  answerQuestionAction,
  askQuestionAction,
  deleteAnswerAction,
  deleteQuestionAction,
  editAnswerAction,
  editQuestionAction,
  togglePinAction,
  toggleVoteAction,
} from "@/lib/qa/actions";
import { cn } from "@/lib/utils";

function MarkdownEditor({ id, label, value, onChange, rows = 5, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  const [preview, setPreview] = React.useState(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <button type="button" onClick={() => setPreview((p) => !p)} aria-pressed={preview} className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          {preview ? "Modifier" : "Aperçu"}
        </button>
      </div>
      {preview ? (
        <div className="min-h-24 rounded-md border border-border bg-surface-2 p-3" aria-live="polite">
          {value.trim() ? <MarkdownClient>{value}</MarkdownClient> : <p className="text-sm text-muted">Rien à prévisualiser pour l&apos;instant.</p>}
        </div>
      ) : (
        <Textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={10_000} />
      )}
      <p className="text-xs text-muted">Markdown accepté : **gras**, `code`, listes, blocs de code avec ```.</p>
    </div>
  );
}

/** Formulaire « Poser une question » (replié par défaut). */
export function AskForm({ courseId, lessonId, scopeLabel }: { courseId: string; lessonId: string | null; scopeLabel: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [visibility, setVisibility] = React.useState<"public" | "private">("public");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const uid = React.useId();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await askQuestionAction({ courseId, lessonId, title, body, visibility });
      if (!res.ok) return setError(res.error);
      toast.success(visibility === "private" ? "Question privée envoyée aux enseignants." : "Votre question est publiée.");
      setTitle("");
      setBody("");
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} variant="primary">
        Poser une question
      </Button>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-surface p-4 shadow-sm" aria-label="Poser une question">
      <p className="text-sm text-muted">Votre question sera rattachée à : {scopeLabel}</p>
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-t`} className="text-sm font-medium">
          Titre
        </label>
        <Input id={`${uid}-t`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required minLength={5} placeholder="Ex. : Pourquoi ma boucle ne s'arrête-t-elle jamais ?" />
      </div>
      <MarkdownEditor id={`${uid}-b`} label="Détails" value={body} onChange={setBody} placeholder="Décrivez votre problème, ce que vous avez essayé…" />
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Visibilité</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["public", "Publique", "Visible par les étudiants du cours et les enseignants."],
              ["private", "Privée", "Visible uniquement par vous et les enseignants du cours."],
            ] as const
          ).map(([value, label, hint]) => (
            <label key={value} className={cn("flex cursor-pointer items-start gap-2 rounded-md border p-3 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring", visibility === value ? "border-primary bg-primary-soft" : "border-border")}>
              <input type="radio" name={`${uid}-v`} value={value} checked={visibility === value} onChange={() => setVisibility(value)} className="mt-1 accent-[var(--color-primary)]" />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-xs text-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending}>
          Publier la question
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  );
}

export function AnswerForm({ questionId }: { questionId: string }) {
  const router = useRouter();
  const [body, setBody] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const uid = React.useId();
  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await answerQuestionAction({ questionId, body });
      if (!res.ok) return setError(res.error);
      setBody("");
      toast.success("Réponse publiée.");
      router.refresh();
    });
  }
  return (
    <form onSubmit={submit} className="space-y-3" aria-label="Répondre">
      <MarkdownEditor id={`${uid}-a`} label="Votre réponse" value={body} onChange={setBody} rows={4} />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        Répondre
      </Button>
    </form>
  );
}

export function VoteButton({ questionId, count, voted, disabled }: { questionId: string; count: number; voted: boolean; disabled?: boolean }) {
  const router = useRouter();
  const [override, setState] = React.useState<{ count: number; voted: boolean } | null>(null);
  const state = override ?? { count, voted };
  const [pending, start] = React.useTransition();
  return (
    <Button
      variant={state.voted ? "secondary" : "outline"}
      size="sm"
      disabled={disabled || pending}
      aria-pressed={state.voted}
      aria-label={`Cette question est utile (${state.count} vote${state.count > 1 ? "s" : ""})`}
      onClick={() =>
        start(async () => {
          const res = await toggleVoteAction(questionId);
          if (!res.ok) { toast.error(res.error); return; }
          setState({ count: res.count, voted: res.voted });
          router.refresh();
        })
      }
    >
      <ThumbsUp aria-hidden="true" className="size-4" /> Utile · {state.count}
    </Button>
  );
}

export function QuestionActions({ question, isAuthor, canModerate, afterDeleteHref }: { question: { id: string; title: string; body: string; isPinned: boolean }; isAuthor: boolean; canModerate: boolean; afterDeleteHref: string }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [title, setTitle] = React.useState(question.title);
  const [body, setBody] = React.useState(question.body);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const uid = React.useId();

  if (editing) {
    return (
      <form
        className="mt-3 space-y-3 rounded-md border border-border bg-surface-2 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          start(async () => {
            const res = await editQuestionAction({ id: question.id, title, body });
            if (!res.ok) return setError(res.error);
            setEditing(false);
            router.refresh();
          });
        }}
      >
        <Input aria-label="Titre de la question" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        <MarkdownEditor id={`${uid}-eb`} label="Détails" value={body} onChange={setBody} />
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" size="sm" loading={pending}>Enregistrer</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Annuler</Button>
        </div>
      </form>
    );
  }
  return (
    <>
      <div className="flex flex-wrap gap-1">
        {isAuthor ? (
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" className="size-4" /> Modifier
          </Button>
        ) : null}
        {isAuthor || canModerate ? (
          <Button variant="ghost" size="sm" onClick={() => setConfirm(true)}>
            <Trash2 aria-hidden="true" className="size-4" /> Supprimer
          </Button>
        ) : null}
        {canModerate ? (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={question.isPinned}
            onClick={() =>
              start(async () => {
                const res = await togglePinAction(question.id);
                if (!res.ok) toast.error(res.error);
                router.refresh();
              })
            }
          >
            <Pin aria-hidden="true" className="size-4" /> {question.isPinned ? "Désépingler" : "Épingler"}
          </Button>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        tone="danger"
        title="Supprimer cette question ?"
        description="La question et toutes ses réponses seront définitivement supprimées."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          const res = await deleteQuestionAction(question.id);
          if (!res.ok) return void toast.error(res.error);
          toast.success("Question supprimée.");
          router.push(afterDeleteHref);
          router.refresh();
        }}
      />
    </>
  );
}

export function AnswerActions({ answer, canAccept, canEdit, canDelete }: { answer: { id: string; body: string; isAccepted: boolean }; canAccept: boolean; canEdit: boolean; canDelete: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [body, setBody] = React.useState(answer.body);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const uid = React.useId();

  if (editing) {
    return (
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          start(async () => {
            const res = await editAnswerAction({ id: answer.id, body });
            if (!res.ok) return setError(res.error);
            setEditing(false);
            router.refresh();
          });
        }}
      >
        <MarkdownEditor id={`${uid}-ea`} label="Modifier la réponse" value={body} onChange={setBody} rows={4} />
        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" size="sm" loading={pending}>Enregistrer</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Annuler</Button>
        </div>
      </form>
    );
  }
  return (
    <>
      <div className="mt-2 flex flex-wrap gap-1">
        {canAccept ? (
          <Button
            variant={answer.isAccepted ? "secondary" : "outline"}
            size="sm"
            loading={pending}
            onClick={() =>
              start(async () => {
                const res = await acceptAnswerAction(answer.id);
                if (!res.ok) { toast.error(res.error); return; }
                toast.success(res.accepted ? "Réponse acceptée." : "Acceptation retirée.");
                router.refresh();
              })
            }
          >
            <Check aria-hidden="true" className="size-4" /> {answer.isAccepted ? "Retirer l'acceptation" : "Accepter cette réponse"}
          </Button>
        ) : null}
        {canEdit ? (
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" className="size-4" /> Modifier
          </Button>
        ) : null}
        {canDelete ? (
          <Button variant="ghost" size="sm" onClick={() => setConfirm(true)}>
            <Trash2 aria-hidden="true" className="size-4" /> Supprimer
          </Button>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        tone="danger"
        title="Supprimer cette réponse ?"
        confirmLabel="Supprimer"
        onConfirm={async () => {
          const res = await deleteAnswerAction(answer.id);
          if (!res.ok) return void toast.error(res.error);
          router.refresh();
        }}
      />
    </>
  );
}

