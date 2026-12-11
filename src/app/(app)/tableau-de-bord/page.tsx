import type { Metadata } from "next";
import Link from "next/link";
import { Bell, BookOpen, Brain, CalendarClock, Flame, MessageCircleQuestion, Sparkles, Star, Users } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { BadgeIcon } from "@/components/learning/badge-icon";
import { EnrolledCourseCard } from "@/components/learning/course-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { BADGE_BY_KEY, levelForXp } from "@/lib/gamification";
import { loadAnnouncements, loadDeadlines, loadEnrolledCourses, loadProgramProgress, loadSuggestions, weeklyXp } from "@/lib/learning/dashboard";
import { loadDueCards } from "@/lib/learning/revisions";
import { latestRepliesToMe } from "@/lib/qa/queries";
import { formatDate, formatNumber, formatRelative } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const user = await requireUser("/tableau-de-bord");
  const [courses, programs, due, announcements, deadlines, replies, suggestions, week, badges] = await Promise.all([
    loadEnrolledCourses(user.id),
    loadProgramProgress(user.id),
    loadDueCards(user.id, 1),
    loadAnnouncements(user.id),
    loadDeadlines(user.id),
    latestRepliesToMe(user.id),
    loadSuggestions(user.id),
    weeklyXp(user.id),
    db.select().from(s.userBadges).where(eq(s.userBadges.userId, user.id)).orderBy(desc(s.userBadges.awardedAt)).limit(4),
  ]);
  const level = levelForXp(user.xp);
  const inProgress = courses.filter((c) => c.status === "active");
  const resume = inProgress[0] ?? courses[0] ?? null;
  const firstName = user.name.split(/\s+/)[0];

  return (
    <>
      <PageHeader title={`Bonjour ${firstName} !`} description={courses.length ? "Prêt à reprendre là où vous vous êtes arrêté ?" : "Bienvenue sur Online Academy : commençons par choisir votre premier cours."} />

      <section aria-label="Vos statistiques" className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Série en cours" value={`${user.streakCount} j`} icon={<Flame />} hint={user.streakCount > 0 ? "Continuez demain pour la prolonger." : "Terminez une activité pour lancer une série."} />
        <StatCard label="Niveau" value={level.level} icon={<Sparkles />} hint={`${level.pct} % vers le niveau ${level.level + 1}`} />
        <StatCard label="XP total" value={formatNumber(user.xp)} icon={<Star />} hint={`${formatNumber(level.xpForNext - level.xpInLevel)} XP avant le niveau ${level.level + 1}`} />
        <StatCard label="XP cette semaine" value={formatNumber(week)} icon={<BookOpen />} hint={<Link href="/classement" className="underline underline-offset-2">Voir le classement</Link>} />
      </section>

      {resume ? (
        <section aria-labelledby="reprendre" className="mb-8">
          <Card className="flex flex-col gap-4 border-primary p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <h2 id="reprendre" className="text-sm font-semibold uppercase tracking-wide text-primary">
                {resume.status === "completed" ? "Dernier cours terminé" : "Reprendre où j'en étais"}
              </h2>
              <p className="font-display text-xl font-semibold">{resume.title}</p>
              <p className="text-sm text-muted">{resume.lastLessonTitle ? `Dernière leçon : ${resume.lastLessonTitle}` : "Vous n'avez pas encore commencé ce cours."}</p>
              <Progress value={resume.progressPct} label={`Progression : ${resume.title}`} className="mt-2 max-w-sm" />
            </div>
            <Link href={resume.lastLessonSlug ? `/apprendre/${resume.slug}/${resume.lastLessonSlug}` : `/apprendre/${resume.slug}`} className={buttonVariants({ size: "lg" })}>
              {resume.status === "completed" ? "Revoir" : resume.progressPct > 0 ? "Continuer" : "Commencer"}
            </Link>
          </Card>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section aria-labelledby="mes-cours-h">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="mes-cours-h" className="font-display text-xl font-semibold">
                Mes cours
              </h2>
              {courses.length ? (
                <Link href="/mes-cours" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                  Tout voir
                </Link>
              ) : null}
            </div>
            {courses.length === 0 ? (
              <EmptyState
                icon={<BookOpen />}
                title="Votre aventure commence ici"
                description="Parcourez le catalogue, inscrivez-vous gratuitement à un cours et la progression, les quiz et les certificats s'activent automatiquement."
                action={
                  <>
                    <Link href="/cours" className={buttonVariants()}>
                      Explorer les cours
                    </Link>
                    <Link href="/parcours" className={buttonVariants({ variant: "outline" })}>
                      Voir les parcours
                    </Link>
                  </>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {courses.slice(0, 4).map((c) => (
                  <EnrolledCourseCard key={c.courseId} course={c} />
                ))}
              </div>
            )}
          </section>

          {programs.length ? (
            <section aria-labelledby="mes-parcours-h">
              <h2 id="mes-parcours-h" className="mb-3 font-display text-xl font-semibold">
                Mes parcours
              </h2>
              <div className="space-y-4">
                {programs.map((p) => (
                  <Card key={p.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold">
                        <Link href={`/parcours/${p.slug}`} className="hover:underline">
                          {p.emoji ? `${p.emoji} ` : ""}
                          {p.title}
                        </Link>
                      </h3>
                      {p.completed ? <Badge variant="success">Terminé</Badge> : <Badge variant="outline">{p.doneCourses} / {p.totalCourses} cours</Badge>}
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {p.groups.map((g) => (
                        <li key={g.label} className="space-y-1">
                          <p className="text-xs text-muted">
                            {g.label} · {g.done}/{g.total}
                          </p>
                          <Progress value={g.total ? (g.done / g.total) * 100 : 0} size="sm" label={`Progression : ${g.label}`} />
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          {suggestions.length ? (
            <section aria-labelledby="suggestions-h">
              <h2 id="suggestions-h" className="mb-3 font-display text-xl font-semibold">
                Suggestions pour vous
              </h2>
              <ul className="grid gap-3 sm:grid-cols-3">
                {suggestions.map((c) => (
                  <li key={c.id}>
                    <Link href={`/cours/${c.slug}`} className="block h-full rounded-lg border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                      <span aria-hidden="true" className="text-2xl">
                        {c.emoji ?? "📘"}
                      </span>
                      <span className="mt-2 block font-medium">{c.title}</span>
                      {c.subtitle ? <span className="mt-1 line-clamp-2 block text-sm text-muted">{c.subtitle}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6" aria-label="Activité">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2 text-base">
                <Brain aria-hidden="true" className="size-5 text-primary" /> À réviser aujourd&apos;hui
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {due.total > 0 ? (
                <>
                  <p className="text-sm text-muted">
                    <strong className="text-fg">{due.total}</strong> carte{due.total > 1 ? "s" : ""} mémoire vous attend{due.total > 1 ? "ent" : ""}.
                  </p>
                  <Link href="/revisions" className={buttonVariants({ size: "sm" })}>
                    Lancer la révision
                  </Link>
                </>
              ) : (
                <p className="text-sm text-muted">Aucune carte à réviser pour le moment. Les cartes des leçons que vous ouvrez apparaîtront ici.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2 text-base">
                <Star aria-hidden="true" className="size-5 text-primary" /> Badges récents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {badges.length ? (
                <ul className="space-y-3">
                  {badges.map((b) => {
                    const def = BADGE_BY_KEY[b.badgeKey];
                    return def ? (
                      <li key={b.badgeKey} className="flex items-center gap-3">
                        <BadgeIcon icon={def.icon} className="size-10" />
                        <div>
                          <p className="text-sm font-medium">{def.title}</p>
                          <p className="text-xs text-muted">{def.description}</p>
                        </div>
                      </li>
                    ) : null;
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted">Terminez votre première leçon pour décrocher votre premier badge.</p>
              )}
              <Link href="/profil" className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
                Tous mes badges
              </Link>
            </CardContent>
          </Card>

          {announcements.length ? (
            <Card>
              <CardHeader>
                <CardTitle as="h2" className="flex items-center gap-2 text-base">
                  <Bell aria-hidden="true" className="size-5 text-primary" /> Annonces
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {announcements.map((a) => (
                    <li key={a.id}>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="line-clamp-3 text-sm text-muted">{a.body}</p>
                      <p className="text-xs text-faint">
                        {a.authorName} · {formatRelative(a.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          {deadlines.length ? (
            <Card>
              <CardHeader>
                <CardTitle as="h2" className="flex items-center gap-2 text-base">
                  <CalendarClock aria-hidden="true" className="size-5 text-primary" /> Échéances
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {deadlines.map((d) => (
                    <li key={d.key} className="text-sm">
                      <Link href={d.href} className="font-medium hover:underline">
                        {d.label}
                      </Link>
                      <p className="text-xs text-muted">
                        {d.className} · avant le {formatDate(d.dueAt)} {d.done ? "· fait" : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2 text-base">
                <MessageCircleQuestion aria-hidden="true" className="size-5 text-primary" /> Réponses à mes questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {replies.length ? (
                <ul className="space-y-3">
                  {replies.map((r) => (
                    <li key={r.answerId} className="text-sm">
                      <Link href={r.lessonSlug ? `/apprendre/${r.courseSlug}/${r.lessonSlug}?onglet=questions&portee=cours&question=${r.questionId}` : "/mes-questions"} className="font-medium hover:underline">
                        {r.questionTitle}
                      </Link>
                      <p className="text-xs text-muted">
                        {r.isInstructor ? "Un enseignant" : r.authorName} · {formatRelative(r.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Pas encore de réponse. Une question ? Posez-la dans l&apos;onglet « Questions » d&apos;une leçon.</p>
              )}
            </CardContent>
          </Card>

          <Link href="/mes-classes" className={buttonVariants({ variant: "outline", className: "w-full" })}>
            <Users aria-hidden="true" className="size-4" /> Mes classes
          </Link>
        </aside>
      </div>
    </>
  );
}
