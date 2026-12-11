import type { Metadata } from "next";
import Link from "next/link";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { FilterBar, FilterField, filterControl, one, parsePage } from "@/components/admin/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { db } from "@/db";
import { emailOutbox } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "E-mails · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;
const STATUS = { sent: { label: "Envoyé", variant: "success" }, failed: { label: "Échec", variant: "danger" }, logged: { label: "Journalisé (non envoyé)", variant: "neutral" } } as const;

export default async function EmailsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin");
  const sp = await searchParams;
  const status = one(sp.statut);
  const q = one(sp.q).trim().slice(0, 100);
  const page = parsePage(sp.page);
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const where = and(
    status === "sent" || status === "failed" || status === "logged" ? eq(emailOutbox.status, status) : undefined,
    q ? sql`(${emailOutbox.to} like ${pattern} escape '\\' or ${emailOutbox.subject} like ${pattern} escape '\\')` : undefined,
  );
  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: count() }).from(emailOutbox).where(where),
    db.select().from(emailOutbox).where(where).orderBy(desc(emailOutbox.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (status) u.set("statut", status);
    if (q) u.set("q", q);
    if (p > 1) u.set("page", String(p));
    return `/admin/emails${u.size ? `?${u}` : ""}`;
  };
  return (
    <>
      <PageHeader title="Boîte d'envoi" description="Tous les e-mails émis par la plateforme. Sans fournisseur configuré, ils sont seulement journalisés ici." />
      <FilterBar action="/admin/emails">
        <FilterField label="Destinataire ou objet" grow>
          <input type="search" name="q" defaultValue={q} className={filterControl} />
        </FilterField>
        <FilterField label="Statut">
          <select name="statut" defaultValue={status} className={filterControl}>
            <option value="">Tous</option>
            <option value="sent">Envoyés</option>
            <option value="failed">En échec</option>
            <option value="logged">Journalisés</option>
          </select>
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>Filtrer</button>
        {q || status ? <Link href="/admin/emails" className={buttonVariants({ variant: "ghost" })}>Réinitialiser</Link> : null}
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="Aucun e-mail" description="Aucun message ne correspond à ces filtres." />
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className="rounded-lg border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 truncate font-medium">{m.subject}</p>
                <Badge variant={STATUS[m.status].variant}>{STATUS[m.status].label}</Badge>
              </div>
              <p className="text-sm text-muted">
                À {m.to} · {formatDateTime(m.createdAt)}
              </p>
              {m.error ? <p className="mt-1 text-sm text-danger">Erreur : {m.error}</p> : null}
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-primary">Aperçu du message</summary>
                {/* Contenu isolé : bac à sable sans script ni accès à la page. */}
                <iframe title={`Aperçu : ${m.subject}`} sandbox="" srcDoc={m.html} className="mt-2 h-72 w-full rounded-md border border-border bg-white" />
              </details>
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 ? <Pagination className="mt-6" page={Math.min(page, pageCount)} pageCount={pageCount} hrefFor={hrefFor} /> : null}
    </>
  );
}
