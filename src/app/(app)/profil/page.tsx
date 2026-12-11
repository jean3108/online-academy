import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Award, Bell, BookOpen, CheckCircle2, Flame, MessageCircleQuestion, Settings, Star } from "lucide-react";
import { BadgeIcon } from "@/components/learning/badge-icon";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { BADGES, levelForXp, loadBadgeStats } from "@/lib/gamification";
import { formatDate, formatDuration, formatNumber, formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Mon profil" };

const XP_LABELS: Record<string, string> = {
  lesson: "Leçon terminée",
  quiz: "Quiz réussi",
  quiz_perfect: "Quiz sans faute",
  exercise: "Exercice résolu",
  flashcard: "Carte révisée",
  course_completed: "Cours terminé",
  answer_accepted: "Réponse acceptée",
};

export default async function ProfilePage() {
  const user = await requireUser("/profil");
  const [stats, owned, events, time] = await Promise.all([
    loadBadgeStats(user.id),
    db.select().from(s.userBadges).where(eq(s.userBadges.userId, user.id)),
    db.select().from(s.xpEvents).where(eq(s.xpEvents.userId, user.id)).orderBy(desc(s.xpEvents.createdAt)).limit(10),
    db.select({ t: s.lessonProgress.timeSpentSec }).from(s.lessonProgress).where(eq(s.lessonProgress.userId, user.id)),
  ]);
  const level = levelForXp(user.xp);
  const earned = new Map(owned.map((b) => [b.badgeKey, b.awardedAt]));
  const minutes = Math.round(time.reduce((a, b) => a + b.t, 0) / 60);

  return (
    <>
      <PageHeader
        title="Mon profil"
        actions={
          <>
            <Link href="/notifications" className={buttonVariants({ variant: "ghost" })}>
              <Bell aria-hidden="true" className="size-4" /> Notifications
            </Link>
            <Link href="/parametres" className={buttonVariants({ variant: "outline" })}>
              <Settings aria-hidden="true" className="size-4" /> Paramètres
            </Link>
          </>
        }
      />
      <Card className="mb-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <Avatar name={user.name} src={user.avatarUrl} size="xl" />
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="font-display text-2xl font-semibold">{user.name}</h2>
          <p className="text-sm text-muted">
            {user.headline ? `${user.headline} · ` : ""}Membre depuis le {formatDate(user.createdAt)}
          </p>
          <div className="max-w-md pt-2">
            <p className="mb-1 text-sm font-medium">
              Niveau {level.level} · {formatNumber(user.xp)} XP
            </p>
            <Progress value={level.pct} label={`Progression vers le niveau ${level.level + 1}`} />
            <p className="mt-1 text-xs text-muted">
              {formatNumber(level.xpForNext - level.xpInLevel)} XP avant le niveau {level.level + 1}
            </p>
          </div>
        </div>
      </Card>

      <section aria-label="Statistiques" className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Série en cours" value={`${user.streakCount} j`} icon={<Flame />} />
        <StatCard label="Leçons terminées" value={stats.lessonsCompleted} icon={<CheckCircle2 />} />
        <StatCard label="Cours terminés" value={stats.coursesCompleted} icon={<BookOpen />} />
        <StatCard label="Temps d'étude" value={formatDuration(minutes)} icon={<Star />} />
        <StatCard label="Quiz réussis" value={stats.quizzesPassed} icon={<CheckCircle2 />} />
        <StatCard label="Exercices résolus" value={stats.exercisesSolved} icon={<CheckCircle2 />} />
        <StatCard label="Questions posées" value={stats.questionsAsked} icon={<MessageCircleQuestion />} />
        <StatCard label="Certificats" value={stats.coursesCompleted} icon={<Award />} hint={<Link href="/mes-certificats" className="underline">Voir</Link>} />
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <section aria-labelledby="badges-h" className="lg:col-span-2">
          <h2 id="badges-h" className="mb-3 font-display text-xl font-semibold">
            Badges ({earned.size}/{BADGES.length})
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {BADGES.map((b) => {
              const at = earned.get(b.key);
              return (
                <li key={b.key} className={`flex items-center gap-3 rounded-lg border border-border p-3 ${at ? "bg-surface" : "bg-surface-2 opacity-80"}`}>
                  <BadgeIcon icon={b.icon} earned={Boolean(at)} />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {b.title}
                      {at ? null : <span className="sr-only"> (non obtenu)</span>}
                    </p>
                    <p className="text-xs text-muted">{at ? `Obtenu le ${formatDate(at)}` : b.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="activite-h">
          <Card>
            <CardHeader>
              <CardTitle as="h2" id="activite-h" className="text-base">
                Activité récente
              </CardTitle>
            </CardHeader>
            <CardContent>
              {events.length === 0 ? (
                <p className="text-sm text-muted">Votre activité apparaîtra ici dès votre première leçon.</p>
              ) : (
                <ul className="space-y-2">
                  {events.map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-2 text-sm">
                      <span>{XP_LABELS[e.type] ?? e.type}</span>
                      <span className="text-right">
                        <span className="font-medium text-success">+{e.amount} XP</span>
                        <span className="block text-xs text-muted">{formatRelative(e.createdAt)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </>
  );
}
