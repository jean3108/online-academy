"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { deleteFaqAction, reorderFaqsAction, saveFaqAction } from "@/lib/teaching/engagement-actions";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  lessonId: string | null;
}

export function FaqManager({ courseId, initial, lessons }: { courseId: string; initial: FaqItem[]; lessons: { id: string; title: string }[] }) {
  const router = useRouter();
  const [items, setItems] = React.useState(initial);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- resynchronisation avec les données serveur après router.refresh()
  React.useEffect(() => setItems(initial), [initial]);
  const [editing, setEditing] = React.useState<FaqItem | "new" | null>(null);
  const [toDelete, setToDelete] = React.useState<FaqItem | null>(null);
  const lessonTitle = (id: string | null) => lessons.find((l) => l.id === id)?.title;

  const reorder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    const res = await reorderFaqsAction(courseId, next.map((f) => f.id));
    if (!res.ok) {
      toast.error(res.error);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted">Les questions fréquentes sont affichées sur la page publique du cours. Vous pouvez en rattacher à une leçon précise.</p>
        {editing === null ? (
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden="true" /> Nouvelle question
          </Button>
        ) : null}
      </div>

      {editing ? (
        <FaqForm
          key={editing === "new" ? "new" : editing.id}
          courseId={courseId}
          item={editing === "new" ? null : editing}
          lessons={lessons}
          onDone={() => {
            setEditing(null);
            router.refresh();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      {items.length === 0 && !editing ? (
        <EmptyState title="Aucune question fréquente" description="Ajoutez les réponses aux questions que vos étudiants posent le plus souvent." />
      ) : (
        <ol className="space-y-3">
          {items.map((f, i) => (
            <li key={f.id} className="rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-base font-semibold">{f.question}</h2>
                  {f.lessonId ? <Badge variant="outline" className="mt-1">Leçon : {lessonTitle(f.lessonId) ?? "—"}</Badge> : null}
                </div>
                <div className="flex shrink-0 items-center">
                  <Button size="icon" variant="ghost" className="size-8" aria-label={`Monter la question « ${f.question} »`} disabled={i === 0} onClick={() => reorder(i, -1)}>
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-8" aria-label={`Descendre la question « ${f.question} »`} disabled={i === items.length - 1} onClick={() => reorder(i, 1)}>
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-8" aria-label={`Modifier la question « ${f.question} »`} onClick={() => setEditing(f)}>
                    <Pencil className="size-4" aria-hidden="true" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-8 text-danger" aria-label={`Supprimer la question « ${f.question} »`} onClick={() => setToDelete(f)}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="mt-2 text-sm">
                <MarkdownClient>{f.answer}</MarkdownClient>
              </div>
            </li>
          ))}
        </ol>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        tone="danger"
        title="Supprimer cette question ?"
        description={toDelete ? `« ${toDelete.question} » sera retirée de la FAQ du cours.` : undefined}
        confirmLabel="Supprimer"
        onConfirm={async () => {
          if (!toDelete) return;
          const res = await deleteFaqAction(courseId, toDelete.id);
          if (res.ok) {
            toast.success("Question supprimée.");
            router.refresh();
          } else toast.error(res.error);
        }}
      />
    </div>
  );
}

function FaqForm({ courseId, item, lessons, onDone, onCancel }: { courseId: string; item: FaqItem | null; lessons: { id: string; title: string }[]; onDone: () => void; onCancel: () => void }) {
  const [question, setQuestion] = React.useState(item?.question ?? "");
  const [answer, setAnswer] = React.useState(item?.answer ?? "");
  const [lessonId, setLessonId] = React.useState(item?.lessonId ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveFaqAction(courseId, item?.id ?? null, { question, answer, lessonId: lessonId || null });
      if (res.ok) {
        toast.success(item ? "Question modifiée." : "Question ajoutée.");
        onDone();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-border-strong bg-surface p-4 sm:p-5" aria-label={item ? "Modifier la question" : "Nouvelle question"}>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <Field label="Question" required>
        <Input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} autoFocus />
      </Field>
      <MarkdownField label="Réponse (Markdown)" value={answer} onChange={setAnswer} rows={6} />
      <Field label="Rattacher à une leçon (facultatif)">
        <Select value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
          <option value="">Toutes les leçons (question générale)</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex gap-2">
        <Button type="submit" loading={pending}>
          Enregistrer
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
