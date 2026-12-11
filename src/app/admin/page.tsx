import type { Metadata } from "next";
import Link from "next/link";
import { Activity, AlertTriangle, BookCheck, Bot, HelpCircle, UserPlus, Users } from "lucide-react";
import { LineChart } from "@/components/admin/line-chart";
import { RoleBadge } from "@/components/admin/bits";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/auth";
import { getOverview } from "@/lib/admin/stats";
import { formatNumber, formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Administration" };
export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await requireRole("admin");
  const o = await getOverview();
  const t = o.totals;
  const hasAlerts = o.alerts.failedEmails > 0 || o.alerts.editedImported > 0;
  return (
    <>
      <PageHeader title="Vue d'ensemble" description="L'état de la plateforme en un coup d'œil." />

      <section aria-label="Indicateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Utilisateurs" value={formatNumber(t.users)} icon={<Users />} hint={`${t.active7} actif(s) ces 7 derniers jours`} />
        <StatCard label="Inscriptions (30 jours)" value={formatNumber(t.signups30)} icon={<UserPlus />} />
        <StatCard label="Cours terminés" value={formatNumber(t.completed)} icon={<BookCheck />} hint="Inscriptions menées à terme" />
        <StatCard label="Questions ouvertes" value={formatNumber(t.openQuestions)} icon={<HelpCircle />} hint={<Link href="/admin/moderation" className="underline">Voir la modération</Link>} />
        <StatCard label="Usage de l'IA" value={formatNumber(t.aiMonth)} icon={<Bot />} hint={`${t.aiToday} aujourd'hui · 30 derniers jours`} />
        <StatCard label="Actifs sur 7 jours" value={formatNumber(t.active7)} icon={<Activity />} hint="Comptes vus récemment" />
      </section>

      <section aria-label="Courbes" className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <LineChart title="Inscriptions par jour" data={o.signups} unit="inscriptions" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <LineChart title="Activité d'apprentissage par jour" data={o.activity} unit="leçons suivies" />
          </CardContent>
        </Card>
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dernières inscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {o.latestUsers.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/utilisateurs/${u.id}`} className="block truncate font-medium hover:underline">
                      {u.name}
                    </Link>
                    <p className="truncate text-xs text-muted">{u.email}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <RoleBadge role={u.role} />
                    <span className="text-xs text-muted">{formatRelative(u.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle aria-hidden className="size-5" /> Alertes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!hasAlerts ? <Alert variant="success">Rien à signaler : aucun e-mail en échec, aucun cours importé modifié dans l&apos;application.</Alert> : null}
            {o.alerts.editedImported > 0 ? (
              <Alert variant="warning" title={`${o.alerts.editedImported} cours importé(s) modifié(s) dans l'application`}>
                Le prochain import les ignorera sauf avec l&apos;option « forcer ».
                <ul className="mt-1 list-disc pl-5">
                  {o.alerts.editedCourses.map((c) => (
                    <li key={c.id}>{c.title}</li>
                  ))}
                </ul>
                <Link href="/admin/contenu" className="mt-2 inline-block underline">
                  Ouvrir la synchronisation du contenu
                </Link>
              </Alert>
            ) : null}
            {o.alerts.failedEmails > 0 ? (
              <Alert variant="danger" title={`${o.alerts.failedEmails} e-mail(s) en échec sur 30 jours`}>
                <Link href="/admin/emails?statut=failed" className="underline">
                  Consulter la boîte d&apos;envoi
                </Link>
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
