import type { Metadata } from "next";
import Link from "next/link";
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import { FilterBar, FilterField, filterControl, one, parsePage } from "@/components/admin/bits";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import { auditLog, users } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Journal d'audit · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 30;

function parseDay(value: string): Date | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin");
  const sp = await searchParams;
  const action = one(sp.action).trim().slice(0, 60);
  const entity = one(sp.entite).trim().slice(0, 40);
  const actor = one(sp.acteur).trim().slice(0, 100);
  const from = parseDay(one(sp.du));
  const to = parseDay(one(sp.au));
  const page = parsePage(sp.page);
  const esc = (v: string) => `%${v.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const where = and(
    action ? sql`${auditLog.action} like ${esc(action)} escape '\\'` : undefined,
    entity ? eq(auditLog.entity, entity) : undefined,
    actor ? sql`(${users.name} like ${esc(actor)} escape '\\' or ${users.email} like ${esc(actor)} escape '\\')` : undefined,
    from ? gte(auditLog.createdAt, from) : undefined,
    to ? lt(auditLog.createdAt, new Date(to.getTime() + 86400_000)) : undefined,
  );
  const [[{ n: total }], rows, entities] = await Promise.all([
    db.select({ n: count() }).from(auditLog).leftJoin(users, eq(users.id, auditLog.actorId)).where(where),
    db
      .select({ l: auditLog, actorName: users.name })
      .from(auditLog)
      .leftJoin(users, eq(users.id, auditLog.actorId))
      .where(where)
      .orderBy(desc(auditLog.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.selectDistinct({ entity: auditLog.entity }).from(auditLog),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (action) u.set("action", action);
    if (entity) u.set("entite", entity);
    if (actor) u.set("acteur", actor);
    if (from) u.set("du", one(sp.du));
    if (to) u.set("au", one(sp.au));
    if (p > 1) u.set("page", String(p));
    return `/admin/journal${u.size ? `?${u}` : ""}`;
  };
  const filtered = Boolean(action || entity || actor || from || to);
  return (
    <>
      <PageHeader title="Journal d'audit" description={`${total} événement(s) ${filtered ? "correspondant aux filtres" : "enregistré(s)"}. Toutes les actions d'administration y sont tracées.`} />
      <FilterBar action="/admin/journal">
        <FilterField label="Action (contient)" grow>
          <input type="search" name="action" defaultValue={action} placeholder="user.role_changed…" className={filterControl} />
        </FilterField>
        <FilterField label="Entité">
          <select name="entite" defaultValue={entity} className={filterControl}>
            <option value="">Toutes</option>
            {entities.filter((e) => e.entity).map((e) => (
              <option key={e.entity} value={e.entity!}>{e.entity}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Acteur">
          <input type="search" name="acteur" defaultValue={actor} className={filterControl} />
        </FilterField>
        <FilterField label="Du">
          <input type="date" name="du" defaultValue={one(sp.du)} className={filterControl} />
        </FilterField>
        <FilterField label="Au">
          <input type="date" name="au" defaultValue={one(sp.au)} className={filterControl} />
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>Filtrer</button>
        {filtered ? <Link href="/admin/journal" className={buttonVariants({ variant: "ghost" })}>Réinitialiser</Link> : null}
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="Aucun événement" description="Le journal est vide pour ces filtres." />
      ) : (
        <Table caption="Journal d'audit">
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Acteur</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entité</TableHead>
              <TableHead>Détails</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ l, actorName }) => (
              <TableRow key={l.id}>
                <TableCell className="whitespace-nowrap text-muted">{formatDateTime(l.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap">{actorName ?? (l.actorId ? "Compte supprimé" : "Système")}</TableCell>
                <TableCell><code className="text-xs">{l.action}</code></TableCell>
                <TableCell className="whitespace-nowrap text-muted">{l.entity ?? "—"}{l.entityId ? ` · ${l.entityId.slice(0, 12)}` : ""}</TableCell>
                <TableCell className="max-w-md">
                  {l.meta && Object.keys(l.meta).length > 0 ? (
                    <details>
                      <summary className="cursor-pointer text-primary">Voir</summary>
                      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-sm bg-subtle p-2 font-mono text-xs">{JSON.stringify(l.meta, null, 2)}</pre>
                    </details>
                  ) : (
                    "—"
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? <Pagination className="mt-6" page={Math.min(page, pageCount)} pageCount={pageCount} hrefFor={hrefFor} /> : null}
    </>
  );
}
