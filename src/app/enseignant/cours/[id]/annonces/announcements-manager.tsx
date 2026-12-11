"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { deleteAnnouncementAction, publishAnnouncementAction } from "@/lib/teaching/engagement-actions";

export function AnnouncementsManager({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await publishAnnouncementAction(courseId, { title, body });
      if (res.ok) {
        toast.success(res.notified > 0 ? `Annonce publiée : ${res.notified} étudiant${res.notified > 1 ? "s" : ""} notifié${res.notified > 1 ? "s" : ""}.` : "Annonce publiée (aucun inscrit à notifier pour le moment).");
        setTitle("");
        setBody("");
        router.refresh();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 self-start rounded-lg border border-border bg-surface p-4 sm:p-5">
      <h2 className="font-display text-lg font-semibold">Nouvelle annonce</h2>
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <Field label="Titre" required>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
      </Field>
      <MarkdownField label="Message (Markdown)" value={body} onChange={setBody} rows={6} noPreview />
      <p className="text-xs text-muted">Chaque étudiant inscrit reçoit une notification.</p>
      <Button type="submit" loading={pending}>
        Publier l&apos;annonce
      </Button>
    </form>
  );
}

export function DeleteAnnouncement({ courseId, announcementId, title }: { courseId: string; announcementId: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button size="icon" variant="ghost" className="size-8 shrink-0 text-danger" aria-label={`Supprimer l'annonce « ${title} »`} onClick={() => setOpen(true)}>
        <Trash2 className="size-4" aria-hidden="true" />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        tone="danger"
        title="Supprimer cette annonce ?"
        description="Les notifications déjà envoyées restent dans la boîte des étudiants."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          const res = await deleteAnnouncementAction(courseId, announcementId);
          if (res.ok) {
            toast.success("Annonce supprimée.");
            router.refresh();
          } else toast.error(res.error);
        }}
      />
    </>
  );
}
