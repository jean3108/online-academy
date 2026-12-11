import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { Plus, UsersRound } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { PageHeader } from "@/components/ui/page-header";
import { isAdmin, requireRole } from "@/lib/auth";
import { pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Classes · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function CohortsPage() {
  const user = await requireRole("teacher");
  const rows = await db
    .select({ c: s.cohorts, school: s.schools.name, program: s.programs.title })
    .from(s.cohorts)
    .leftJoin(s.schools, eq(s.schools.id, s.cohorts.schoolId))
    .leftJoin(s.programs, eq(s.programs.id, s.cohorts.programId))
    .where(isAdmin(user) ? undefined : eq(s.cohorts.teacherId, user.id))
    .orderBy(desc(s.cohorts.createdAt));
  const counts = rows.length
    ? await db.select({ cohortId: s.cohortMembers.cohortId, n: sql<number>`count(*)` }).from(s.cohortMembers).where(inArray(s.cohortMembers.cohortId, rows.map((r) => r.c.id))).groupBy(s.cohortMembers.cohortId)
    : [];
  const n = new Map(counts.map((c) => [c.cohortId, Number(c.n)]));
  return (
    <>
      <PageHeader
        title="Classes"
        description="Une classe (cohorte) réunit vos étudiants autour d'un code d'invitation, avec des cours assignés et des échéances."
        actions={
          <LinkButton href="/enseignant/classes/nouveau">
            <Plus className="size-4" aria-hidden="true" /> Nouvelle classe
          </LinkButton>
        }
      />
      {rows.length === 0 ? (
        <EmptyState icon={<UsersRound className="size-8" aria-hidden="true" />} title="Aucune classe" description="Créez une classe puis partagez son lien d'invitation à vos étudiants." action={<LinkButton href="/enseignant/classes/nouveau">Créer une classe</LinkButton>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ c, school, program }) => (
            <li key={c.id} className="rounded-lg border border-border bg-surface p-5 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-semibold leading-snug">
                  <Link href={`/enseignant/classes/${c.id}`} className="hover:underline">
                    {c.name}
                  </Link>
                </h2>
                {c.archivedAt ? <Badge>Archivée</Badge> : null}
              </div>
              <p className="text-sm text-muted">
                {pluralize(n.get(c.id) ?? 0, "membre")}
                {school ? ` · ${school}` : ""}
                {program ? ` · ${program}` : ""}
              </p>
              <p className="mt-3 text-xs text-muted">
                Code : <code className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-fg">{c.joinCode}</code>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
