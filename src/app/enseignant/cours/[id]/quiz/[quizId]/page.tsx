import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { QuizEditor } from "@/components/quiz-editor/quiz-editor";
import type { EditorQuiz, LessonOption } from "@/components/quiz-editor/types";
import { PageHeader } from "@/components/ui/page-header";
import { getProviderInfo } from "@/lib/ai/providers";
import { loadAssistantThread } from "@/lib/ai/thread";
import { getQuota } from "@/lib/ai/usage";
import { canManageCourse, requireRole } from "@/lib/auth";
import { computeQuizStats } from "./stats";

export const metadata: Metadata = { title: "Éditeur de quiz" };

export default async function QuizEditorPage({ params }: { params: Promise<{ id: string; quizId: string }> }) {
  const { id, quizId } = await params;
  const user = await requireRole("teacher");
  if (!(await canManageCourse(user, id))) notFound();
  const [quiz] = await db
    .select()
    .from(s.quizzes)
    .where(and(eq(s.quizzes.id, quizId), eq(s.quizzes.courseId, id)))
    .limit(1);
  if (!quiz) notFound();

  const lessonRows = await db
    .select({ id: s.lessons.id, title: s.lessons.title, moduleId: s.lessons.moduleId, moduleTitle: s.modules.title })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .where(eq(s.lessons.courseId, id))
    .orderBy(asc(s.modules.position), asc(s.lessons.position));
  const lessons: LessonOption[] = lessonRows;

  const provider = getProviderInfo();
  const [thread, quota, stats] = await Promise.all([
    loadAssistantThread(user.id, id, quiz.id),
    provider.real ? getQuota(user) : Promise.resolve(null),
    computeQuizStats(quiz),
  ]);

  const initial: EditorQuiz = {
    title: quiz.title,
    description: quiz.description ?? "",
    kind: quiz.kind,
    status: quiz.status,
    settings: quiz.settings ?? {},
    questions: Array.isArray(quiz.questions) ? quiz.questions : [],
    lessonId: quiz.lessonId,
  };

  return (
    <div className="w-full">
      <PageHeader
        title={quiz.title}
        description={quiz.aiGenerated ? "Quiz créé avec l'aide de l'assistant." : "Rédigez vos questions à la main ou laissez l'assistant vous proposer des idées."}
        breadcrumb={[{ label: "Quiz du cours", href: `/enseignant/cours/${id}/quiz` }, { label: "Éditeur" }]}
      />
      <QuizEditor
        quizId={quiz.id}
        initial={initial}
        lessons={lessons}
        stats={stats}
        assistant={{
          provider: { label: provider.label, real: provider.real, model: provider.model },
          quotaRemaining: quota ? quota.remaining : null,
          thread: thread
            ? { generationId: thread.generationId, messages: thread.messages, proposals: thread.proposals, accepted: thread.accepted, rejected: thread.rejected }
            : null,
        }}
      />
    </div>
  );
}
