import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, count, desc, eq, gt } from "drizzle-orm";
import { ActionButton, ActionSelect } from "@/components/admin/action-form";
import { RoleBadge } from "@/components/admin/bits";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { db } from "@/db";
import * as s from "@/db/schema";
import { changeUserRole, deleteUser, setUserDisabled, signOutUserEverywhere } from "@/lib/admin/user-actions";
import { requireRole } from "@/lib/auth";
import { formatDate, formatDateTime, formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Fiche utilisateur · Administration" };
export const dynamic = "force-dynamic";

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole("admin");
  const { id } = await params;
  const [user] = await db.select().from(s.users).where(eq(s.users.id, id)).limit(1);
  if (!user) notFound();

  const [enrollments, cohortRows, xp, [{ n: sessionCount }], accounts, [{ n: lessonsDone }]] = await Promise.all([
    db
      .select({ e: s.enrollments, title: s.courses.title, slug: s.courses.slug })
      .from(s.enrollments)
      .innerJoin(s.courses, eq(s.courses.id, s.enrollments.courseId))
      .where(eq(s.enrollments.userId, user.id))
      .orderBy(desc(s.enrollments.enrolledAt))
      .limit(50),
    db
      .select({ id: s.cohorts.id, name: s.cohorts.name, joinedAt: s.cohortMembers.joinedAt })
      .from(s.cohortMembers)
      .innerJoin(s.cohorts, eq(s.cohorts.id, s.cohortMembers.cohortId))
      .where(eq(s.cohortMembers.userId, user.id)),
    db.select().from(s.xpEvents).where(eq(s.xpEvents.userId, user.id)).orderBy(desc(s.xpEvents.createdAt)).limit(8),
    db.select({ n: count() }).from(s.sessions).where(and(eq(s.sessions.userId, user.id), gt(s.sessions.expiresAt, new Date()))),
    db.select({ provider: s.oauthAccounts.provider }).from(s.oauthAccounts).where(eq(s.oauthAccounts.userId, user.id)),
    db.select({ n: count() }).from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.status, "completed"))),
  ]);
  const self = user.id === me.id;

  return (
    <>
      <PageHeader
        title={user.name}
        description={user.email}
        breadcrumb={[{ label: "Administration", href: "/admin" }, { label: "Utilisateurs", href: "/admin/utilisateurs" }, { label: user.name }]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Compte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} src={user.avatarUrl} size="lg" />
              <div className="flex flex-wrap gap-1.5">
                <RoleBadge role={user.role} />
                {user.disabledAt ? <Badge variant="danger">Désactivé</Badge> : <Badge variant="success">Actif</Badge>}
                {user.emailVerifiedAt ? <Badge variant="info">E-mail vérifié</Badge> : <Badge variant="outline">E-mail non vérifié</Badge>}
              </div>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-muted">Inscrit le</dt>
              <dd>{formatDate(user.createdAt)}</dd>
              <dt className="text-muted">Dernière visite</dt>
              <dd>{user.lastSeenAt ? formatRelative(user.lastSeenAt) : "Jamais"}</dd>
              <dt className="text-muted">Sessions ouvertes</dt>
              <dd>{sessionCount}</dd>
              <dt className="text-muted">Connexion sociale</dt>
              <dd>{accounts.length ? accounts.map((a) => a.provider).join(", ") : "Aucune"}</dd>
              <dt className="text-muted">XP / série</dt>
              <dd>
                {user.xp} XP · {user.streakCount} j
              </dd>
              <dt className="text-muted">Leçons terminées</dt>
              <dd>{lessonsDone}</dd>
            </dl>
            {user.headline ? <p className="text-sm text-muted">{user.headline}</p> : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Actions d&apos;administration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {self ? (
              <p className="text-sm text-muted">Il s&apos;agit de votre propre compte : vous ne pouvez ni changer votre rôle, ni le désactiver, ni le supprimer d&apos;ici.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">Rôle</span>
                  <span>
                    <ActionSelect
                      label={`Rôle de ${user.name}`}
                      value={user.role}
                      options={[
                        { value: "student", label: "Étudiant" },
                        { value: "teacher", label: "Enseignant" },
                        { value: "admin", label: "Administrateur" },
                      ]}
                      action={changeUserRole.bind(null, user.id)}
                    />
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {user.disabledAt ? (
                    <ActionButton size="md" action={setUserDisabled.bind(null, user.id, false)}>
                      Réactiver le compte
                    </ActionButton>
                  ) : (
                    <ActionButton size="md" action={setUserDisabled.bind(null, user.id, true)} confirm={{ title: `Désactiver ${user.name} ?`, description: "Le compte sera déconnecté partout et ne pourra plus se connecter.", confirmLabel: "Désactiver" }}>
                      Désactiver le compte
                    </ActionButton>
                  )}
                  <ActionButton size="md" action={signOutUserEverywhere.bind(null, user.id)} confirm={{ title: "Déconnecter partout ?", description: `Toutes les sessions ouvertes de ${user.name} seront fermées.`, confirmLabel: "Déconnecter", tone: "primary" }}>
                    Déconnecter partout
                  </ActionButton>
                  <ActionButton size="md" variant="danger" action={deleteUser.bind(null, user.id)} confirm={{ title: `Supprimer ${user.name} ?`, description: "Le compte et toutes ses données (progression, notes, questions) seront supprimés définitivement.", confirmLabel: "Supprimer définitivement" }}>
                    Supprimer le compte
                  </ActionButton>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Inscriptions ({enrollments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {enrollments.length === 0 ? (
              <p className="text-sm text-muted">Aucune inscription à un cours.</p>
            ) : (
              <ul className="divide-y divide-border">
                {enrollments.map(({ e, title, slug }) => (
                  <li key={e.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/cours/${slug}`} className="font-medium hover:underline">
                        {title}
                      </Link>
                      <p className="text-xs text-muted">Inscrit le {formatDate(e.enrolledAt)}{e.completedAt ? ` · terminé le ${formatDate(e.completedAt)}` : ""}</p>
                    </div>
                    <div className="w-full sm:w-48">
                      <Progress value={e.progressPct} label={`Progression dans ${title}`} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Classes</CardTitle>
            </CardHeader>
            <CardContent>
              {cohortRows.length === 0 ? (
                <p className="text-sm text-muted">Membre d&apos;aucune classe.</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {cohortRows.map((c) => (
                    <li key={c.id}>
                      {c.name} <span className="text-muted">· depuis le {formatDate(c.joinedAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
            </CardHeader>
            <CardContent>
              {xp.length === 0 ? (
                <p className="text-sm text-muted">Aucune activité enregistrée.</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {xp.map((x) => (
                    <li key={x.id} className="flex justify-between gap-2">
                      <span className="truncate">{x.type.replaceAll("_", " ")}</span>
                      <span className="shrink-0 text-muted">
                        +{x.amount} XP · <time dateTime={x.createdAt.toISOString()}>{formatDateTime(x.createdAt)}</time>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
