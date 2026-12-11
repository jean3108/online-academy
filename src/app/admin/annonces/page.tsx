import type { Metadata } from "next";
import { desc, eq, and, isNull } from "drizzle-orm";
import { ActionButton, ActionForm, AField } from "@/components/admin/action-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";
import { db } from "@/db";
import { announcements, users } from "@/db/schema";
import { createAnnouncement, deleteAnnouncement } from "@/lib/admin/misc-actions";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Annonces · Administration" };
export const dynamic = "force-dynamic";

export default async function AnnouncementsAdminPage() {
  await requireRole("admin");
  const rows = await db
    .select({ a: announcements, author: users.name })
    .from(announcements)
    .leftJoin(users, eq(users.id, announcements.authorId))
    .where(and(isNull(announcements.courseId), isNull(announcements.cohortId)))
    .orderBy(desc(announcements.createdAt))
    .limit(50);
  return (
    <>
      <PageHeader title="Annonces globales" description="Messages destinés à tout le site (hors annonces de cours ou de classes, gérées par les enseignants)." />
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Nouvelle annonce</CardTitle>
        </CardHeader>
        <CardContent>
          <ActionForm action={createAnnouncement} submitLabel="Publier l'annonce" resetOnSuccess>
            <AField name="title" label="Titre" required>
              <Input maxLength={160} />
            </AField>
            <AField name="body" label="Message (Markdown)" required>
              <Textarea rows={4} maxLength={4000} />
            </AField>
          </ActionForm>
        </CardContent>
      </Card>
      <section aria-label="Annonces publiées" className="space-y-3">
        {rows.length === 0 ? <p className="text-sm text-muted">Aucune annonce globale.</p> : null}
        {rows.map(({ a, author }) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold">{a.title}</h2>
                <p className="text-xs text-muted">
                  {formatDateTime(a.createdAt)} · {author ?? "Compte supprimé"}
                </p>
              </div>
              <ActionButton action={deleteAnnouncement.bind(null, a.id)} confirm={{ title: "Supprimer cette annonce ?", description: a.title, confirmLabel: "Supprimer" }}>
                Supprimer
              </ActionButton>
            </div>
            <div className="mt-3 text-sm">
              <Markdown>{a.body}</Markdown>
            </div>
          </Card>
        ))}
      </section>
    </>
  );
}
