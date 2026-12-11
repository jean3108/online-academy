import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { ActionButton } from "@/components/admin/action-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/db";
import * as s from "@/db/schema";
import { deleteAnswerAsAdmin, deleteQuestionAsAdmin, deleteReviewAsAdmin } from "@/lib/admin/misc-actions";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Modération · Administration" };
export const dynamic = "force-dynamic";

const excerpt = (text: string, n = 220) => (text.length > n ? `${text.slice(0, n).trimEnd()}…` : text);

export default async function ModerationPage() {
  await requireRole("admin");
  const [questions, answers, reviews] = await Promise.all([
    db
      .select({ q: s.questions, author: s.users.name, course: s.courses.title })
      .from(s.questions)
      .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
      .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
      .orderBy(desc(s.questions.createdAt))
      .limit(30),
    db
      .select({ a: s.answers, author: s.users.name, question: s.questions.title })
      .from(s.answers)
      .innerJoin(s.users, eq(s.users.id, s.answers.authorId))
      .innerJoin(s.questions, eq(s.questions.id, s.answers.questionId))
      .orderBy(desc(s.answers.createdAt))
      .limit(30),
    db
      .select({ r: s.reviews, author: s.users.name, course: s.courses.title })
      .from(s.reviews)
      .innerJoin(s.users, eq(s.users.id, s.reviews.userId))
      .innerJoin(s.courses, eq(s.courses.id, s.reviews.courseId))
      .orderBy(desc(s.reviews.createdAt))
      .limit(30),
  ]);
  const empty = <p className="py-6 text-center text-sm text-muted">Rien à modérer ici.</p>;
  return (
    <>
      <PageHeader title="Modération" description="Derniers contenus publiés par les utilisateurs. Les questions privées sont visibles ici pour permettre la modération." />
      <Tabs defaultValue="questions">
        <TabsList>
          <TabsTrigger value="questions">Questions ({questions.length})</TabsTrigger>
          <TabsTrigger value="answers">Réponses ({answers.length})</TabsTrigger>
          <TabsTrigger value="reviews">Avis ({reviews.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="questions">
          {questions.length === 0 ? empty : null}
          <ul className="space-y-3">
            {questions.map(({ q, author, course }) => (
              <li key={q.id}>
                <Card>
                  <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-medium">{q.title}</p>
                      <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">{excerpt(q.body)}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                        {author} · {course} · {formatDateTime(q.createdAt)}
                        <Badge variant={q.visibility === "private" ? "warning" : "neutral"}>{q.visibility === "private" ? "Privée" : "Publique"}</Badge>
                        <Badge variant={q.status === "open" ? "info" : "success"}>{q.status === "open" ? "Ouverte" : q.status === "answered" ? "Répondue" : "Close"}</Badge>
                      </p>
                    </div>
                    <ActionButton variant="danger" action={deleteQuestionAsAdmin.bind(null, q.id)} confirm={{ title: "Supprimer cette question ?", description: "Ses réponses seront supprimées avec elle.", confirmLabel: "Supprimer" }}>
                      Supprimer
                    </ActionButton>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="answers">
          {answers.length === 0 ? empty : null}
          <ul className="space-y-3">
            {answers.map(({ a, author, question }) => (
              <li key={a.id}>
                <Card>
                  <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs text-muted">En réponse à « {question} »</p>
                      <p className="mt-1 whitespace-pre-line break-words text-sm">{excerpt(a.body)}</p>
                      <p className="mt-2 text-xs text-muted">
                        {author} · {formatDateTime(a.createdAt)} {a.isInstructor ? <Badge variant="primary">Enseignant</Badge> : null}
                      </p>
                    </div>
                    <ActionButton variant="danger" action={deleteAnswerAsAdmin.bind(null, a.id)} confirm={{ title: "Supprimer cette réponse ?", confirmLabel: "Supprimer" }}>
                      Supprimer
                    </ActionButton>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="reviews">
          {reviews.length === 0 ? empty : null}
          <ul className="space-y-3">
            {reviews.map(({ r, author, course }) => (
              <li key={r.id}>
                <Card>
                  <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-medium">
                        <span aria-label={`${r.rating} sur 5`}>{"★".repeat(r.rating)}{"☆".repeat(Math.max(0, 5 - r.rating))}</span> · {course}
                      </p>
                      {r.comment ? <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">{excerpt(r.comment)}</p> : null}
                      <p className="mt-2 text-xs text-muted">{author} · {formatDateTime(r.createdAt)}</p>
                    </div>
                    <ActionButton variant="danger" action={deleteReviewAsAdmin.bind(null, r.id)} confirm={{ title: "Supprimer cet avis ?", description: "La note moyenne du cours sera recalculée.", confirmLabel: "Supprimer" }}>
                      Supprimer
                    </ActionButton>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </>
  );
}
