"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { gradeSubmissionAction } from "@/lib/teaching/engagement-actions";
import { inputClass } from "@/components/editor/fields";

export function GradeForm({ courseId, submissionId, maxScore, studentName, initialGrade, initialFeedback }: { courseId: string; submissionId: string; maxScore: number; studentName: string; initialGrade: number | null; initialFeedback: string }) {
  const router = useRouter();
  const [grade, setGrade] = React.useState(initialGrade === null ? "" : String(initialGrade));
  const [feedback, setFeedback] = React.useState(initialFeedback);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const value = grade.trim() === "" ? null : Number(grade.replace(",", "."));
    if (value !== null && !Number.isFinite(value)) {
      setError("La note doit être un nombre.");
      return;
    }
    startTransition(async () => {
      const res = await gradeSubmissionAction(courseId, submissionId, { grade: value, feedback });
      if (res.ok) {
        toast.success(`Évaluation de ${studentName} enregistrée.`);
        router.refresh();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="mt-3 grid gap-3 sm:grid-cols-[8rem_1fr]">
      <Field label={`Note /${maxScore}`} error={error}>
        <Input value={grade} onChange={(e) => setGrade(e.target.value)} inputMode="decimal" />
      </Field>
      <Field label="Commentaire pour l'étudiant">
        {(p) => <textarea {...p} value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={2} className={inputClass} maxLength={5000} />}
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="sm" loading={pending}>
          Enregistrer la note
        </Button>
      </div>
    </form>
  );
}
