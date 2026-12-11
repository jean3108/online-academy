import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, sql } from "drizzle-orm";
import { ClipboardCheck, Plus, Sparkles } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { getProviderInfo } from "@/lib/ai/providers";
import { canManageCourse, requireRole } from "@/lib/auth";
import { formatRelative, pluralize } from "@/lib/utils";
import { createQuizAction } from "./actions";

export const metadata: Metadata = { title: "Quiz du cours" };

const KIND_LABEL = { practice: "Entraînement", graded: "Noté", final: "Examen final" } as const;

export default async function CourseQuizzesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erreur?: string }> }) {
  const { id } = await params;
  const { erreur } = await searchParams;
  const user = await requireRole("teacher");
  if (!(await canManageCourse(user, id))) notFound();
  const [course] = await db.select({ id: s.courses.id, title: s.courses.title }).from(s.courses).where(eq(s.courses.id, id)).limit(1);
  if (!course) notFound();

  const quizzes = await db
    .select({
      id: s.quizzes.id,
      title: s.quizzes.title,
      kind: s.quizzes.kind,
      status: s.quizzes.status,
      questions: s.quizzes.questions,
      lessonTitle: s.lessons.title,
      aiGenerated: s.quizzes.aiGenerated,
      updatedAt: s.quizzes.updatedAt,
      attempts: sql<number>`(select count(*) from quiz_attempts qa where qa.quiz_id = ${s.quizzes.id})`,
    })
    .from(s.quizzes)
    .leftJoin(s.lessons, eq(s.lessons.id, s.quizzes.lessonId))
    // Les quiz « à la volée » des étudiants (clé practice:…) n'apparaissent pas ici.
    .where(and(eq(s.quizzes.courseId, id), sql`(${s.quizzes.key} is null or ${s.quizzes.key} not like 'practice:%')`))
    .orderBy(desc(s.quizzes.updatedAt));

  const provider = getProviderInfo();
  const createAction = createQuizAction.bind(null, id);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader
        title="Quiz du cours"
        description={course.title}
        breadcrumb={[{ label: "Mes cours", href: "/enseignant/cours" }, { label: course.title, href: `/enseignant/cours/${id}` }, { label: "Quiz" }]}
      />

      <Card className="mb-8">
        <CardContent className="pt-6">
          <form action={createAction} className="grid gap-4 sm:grid-cols-[1fr_200px_auto] sm:items-end">
            <Field label="Titre du nouveau quiz" required error={erreur === "titre" ? "Donnez un titre au quiz." : null}>
              <Input name="title" maxLength={160} placeholder="Ex. Quiz — Les boucles" required />
            </Field>
            <Field label="Type">
              <Select name="kind" defaultValue="practice">
                <option value="practice">Entraînement (correction immédiate)</option>
                <option value="graded">Noté</option>
                <option value="final">Examen final</option>
              </Select>
            </Field>
            <Button type="submit">
              <Plus aria-hidden="true" className="size-4" /> Créer le quiz
            </Button>
          </form>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Sparkles aria-hidden="true" className="size-4 text-primary" />
            {provider.real ? `Assistant IA disponible (${provider.label}).` : "Assistant en mode démonstration (sans IA) : il fabrique des questions à partir du contenu de vos leçons."}
          </p>
        </CardContent>
      </Card>

      {quizzes.length === 0 ? (
        <EmptyState icon={<ClipboardCheck />} title="Aucun quiz pour l'instant" description="Créez votre premier quiz ci-dessus : vous pourrez le rédiger à la main ou vous faire aider par l'assistant." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {quizzes.map((q) => (
            <li key={q.id} className="relative">
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3 pt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={q.status === "published" ? "success" : "warning"}>{q.status === "published" ? "Publié" : "Brouillon"}</Badge>
                    <Badge variant="outline">{KIND_LABEL[q.kind]}</Badge>
                    {q.aiGenerated ? <Badge variant="info">Assisté par IA</Badge> : null}
                  </div>
                  <h2 className="font-display text-lg font-semibold">
                    <Link href={`/enseignant/cours/${id}/quiz/${q.id}`} className="after:absolute after:inset-0 hover:text-primary focus-visible:outline-none focus-visible:underline">
                      {q.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-muted">
                    {pluralize(Array.isArray(q.questions) ? q.questions.length : 0, "question")} · {pluralize(Number(q.attempts), "tentative")}
                    {q.lessonTitle ? ` · Leçon « ${q.lessonTitle} »` : " · Non rattaché à une leçon"}
                  </p>
                  <p className="mt-auto text-xs text-faint">Modifié {formatRelative(q.updatedAt)}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
