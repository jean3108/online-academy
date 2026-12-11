import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";
import { MessageCircleQuestion } from "lucide-react";
import { QuestionBadges, plain } from "@/components/qa/qa-panel";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { listMyQuestions } from "@/lib/qa/queries";
import { formatRelative, pluralize } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes questions" };

export default async function MyQuestionsPage() {
  const user = await requireUser("/mes-questions");
  const questions = await listMyQuestions(user.id);
  // Pour les questions de niveau « cours » (sans leçon), on ouvre le lecteur sur la première leçon du cours.
  const courseIds = [...new Set(questions.map((q) => q.courseId))];
  const firstLessons = courseIds.length
    ? await db
        .select({ courseId: s.lessons.courseId, slug: s.lessons.slug })
        .from(s.lessons)
        .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
        .where(inArray(s.lessons.courseId, courseIds))
        .orderBy(asc(s.modules.position), asc(s.lessons.position))
    : [];
  const fallback = new Map<string, string>();
  for (const l of firstLessons) if (!fallback.has(l.courseId)) fallback.set(l.courseId, l.slug);

  return (
    <>
      <PageHeader title="Mes questions" description="Toutes les questions que vous avez posées, publiques ou privées, et leur état." />
      {questions.length === 0 ? (
        <EmptyState icon={<MessageCircleQuestion />} title="Vous n'avez posé aucune question" description="Dans une leçon, ouvrez l'onglet « Questions » : vos enseignants et les autres étudiants peuvent vous répondre. Une question privée reste visible de vous et des enseignants uniquement." />
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => {
            const lessonSlug = q.lessonSlug ?? fallback.get(q.courseId);
            const href = lessonSlug ? `/apprendre/${q.courseSlug}/${lessonSlug}?onglet=questions&portee=cours&question=${q.id}` : `/cours/${q.courseSlug}`;
            return (
              <li key={q.id}>
                <Link href={href} className="block rounded-lg border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <QuestionBadges q={q} />
                    {q.status === "open" && q.answerCount === 0 ? <Badge variant="neutral">En attente de réponse</Badge> : null}
                    <Badge variant="outline">{q.courseTitle}</Badge>
                  </div>
                  <h2 className="font-medium">{q.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{plain(q.body)}</p>
                  <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted">
                    {q.lessonTitle ? <span>Leçon : {q.lessonTitle}</span> : <span>Question de cours</span>}
                    <span>{formatRelative(q.createdAt)}</span>
                    <span>{pluralize(q.answerCount, "réponse")}</span>
                    <span>{pluralize(q.upvoteCount, "vote")}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
