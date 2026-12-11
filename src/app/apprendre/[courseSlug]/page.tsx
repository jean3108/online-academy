import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCourseAccess, loadOutline } from "@/lib/learning/access";

/** Redirige vers la dernière leçon consultée, sinon vers la première leçon du cours. */
export default async function CourseEntryPage({ params }: { params: Promise<{ courseSlug: string }> }) {
  const { courseSlug } = await params;
  const user = await requireUser(`/apprendre/${courseSlug}`);
  const access = await getCourseAccess(courseSlug, user);
  if (!access) notFound();
  if (!access.enrollment && !access.manager) redirect(`/cours/${courseSlug}`);
  const outline = await loadOutline(access.course.id, user.id, access.manager);
  const lessons = outline.flatMap((m) => m.lessons);
  if (lessons.length === 0) redirect(`/cours/${courseSlug}`);
  const target = lessons.find((l) => l.id === access.enrollment?.lastLessonId) ?? lessons[0];
  redirect(`/apprendre/${courseSlug}/${target.slug}`);
}
