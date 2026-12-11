import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { sql } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action-form";
import { SourceBadge } from "@/components/admin/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import * as s from "@/db/schema";
import { setSchoolPublic } from "@/lib/admin/school-actions";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Écoles · Administration" };
export const dynamic = "force-dynamic";

export default async function SchoolsAdminPage() {
  await requireRole("admin");
  const rows = await db
    .select({ school: s.schools, programs: sql<number>`(select count(*) from ${s.programs} where ${s.programs.schoolId} = ${s.schools.id})` })
    .from(s.schools)
    .orderBy(s.schools.name);
  return (
    <>
      <PageHeader
        title="Écoles"
        description="Établissements partenaires et habillage (branding) de chacun."
        actions={
          <>
            <Link href="/admin/etude-de-marche" className={buttonVariants({ variant: "outline" })}>
              Depuis l&apos;étude de marché
            </Link>
            <Link href="/admin/ecoles/nouveau" className={buttonVariants({ variant: "primary" })}>
              <Plus aria-hidden className="size-4" /> Nouvelle école
            </Link>
          </>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="Aucune école" description="Créez une première école ou importez-en une depuis l'étude de marché." />
      ) : (
        <Table caption="Liste des écoles">
          <TableHeader>
            <TableRow>
              <TableHead>École</TableHead>
              <TableHead>Ville</TableHead>
              <TableHead>Parcours</TableHead>
              <TableHead>Habillage</TableHead>
              <TableHead>Visibilité</TableHead>
              <TableHead>Origine</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ school: sc, programs }) => (
              <TableRow key={sc.id}>
                <TableCell>
                  <Link href={`/admin/ecoles/${sc.id}`} className="font-medium hover:underline">
                    {sc.name}
                  </Link>
                  <span className="block text-xs text-muted">/{sc.slug}</span>
                </TableCell>
                <TableCell className="text-muted">{sc.city ?? "—"}</TableCell>
                <TableCell>{programs}</TableCell>
                <TableCell>{sc.theme ? <Badge variant="primary">Personnalisé</Badge> : <Badge variant="outline">Par défaut</Badge>}</TableCell>
                <TableCell>{sc.isPublic ? <Badge variant="success">Publique</Badge> : <Badge variant="warning">Masquée</Badge>}</TableCell>
                <TableCell>
                  <SourceBadge source={sc.source} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <ActionButton action={setSchoolPublic.bind(null, sc.id, !sc.isPublic)}>{sc.isPublic ? "Masquer" : "Publier"}</ActionButton>
                    <Link href={`/admin/ecoles/${sc.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      Modifier
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}
