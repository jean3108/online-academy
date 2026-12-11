import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { getManagedCourse } from "@/lib/teaching/access";
import { formatDateTime } from "@/lib/utils";
import { AnnouncementsManager, DeleteAnnouncement } from "./announcements-manager";

export const metadata: Metadata = { title: "Annonces du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function AnnouncementsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);
  const rows = await db.select({ a: s.announcements, author: s.users.name }).from(s.announcements).innerJoin(s.users, eq(s.users.id, s.announcements.authorId)).where(eq(s.announcements.courseId, id)).orderBy(desc(s.announcements.createdAt));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <AnnouncementsManager courseId={id} />
      <section aria-labelledby="past-ann">
        <h2 id="past-ann" className="mb-3 font-display text-lg font-semibold">
          Annonces publiées
        </h2>
        {rows.length === 0 ? (
          <p className="text-sm text-muted">Aucune annonce pour le moment.</p>
        ) : (
          <ul className="space-y-3">
            {rows.map(({ a, author }) => (
              <li key={a.id} className="rounded-lg border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-medium">{a.title}</h3>
                  <DeleteAnnouncement courseId={id} announcementId={a.id} title={a.title} />
                </div>
                <p className="mb-2 text-xs text-muted">
                  {author} · {formatDateTime(a.createdAt)}
                </p>
                <div className="text-sm">
                  <MarkdownClient>{a.body}</MarkdownClient>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
