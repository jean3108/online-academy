import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { Trophy } from "lucide-react";
import { LeaderboardToggle } from "@/components/learning/leaderboard-toggle";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { levelForXp, publicName, startOfWeek } from "@/lib/gamification";
import { cn, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Classement" };

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ classe?: string }> }) {
  const user = await requireUser("/classement");
  const { classe } = await searchParams;
  const memberships = await db
    .select({ id: s.cohorts.id, name: s.cohorts.name })
    .from(s.cohortMembers)
    .innerJoin(s.cohorts, eq(s.cohorts.id, s.cohortMembers.cohortId))
    .where(eq(s.cohortMembers.userId, user.id));
  const cohort = memberships.find((m) => m.id === classe) ?? null; // seule une classe dont on est membre est consultable
  const memberIds = cohort ? (await db.select({ id: s.cohortMembers.userId }).from(s.cohortMembers).where(eq(s.cohortMembers.cohortId, cohort.id))).map((m) => m.id) : null;

  const total = sql<number>`sum(${s.xpEvents.amount})`;
  const rows = await db
    .select({ id: s.users.id, name: s.users.name, avatar: s.users.avatarUrl, xp: s.users.xp, week: total })
    .from(s.xpEvents)
    .innerJoin(s.users, eq(s.users.id, s.xpEvents.userId))
    .where(and(gte(s.xpEvents.createdAt, startOfWeek()), isNull(s.users.disabledAt), sql`coalesce(json_extract(${s.users.preferences}, '$.leaderboardOptOut'), 0) = 0`, memberIds ? inArray(s.users.id, memberIds.length ? memberIds : ["-"]) : undefined))
    .groupBy(s.users.id)
    .having(sql`${total} > 0`)
    .orderBy(desc(total), s.users.name)
    .limit(100);
  const hidden = Boolean(user.preferences?.leaderboardOptOut);
  const myIndex = rows.findIndex((r) => r.id === user.id);

  return (
    <>
      <PageHeader title="Classement de la semaine" description="L'XP gagné depuis lundi (heure de Paris). Seuls le prénom et l'initiale du nom sont affichés." />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Portée du classement" className="flex flex-wrap gap-1 rounded-md bg-subtle p-1 text-sm">
          {[{ id: null, name: "Tout le monde" }, ...memberships].map((m) => {
            const on = (cohort?.id ?? null) === m.id;
            return (
              <Link key={m.id ?? "all"} href={m.id ? `/classement?classe=${m.id}` : "/classement"} aria-current={on ? "true" : undefined} className={cn("rounded-sm px-3 py-1.5 font-medium focus-visible:outline-2 focus-visible:outline-ring", on ? "bg-surface shadow-sm" : "text-muted hover:text-fg")}>
                {m.name}
              </Link>
            );
          })}
        </nav>
        <LeaderboardToggle visible={!hidden} />
      </div>
      {hidden ? <p className="mb-4 rounded-md bg-warning-soft p-3 text-sm">Vous avez choisi de ne pas apparaître dans le classement. Vous gagnez toujours de l&apos;XP, mais personne ne le voit.</p> : null}
      {rows.length === 0 ? (
        <EmptyState icon={<Trophy />} title="Personne n'a encore marqué de points cette semaine" description="Terminez une leçon ou réussissez un quiz pour ouvrir le bal." />
      ) : (
        <>
          {myIndex >= 0 ? <p className="mb-3 text-sm text-muted">Vous êtes {myIndex + 1}{myIndex === 0 ? "er" : "e"} cette semaine, avec {formatNumber(Number(rows[myIndex].week))} XP.</p> : null}
          <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface" aria-label="Classement">
            {rows.map((r, i) => (
              <li key={r.id} className={cn("flex items-center gap-3 px-4 py-3", r.id === user.id && "bg-primary-soft")} aria-current={r.id === user.id ? "true" : undefined}>
                <span className={cn("w-8 text-center font-display text-lg font-bold tabular-nums", i < 3 ? "text-accent" : "text-muted")}>{i + 1}</span>
                <Avatar name={r.name} src={r.avatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {publicName(r.name)} {r.id === user.id ? <span className="text-xs text-muted">(vous)</span> : null}
                  </p>
                  <p className="text-xs text-muted">Niveau {levelForXp(r.xp).level}</p>
                </div>
                <p className="font-display font-semibold tabular-nums">{formatNumber(Number(r.week))} XP</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
