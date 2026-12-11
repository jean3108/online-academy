"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { saveAssignmentAction } from "@/lib/teaching/engagement-actions";

export interface AssignmentInitial {
  id: string;
  title: string;
  instructions: string;
  maxScore: number;
  dueAt: string;
  lessonId: string;
}

export function AssignmentForm({ courseId, lessons, initial }: { courseId: string; lessons: { id: string; title: string }[]; initial?: AssignmentInitial }) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [instructions, setInstructions] = React.useState(initial?.instructions ?? "");
  const [maxScore, setMaxScore] = React.useState(String(initial?.maxScore ?? 20));
  const [dueAt, setDueAt] = React.useState(initial?.dueAt ?? "");
  const [lessonId, setLessonId] = React.useState(initial?.lessonId ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveAssignmentAction(courseId, initial?.id ?? null, { title, instructions, maxScore: Number(maxScore), dueAt: dueAt || null, lessonId: lessonId || null });
      if (res.ok) {
        toast.success(initial ? "Devoir modifié." : "Devoir créé : les étudiants inscrits sont notifiés.");
        if (!initial) {
          setTitle("");
          setInstructions("");
          setDueAt("");
        }
        router.refresh();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 self-start rounded-lg border border-border bg-surface p-4 sm:p-5" aria-label={initial ? "Modifier le devoir" : "Nouveau devoir"}>
      <h2 className="font-display text-lg font-semibold">{initial ? "Modifier le devoir" : "Nouveau devoir"}</h2>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <Field label="Titre" required>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
      </Field>
      <MarkdownField label="Consigne (Markdown)" value={instructions} onChange={setInstructions} rows={7} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Barème (note maximale)" required>
          <Input type="number" min={1} max={1000} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
        </Field>
        <Field label="Échéance (facultative)">
          <Input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
        </Field>
      </div>
      <Field label="Leçon associée (facultatif)">
        <Select value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
          <option value="">Aucune</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit" loading={pending}>
        {initial ? "Enregistrer" : "Créer le devoir"}
      </Button>
    </form>
  );
}
