"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { BookmarkCheck, CheckCircle2, Lock, Pin, PinOff, Send, Sparkles, XCircle } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn, formatRelative } from "@/lib/utils";
import { acceptAnswerAction, promoteToFaqAction, replyAction, setQuestionStatusAction, suggestAnswerAction, togglePinAction } from "../actions";

export interface InboxAnswer {
  id: string;
  body: string;
  authorName: string;
  isInstructor: boolean;
  isAccepted: boolean;
  createdAt: string;
}
export interface InboxQuestion {
  id: string;
  title: string;
  body: string;
  visibility: "public" | "private";
  status: "open" | "answered" | "closed";
  isPinned: boolean;
  createdAt: string;
  courseTitle: string;
  lessonTitle: string | null;
  authorName: string;
  answers: InboxAnswer[];
  promoted: boolean;
}

const STATUS = { open: { label: "Sans réponse", variant: "warning" }, answered: { label: "Répondue", variant: "success" }, closed: { label: "Clôturée", variant: "neutral" } } as const;

export function QuestionCard({ question: q, aiReal }: { question: InboxQuestion; aiReal: boolean }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(q.status === "open");
  const [reply, setReply] = React.useState("");
  const [preview, setPreview] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const [suggesting, setSuggesting] = React.useState(false);
  const [draftNote, setDraftNote] = React.useState<string | null>(null);
  const [faqOpen, setFaqOpen] = React.useState(false);
  const panelId = `q-${q.id}`;

  function run<T extends { ok: boolean }>(fn: () => Promise<T | { ok: false; error: string }>, success?: string, after?: () => void) {
    startTransition(async () => {
      const res = await fn().catch(() => ({ ok: false as const, error: "La requête a échoué. Réessayez." }));
      if (!res.ok) {
        toast.error("Action impossible", { description: "error" in res ? res.error : undefined });
        return;
      }
      if (success) toast.success(success);
      after?.();
      router.refresh();
    });
  }

  async function suggest() {
    setSuggesting(true);
    const res = await suggestAnswerAction(q.id).catch(() => ({ ok: false as const, error: "La requête a échoué. Réessayez." }));
    setSuggesting(false);
    if (!res.ok) return toast.error("Suggestion impossible", { description: res.error });
    setReply(res.draft);
    setPreview(false);
    setDraftNote(res.real ? "Brouillon généré par IA à partir de la leçon : relisez-le avant d'envoyer." : "Brouillon fabriqué sans IA (extraits de la leçon) : reformulez-le avant d'envoyer.");
  }

  const lastInstructor = [...q.answers].reverse().find((a) => a.isInstructor && a.isAccepted) ?? [...q.answers].reverse().find((a) => a.isInstructor);
  const status = STATUS[q.status];

  return (
    <Card className={cn("overflow-hidden", q.isPinned && "border-primary/50")}>
      <div className="flex items-start gap-3 p-4">
        <button type="button" className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-ring" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant={status.variant}>{status.label}</Badge>
            {q.visibility === "private" ? (
              <Badge variant="outline">
                <Lock aria-hidden="true" className="mr-1 size-3" /> Privée
              </Badge>
            ) : (
              <Badge variant="outline">Publique</Badge>
            )}
            {q.isPinned ? (
              <Badge variant="primary">
                <Pin aria-hidden="true" className="mr-1 size-3" /> Épinglée
              </Badge>
            ) : null}
            {q.promoted ? <Badge variant="info">Dans la FAQ</Badge> : null}
          </div>
          <h2 className="font-display text-base font-semibold">{q.title}</h2>
          <p className="mt-1 text-sm text-muted">
            {q.authorName} · {q.courseTitle}
            {q.lessonTitle ? ` › ${q.lessonTitle}` : ""} · {formatRelative(q.createdAt)}
          </p>
        </button>
      </div>

      {open ? (
        <div id={panelId} className="space-y-5 border-t border-border p-4">
          <MarkdownClient>{q.body}</MarkdownClient>

          {q.answers.length > 0 ? (
            <ul className="space-y-3" aria-label="Réponses">
              {q.answers.map((a) => (
                <li key={a.id} className={cn("rounded-md border p-3", a.isAccepted ? "border-success/50 bg-success-soft" : "border-border bg-subtle")}>
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="font-medium text-fg">{a.authorName}</span>
                    {a.isInstructor ? <Badge variant="primary">Enseignant</Badge> : null}
                    {a.isAccepted ? (
                      <Badge variant="success">
                        <CheckCircle2 aria-hidden="true" className="mr-1 size-3" /> Réponse acceptée
                      </Badge>
                    ) : null}
                    <span>{formatRelative(a.createdAt)}</span>
                    <Button type="button" variant="link" size="sm" className="ml-auto h-auto p-0" disabled={pending} onClick={() => run(() => acceptAnswerAction(a.id), a.isAccepted ? "Réponse non acceptée" : "Réponse acceptée")}>
                      {a.isAccepted ? "Retirer l'acceptation" : "Accepter cette réponse"}
                    </Button>
                  </div>
                  <MarkdownClient>{a.body}</MarkdownClient>
                </li>
              ))}
            </ul>
          ) : null}

          {q.status === "closed" ? (
            <Alert variant="info">Cette question est clôturée. Rouvrez-la pour y répondre.</Alert>
          ) : (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                run(() => replyAction(q.id, reply), "Réponse envoyée", () => {
                  setReply("");
                  setDraftNote(null);
                  setPreview(false);
                });
              }}
            >
              <div className="flex items-center justify-between">
                <label htmlFor={`reply-${q.id}`} className="text-sm font-medium">
                  Votre réponse (Markdown)
                </label>
                <Button type="button" variant="link" size="sm" onClick={() => setPreview((p) => !p)} aria-pressed={preview}>
                  {preview ? "Modifier" : "Aperçu"}
                </Button>
              </div>
              {preview ? (
                <div className="min-h-28 rounded-md border border-border bg-surface px-3 py-2">
                  <MarkdownClient>{reply || "*Rien à prévisualiser.*"}</MarkdownClient>
                </div>
              ) : (
                <Textarea id={`reply-${q.id}`} rows={6} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Expliquez, donnez un exemple de code…" maxLength={10000} />
              )}
              {draftNote ? <p className="text-xs text-warning">{draftNote}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="sm" loading={pending} disabled={pending || reply.trim().length < 2}>
                  <Send aria-hidden="true" className="size-4" /> Répondre
                </Button>
                <Button type="button" size="sm" variant="outline" loading={suggesting} disabled={suggesting || pending} onClick={suggest}>
                  <Sparkles aria-hidden="true" className="size-4" /> Suggérer une réponse {aiReal ? "(IA)" : "(démo)"}
                </Button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(() => togglePinAction(q.id), q.isPinned ? "Question désépinglée" : "Question épinglée")}>
              {q.isPinned ? <PinOff aria-hidden="true" className="size-4" /> : <Pin aria-hidden="true" className="size-4" />} {q.isPinned ? "Désépingler" : "Épingler"}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(() => setQuestionStatusAction(q.id, q.status === "closed" ? "open" : "closed"), q.status === "closed" ? "Question rouverte" : "Question clôturée")}>
              <XCircle aria-hidden="true" className="size-4" /> {q.status === "closed" ? "Rouvrir" : "Clôturer"}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={q.promoted} onClick={() => setFaqOpen(true)}>
              <BookmarkCheck aria-hidden="true" className="size-4" /> {q.promoted ? "Déjà dans la FAQ" : "Promouvoir en FAQ"}
            </Button>
          </div>
        </div>
      ) : null}

      {faqOpen ? (
        <PromoteDialog
          question={q}
          initialAnswer={lastInstructor?.body ?? ""}
          onClose={() => setFaqOpen(false)}
          onDone={() => {
            setFaqOpen(false);
            toast.success("Question ajoutée à la FAQ du cours");
            router.refresh();
          }}
        />
      ) : null}
    </Card>
  );
}

