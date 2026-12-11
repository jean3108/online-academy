import type { Metadata } from "next";
import Link from "next/link";
import { and, count, eq, inArray, isNull, or, sql } from "drizzle-orm";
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
import { reassignCourseAuthor, setCourseStatus, toggleFeatured } from "@/lib/admin/catalog-actions";
import { getSiteSettings } from "@/lib/admin/settings";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Cours · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

const STATUS_OPTIONS = [
  { value: "draft", label: "Brouillon" },
  { value: "published", label: "Publié" },
  { value: "archived", label: "Archivé" },
];

export default async function CoursesAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin");
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const status = one(sp.statut);
  const source = one(sp.origine);
  const page = parsePage(sp.page);
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const where = and(
    q ? or(sql`${s.courses.title} like ${pattern} escape '\\'`, sql`${s.courses.slug} like ${pattern} escape '\\'`) : undefined,
    status === "draft" || status === "published" || status === "archived" ? eq(s.courses.status, status) : undefined,
    source === "file" || source === "app" ? eq(s.courses.source, source) : undefined,
  );
  const [[{ n: total }], rows, authors, settings] = await Promise.all([
    db.select({ n: count() }).from(s.courses).where(where),
    db
      .select({ c: s.courses, author: s.users.name })
      .from(s.courses)
      .leftJoin(s.users, eq(s.users.id, s.courses.authorId))
      .where(where)
      .orderBy(s.courses.title)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ id: s.users.id, name: s.users.name }).from(s.users).where(and(inArray(s.users.role, ["teacher", "admin"]), isNull(s.users.disabledAt))).orderBy(s.users.name),
    getSiteSettings(),
  ]);
  const featured = new Set(settings.featured.courses);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (status) u.set("statut", status);
    if (source) u.set("origine", source);
    if (p > 1) u.set("page", String(p));
    return `/admin/cours${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Cours" description={`${total} cours au catalogue. Changez le statut, l'auteur ou la mise à la une directement dans la liste.`} actions={<Link href="/enseignant/cours/nouveau" className={buttonVariants({ variant: "outline" })}>Créer un cours</Link>} />
      <FilterBar action="/admin/cours">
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
        <FilterField label="Origine">
          <select name="origine" defaultValue={source} className={filterControl}>
            <option value="">Toutes</option>
            <option value="file">Fichier (content/)</option>
            <option value="app">Application</option>
          </select>
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>Filtrer</button>
      </FilterBar>
      {rows.length === 0 ? (
        <EmptyState title="Aucun cours" description="Aucun cours ne correspond à ces filtres." />
      ) : (
        <Table caption="Liste des cours">
          <TableHeader>
            <TableRow>
              <TableHead>Cours</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Auteur</TableHead>
              <TableHead>Inscrits</TableHead>
              <TableHead>Origine</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ c, author }) => {
              const isFeatured = featured.has(c.slug);
              const authorOptions = authors.map((a) => ({ value: a.id, label: a.name }));
              if (c.authorId && !authors.some((a) => a.id === c.authorId)) authorOptions.unshift({ value: c.authorId, label: `${author ?? "Compte inactif"} (inactif)` });
              if (!c.authorId) authorOptions.unshift({ value: "", label: "— Aucun auteur —" });
              return (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link href={`/cours/${c.slug}`} className="block max-w-[18rem] truncate font-medium hover:underline">{c.title}</Link>
                    <span className="text-xs text-muted">/{c.slug}</span> {isFeatured ? <Badge variant="accent">À la une</Badge> : null}
                  </TableCell>
                  <TableCell>
                    <ActionSelect label={`Statut de ${c.title}`} value={c.status} options={STATUS_OPTIONS} action={setCourseStatus.bind(null, c.id)} />
                  </TableCell>
                  <TableCell>
                    <ActionSelect label={`Auteur de ${c.title}`} value={c.authorId ?? ""} options={authorOptions} action={reassignCourseAuthor.bind(null, c.id)} className="max-w-[12rem]" />
                  </TableCell>
                  <TableCell>{c.enrollmentCount}</TableCell>
                  <TableCell><SourceBadge source={c.source} edited={Boolean(c.appEditedAt)} /></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <ActionButton action={toggleFeatured.bind(null, "course", c.slug, !isFeatured)}>{isFeatured ? "Retirer de la une" : "Mettre à la une"}</ActionButton>
                      <Link href={`/enseignant/cours/${c.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Constructeur</Link>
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
