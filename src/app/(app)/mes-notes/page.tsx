import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, or, sql } from "drizzle-orm";
import { Download, NotebookPen } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes notes" };

const esc = (v: string) => v.replace(/[\\%_]/g, (c) => `\\${c}`);

export default async function MyNotesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser("/mes-notes");
  const { q } = await searchParams;
  const term = q?.trim().slice(0, 100);
  const pattern = term ? `%${esc(term)}%` : null;
  const rows = await db
    .select({ id: s.notes.id, body: s.notes.body, updatedAt: s.notes.updatedAt, lessonTitle: s.lessons.title, lessonSlug: s.lessons.slug, courseTitle: s.courses.title, courseSlug: s.courses.slug, courseId: s.courses.id })
    .from(s.notes)
    .innerJoin(s.lessons, eq(s.lessons.id, s.notes.lessonId))
    .innerJoin(s.courses, eq(s.courses.id, s.notes.courseId))
    .where(and(eq(s.notes.userId, user.id), pattern ? or(sql`${s.notes.body} like ${pattern} escape '\\'`, sql`${s.lessons.title} like ${pattern} escape '\\'`) : undefined))
    .orderBy(desc(s.notes.updatedAt));
  const groups = new Map<string, { title: string; slug: string; notes: typeof rows }>();
  for (const r of rows) {
    const g = groups.get(r.courseId) ?? { title: r.courseTitle, slug: r.courseSlug, notes: [] };
    g.notes.push(r);
    groups.set(r.courseId, g);
  }

  return (
    <>
      <PageHeader
        title="Mes notes"
        description="Toutes vos notes de leçon, regroupées par cours."
        actions={
          rows.length ? (
            <a href="/mes-notes/export" className={buttonVariants({ variant: "outline" })} download>
              <Download aria-hidden="true" className="size-4" /> Exporter en Markdown
            </a>
          ) : null
        }
      />
      <form method="get" role="search" className="mb-6 flex max-w-xl gap-2">
        <input type="search" name="q" defaultValue={term ?? ""} aria-label="Rechercher dans mes notes" placeholder="Rechercher dans mes notes…" className="h-10 flex-1 rounded-md border border-border-strong bg-surface px-3 text-sm placeholder:text-faint focus-visible:outline-2 focus-visible:outline-ring" />
        <button type="submit" className={buttonVariants({ variant: "outline" })}>
          Rechercher
        </button>
      </form>
      {rows.length === 0 ? (
        <EmptyState icon={<NotebookPen />} title={term ? "Aucune note ne correspond" : "Vous n'avez pas encore pris de notes"} description={term ? "Essayez d'autres mots-clés." : "Dans une leçon, l'onglet « Notes » enregistre automatiquement ce que vous écrivez."} />
      ) : (
        <div className="space-y-8">
          {[...groups.values()].map((g) => (
            <section key={g.slug} aria-labelledby={`c-${g.slug}`}>
              <h2 id={`c-${g.slug}`} className="mb-3 font-display text-xl font-semibold">
                {g.title}
              </h2>
              <ul className="space-y-3">
                {g.notes.map((n) => (
                  <li key={n.id} className="rounded-lg border border-border bg-surface p-4 shadow-sm">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <Link href={`/apprendre/${n.courseSlug}/${n.lessonSlug}?onglet=notes`} className="font-medium text-primary underline-offset-4 hover:underline">
                        {n.lessonTitle}
                      </Link>
                      <span className="text-xs text-muted">Modifiée {formatRelative(n.updatedAt)}</span>
                    </div>
                    <Markdown>{n.body}</Markdown>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