function PromoteDialog({ question: q, initialAnswer, onClose, onDone }: { question: InboxQuestion; initialAnswer: string; onClose: () => void; onDone: () => void }) {
  const isPrivate = q.visibility === "private";
  // Une question privée peut contenir des informations personnelles : on ne reprend que son titre, à reformuler.
  const [faqQuestion, setFaqQuestion] = React.useState(q.title);
  const [faqAnswer, setFaqAnswer] = React.useState(initialAnswer);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [confirmedPrivate, setConfirmedPrivate] = React.useState(!isPrivate);

  async function submit() {
    setPending(true);
    setError(null);
    const res = await promoteToFaqAction(q.id, { question: faqQuestion, answer: faqAnswer }).catch(() => ({ ok: false as const, error: "La requête a échoué. Réessayez." }));
    setPending(false);
    if (!res.ok) return setError(res.error);
    onDone();
  }

  return (
    <Dialog open onOpenChange={(o) => (!o && !pending ? onClose() : undefined)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Promouvoir en FAQ</DialogTitle>
          <DialogDescription>La FAQ du cours sera visible de tous. Relisez et modifiez le texte avant de publier.</DialogDescription>
        </DialogHeader>
        {isPrivate ? (
          <Alert variant="warning" title="Question privée">
            <p>Cette question a été posée en privé. Reformulez-la sans nom ni information personnelle : seul son titre est repris ci-dessous.</p>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-[var(--color-primary)]" checked={confirmedPrivate} onChange={(e) => setConfirmedPrivate(e.target.checked)} /> J&apos;ai reformulé le texte de façon anonyme.
            </label>
          </Alert>
        ) : null}
        <Field label="Question de la FAQ" htmlFor={`faq-q-${q.id}`} required>
          <Input id={`faq-q-${q.id}`} value={faqQuestion} maxLength={300} onChange={(e) => setFaqQuestion(e.target.value)} />
        </Field>
        <Field label="Réponse (Markdown)" htmlFor={`faq-a-${q.id}`} required>
          <Textarea id={`faq-a-${q.id}`} rows={8} value={faqAnswer} onChange={(e) => setFaqAnswer(e.target.value)} />
        </Field>
        {faqAnswer.trim() ? (
          <div className="rounded-md border border-border bg-subtle px-3 py-2">
            <p className="mb-1 text-xs font-medium text-muted">Aperçu de la réponse</p>
            <MarkdownClient>{faqAnswer}</MarkdownClient>
          </div>
        ) : null}
        {error ? <Alert variant="danger">{error}</Alert> : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Annuler
          </Button>
          <Button onClick={submit} loading={pending} disabled={pending || !confirmedPrivate}>
            Publier dans la FAQ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
