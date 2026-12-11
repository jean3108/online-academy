import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { db } from "@/db";
import * as s from "@/db/schema";
import { LessonEditor, LessonEditorBackLink } from "@/components/editor/lesson-editor";
import { getManagedCourse } from "@/lib/teaching/access";

export const metadata: Metadata = { title: "Éditeur de leçon · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function LessonEditorPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
  const { id, lessonId } = await params;
  const { course } = await getManagedCourse(id);
  const [lesson] = await db.select().from(s.lessons).where(and(eq(s.lessons.id, lessonId), eq(s.lessons.courseId, id))).limit(1);
  if (!lesson) notFound();
  const quizzes = await db.select().from(s.quizzes).where(eq(s.quizzes.courseId, id)).orderBy(asc(s.quizzes.title));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <LessonEditorBackLink courseId={id} />
        <Link href={`/apprendre/${course.slug}/${lesson.slug}`} className="inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4">
          Ouvrir dans le lecteur <ExternalLink className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      <LessonEditor
        key={lesson.id}
        courseId={id}
        courseSlug={course.slug}
        lessonId={lesson.id}
        version={lesson.updatedAt.getTime()}
        initialMeta={{
          title: lesson.title,
          slug: lesson.slug,
          summary: lesson.summary ?? "",
          kind: lesson.kind,
          durationMinutes: lesson.durationMinutes,
          isPreview: lesson.isPreview,
          status: lesson.status,
        }}
        initialBlocks={lesson.blocks}
        quizzes={quizzes.map((q) => ({ id: q.id, title: q.title, status: q.status, questionCount: q.questions.length }))}
      />
    </div>
  );
}
