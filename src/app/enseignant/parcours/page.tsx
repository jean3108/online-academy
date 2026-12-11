import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { Plus, Route } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { isAdmin, requireRole } from "@/lib/auth";
import { pluralize } from "@/lib/utils";
import { StatusBadge } from "../_components/status-badge";

export const metadata: Metadata = { title: "Parcours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const user = await requireRole("teacher");
  const rows = await db
    .select({ p: s.programs, school: s.schools.name })
    .from(s.programs)
    .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
    .where(isAdmin(user) ? undefined : eq(s.programs.createdBy, user.id))
    .orderBy(desc(s.programs.updatedAt));
  const counts = rows.length
    ? await db.select({ programId: s.programCourses.programId, n: sql<number>`count(*)` }).from(s.programCourses).where(inArray(s.programCourses.programId, rows.map((r) => r.p.id))).groupBy(s.programCourses.programId)
    : [];
  const n = new Map(counts.map((c) => [c.programId, Number(c.n)]));
  return (
    <>
      <PageHeader
        title="Parcours"
        description="Un parcours (cursus) regroupe plusieurs cours dans un ordre précis, par exemple une licence ou un titre professionnel."
        actions={
          <LinkButton href="/enseignant/parcours/nouveau">
            <Plus className="size-4" aria-hidden="true" /> Nouveau parcours
          </LinkButton>
        }
      />
      {rows.length === 0 ? (
        <EmptyState icon={<Route className="size-8" aria-hidden="true" />} title="Aucun parcours" description="Composez votre premier parcours à partir de vos cours." action={<LinkButton href="/enseignant/parcours/nouveau">Créer un parcours</LinkButton>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ p, school }) => (
            <li key={p.id} className="flex flex-col rounded-lg border border-border bg-surface p-5 shadow-sm">
              <div className="mb-3 flex items-start justify-between gap-2">
                <span aria-hidden="true" className="text-3xl leading-none">
                  {p.emoji ?? "🎓"}
                </span>
                <StatusBadge status={p.status} />
              </div>
              <h2 className="font-display text-lg font-semibold leading-snug">
                <Link href={`/enseignant/parcours/${p.id}`} className="hover:underline">
                  {p.title}
                </Link>
              </h2>
              {p.officialTitle ? <p className="mt-1 text-sm text-muted">{p.officialTitle}</p> : null}
              <p className="mt-2 text-xs text-muted">
                {pluralize(n.get(p.id) ?? 0, "cours", "cours")}
                {school ? ` · ${school}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
