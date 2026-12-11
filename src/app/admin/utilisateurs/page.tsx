import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { ActionButton, ActionSelect } from "@/components/admin/action-form";
import { FilterBar, FilterField, RoleBadge, filterControl, one, parsePage } from "@/components/admin/bits";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import * as s from "@/db/schema";
import { count } from "drizzle-orm";
import { requireRole } from "@/lib/auth";
import { changeUserRole, setUserDisabled } from "@/lib/admin/user-actions";
import { userWhere, usersOrder } from "@/lib/admin/users-query";
import { formatDate, formatRelative, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Utilisateurs · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireRole("admin");
  const sp = await searchParams;
  const filters = { q: one(sp.q).trim().slice(0, 100), role: one(sp.role), status: one(sp.statut) };
  const page = parsePage(sp.page);
  const where = userWhere(filters);
  const [[{ n: total }], rows] = await Promise.all([
    db.select({ n: count() }).from(s.users).where(where),
    db.select().from(s.users).where(where).orderBy(...usersOrder).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (filters.q) u.set("q", filters.q);
    if (filters.role) u.set("role", filters.role);
    if (filters.status) u.set("statut", filters.status);
    if (p > 1) u.set("page", String(p));
    const text = u.toString();
    return `/admin/utilisateurs${text ? `?${text}` : ""}`;
  };
  const exportQuery = new URLSearchParams(Object.entries({ q: filters.q, role: filters.role, statut: filters.status }).filter(([, v]) => v)).toString();

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        description={`${total} ${pluralize(total, "compte")} ${filters.q || filters.role || filters.status ? "correspondant aux filtres" : "au total"}.`}
        actions={
          <>
            <a href={`/admin/utilisateurs/export${exportQuery ? `?${exportQuery}` : ""}`} className={buttonVariants({ variant: "outline" })}>
              <Download aria-hidden className="size-4" /> Exporter en CSV
            </a>
            <CreateUserDialog />
          </>
        }
      />
      <FilterBar action="/admin/utilisateurs">
        <FilterField label="Recherche (nom ou e-mail)" grow>
          <input type="search" name="q" defaultValue={filters.q} className={filterControl} placeholder="Rechercher…" />
        </FilterField>
        <FilterField label="Rôle">
          <select name="role" defaultValue={filters.role} className={filterControl}>
            <option value="">Tous</option>
            <option value="student">Étudiants</option>
            <option value="teacher">Enseignants</option>
            <option value="admin">Administrateurs</option>
          </select>
        </FilterField>
        <FilterField label="Statut">
          <select name="statut" defaultValue={filters.status} className={filterControl}>
            <option value="">Tous</option>
            <option value="active">Actifs</option>
            <option value="disabled">Désactivés</option>
            <option value="recent">Vus ces 7 jours</option>
          </select>
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>
          Filtrer
        </button>
        {filters.q || filters.role || filters.status ? (
          <Link href="/admin/utilisateurs" className={buttonVariants({ variant: "ghost" })}>
            Réinitialiser
          </Link>
        ) : null}
      </FilterBar>

      {rows.length === 0 ? (
        <EmptyState title="Aucun utilisateur" description="Aucun compte ne correspond à ces filtres." />
      ) : (
        <Table caption="Liste des utilisateurs">
          <TableHeader>
            <TableRow>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Inscrit le</TableHead>
              <TableHead>Dernière visite</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((u) => {
              const self = u.id === me.id;
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} src={u.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <Link href={`/admin/utilisateurs/${u.id}`} className="block max-w-[16rem] truncate font-medium hover:underline">
                          {u.name}
                          {self ? <span className="ml-1 text-xs text-muted">(vous)</span> : null}
                        </Link>
                        <span className="block max-w-[16rem] truncate text-xs text-muted">{u.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {self ? (
                      <RoleBadge role={u.role} />
                    ) : (
                      <ActionSelect
                        label={`Rôle de ${u.name}`}
                        value={u.role}
                        options={[
                          { value: "student", label: "Étudiant" },
                          { value: "teacher", label: "Enseignant" },
                          { value: "admin", label: "Administrateur" },
                        ]}
                        action={changeUserRole.bind(null, u.id)}
                      />
                    )}
                  </TableCell>
                  <TableCell>{u.disabledAt ? <Badge variant="danger">Désactivé</Badge> : <Badge variant="success">Actif</Badge>}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted">{formatDate(u.createdAt)}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted">{u.lastSeenAt ? formatRelative(u.lastSeenAt) : "Jamais"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/utilisateurs/${u.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
                        Fiche
                      </Link>
                      {self ? null : u.disabledAt ? (
                        <ActionButton action={setUserDisabled.bind(null, u.id, false)}>Réactiver</ActionButton>
                      ) : (
                        <ActionButton
                          action={setUserDisabled.bind(null, u.id, true)}
                          confirm={{ title: `Désactiver ${u.name} ?`, description: "Le compte sera déconnecté partout et ne pourra plus se connecter. Vous pourrez le réactiver à tout moment.", confirmLabel: "Désactiver" }}
                        >
                          Désactiver
                        </ActionButton>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? <Pagination className="mt-6" page={Math.min(page, pageCount)} pageCount={pageCount} hrefFor={qs} /> : null}
    </>
  );
}
