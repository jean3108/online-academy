import type { Metadata } from "next";
import Link from "next/link";
import { and, count, eq, or, sql } from "drizzle-orm";
import { ActionButton, ActionSelect } from "@/components/admin/action-form";
import { FilterBar, FilterField, SourceBadge, filterControl, one, parsePage } from "@/components/admin/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import * as s from "@/db/schema";
import { setProgramStatus, toggleFeatured } from "@/lib/admin/catalog-actions";
import { getSiteSettings } from "@/lib/admin/settings";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Parcours · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

const STATUS_OPTIONS = [
  { value: "draft", label: "Brouillon" },
  { value: "published", label: "Publié" },
  { value: "archived", label: "Archivé" },
];

export default async function ProgramsAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin");
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const status = one(sp.statut);
  const page = parsePage(sp.page);
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const where = and(
    q ? or(sql`${s.programs.title} like ${pattern} escape '\\'`, sql`${s.programs.slug} like ${pattern} escape '\\'`) : undefined,
    status === "draft" || status === "published" || status === "archived" ? eq(s.programs.status, status) : undefined,
  );
  const [[{ n: total }], rows, settings] = await Promise.all([
    db.select({ n: count() }).from(s.programs).where(where),
    db
      .select({
        p: s.programs,
        school: s.schools.name,
        courses: sql<number>`(select count(*) from ${s.programCourses} where ${s.programCourses.programId} = ${s.programs.id})`,
        learners: sql<number>`(select count(*) from ${s.programEnrollments} where ${s.programEnrollments.programId} = ${s.programs.id})`,
      })
      .from(s.programs)
      .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
      .where(where)
      .orderBy(s.programs.title)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    getSiteSettings(),
  ]);
  const featured = new Set(settings.featured.programs);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (status) u.set("statut", status);
    if (p > 1) u.set("page", String(p));
    return `/admin/parcours${u.size ? `?${u}` : ""}`;
  };
  return (
    <>
      <PageHeader title="Parcours" description={`${total} parcours (cursus composés de cours).`} actions={<Link href="/enseignant/parcours" className={buttonVariants({ variant: "outline" })}>Espace enseignant : parcours</Link>} />
      <FilterBar action="/admin/parcours">
        <FilterField label="Recherche" grow>
          <input type="search" name="q" defaultValue={q} className={filterControl} placeholder="Titre ou identifiant…" />
        </FilterField>
        <FilterField label="Statut">
          <select name="statut" defaultValue={status} className={filterControl}>
            <option value="">Tous</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>Filtrer</button>
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="Aucun parcours" description="Aucun parcours ne correspond à ces filtres." />
      ) : (
        <Table caption="Liste des parcours">
          <TableHeader>
            <TableRow>
              <TableHead>Parcours</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>École</TableHead>
              <TableHead>Cours</TableHead>
              <TableHead>Inscrits</TableHead>
              <TableHead>Origine</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ p, school, courses, learners }) => {
              const isFeatured = featured.has(p.slug);
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <Link href={`/parcours/${p.slug}`} className="block max-w-[18rem] truncate font-medium hover:underline">{p.title}</Link>
                    <span className="text-xs text-muted">/{p.slug}</span> {isFeatured ? <Badge variant="accent">À la une</Badge> : null}
                  </TableCell>
                  <TableCell>
                    <ActionSelect label={`Statut de ${p.title}`} value={p.status} options={STATUS_OPTIONS} action={setProgramStatus.bind(null, p.id)} />
                  </TableCell>
                  <TableCell className="text-muted">{school ?? "Générique"}</TableCell>
                  <TableCell>{courses}</TableCell>
                  <TableCell>{learners}</TableCell>
                  <TableCell><SourceBadge source={p.source} /></TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <ActionButton action={toggleFeatured.bind(null, "program", p.slug, !isFeatured)}>{isFeatured ? "Retirer de la une" : "Mettre à la une"}</ActionButton>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? <Pagination className="mt-6" page={Math.min(page, pageCount)} pageCount={pageCount} hrefFor={hrefFor} /> : null}
    </>
  );
}
