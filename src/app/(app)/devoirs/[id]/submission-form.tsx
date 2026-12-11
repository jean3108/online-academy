"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { submitAssignmentAction } from "../actions";

export function SubmissionForm({ assignmentId, initialContent }: { assignmentId: string; initialContent: string }) {
  const router = useRouter();
  const [content, setContent] = React.useState(initialContent);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitAssignmentAction(assignmentId, content);
      if (res.ok) {
        toast.success("Rendu enregistré.");
        router.refresh();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <MarkdownField label="Votre réponse (Markdown)" value={content} onChange={setContent} rows={12} noPreview />
      <p className="text-xs text-muted">Vous pouvez utiliser le Markdown : titres, listes, blocs de code.</p>
      <Button type="submit" loading={pending}>
        {initialContent ? "Mettre à jour mon rendu" : "Déposer mon rendu"}
      </Button>
    </form>
  );
}
