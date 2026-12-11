import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, isNull, or } from "drizzle-orm";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { AiTutor } from "@/components/ai/ai-tutor";
import { BlockRenderer } from "@/components/blocks";
import { CourseCompletion } from "@/components/learning/course-completion";
import { FaqSearch } from "@/components/learning/faq-search";
import { BookmarkButton, CompleteButton } from "@/components/learning/lesson-actions";
import { NoteEditor } from "@/components/learning/note-editor";
import { ReaderShell } from "@/components/learning/reader-shell";
import { ReviewDialog } from "@/components/learning/review-dialog";
import { QaPanel } from "@/components/qa/qa-panel";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { getCourseAccess, loadOutline } from "@/lib/learning/access";
import { loadLessonRenderData } from "@/lib/learning/render-data";
import { cn, formatDuration } from "@/lib/utils";

type Props = { params: Promise<{ courseSlug: string; lessonSlug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const TABS = [
  { value: "lecon", label: "Leçon" },
  { value: "questions", label: "Questions" },
  { value: "faq", label: "FAQ" },
  { value: "notes", label: "Notes" },
] as const;
type Tab = (typeof TABS)[number]["value"];

const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseSlug, lessonSlug } = await params;
  const [row] = await db
    .select({ lesson: s.lessons.title, course: s.courses.title })
    .from(s.lessons)
    .innerJoin(s.courses, eq(s.courses.id, s.lessons.courseId))
    .where(and(eq(s.courses.slug, courseSlug), eq(s.lessons.slug, lessonSlug)))
    .limit(1);
  return { title: row ? `${row.lesson} · ${row.course}` : "Lecteur de leçon", robots: { index: false } };
}

export default async function LessonPage({ params, searchParams }: Props) {
  const { courseSlug, lessonSlug } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/apprendre/${courseSlug}/${lessonSlug}`);
  const access = await getCourseAccess(courseSlug, user);
  if (!access) notFound();
  const { course, enrollment, manager } = access;

  const [lesson] = await db.select().from(s.lessons).where(and(eq(s.lessons.courseId, course.id), eq(s.lessons.slug, lessonSlug))).limit(1);
  if (!lesson) notFound();
  const enrolled = Boolean(enrollment);
  if (!enrolled && !manager) {
    // Non inscrit : seule une leçon « aperçu » publiée est accessible, via la page publique.
    if (lesson.isPreview && lesson.status === "published" && course.status === "published") redirect(`/cours/${courseSlug}/apercu/${lessonSlug}`);
    redirect(`/cours/${courseSlug}`);
  }
  if (lesson.status !== "published" && !manager) notFound();

  const tab: Tab = TABS.find((t) => t.value === first(sp.onglet))?.value ?? "lecon";
  const outline = await loadOutline(course.id, user.id, manager);
  const flat = outline.flatMap((m) => m.lessons);
  const idx = flat.findIndex((l) => l.id === lesson.id);
  const currentModule = outline.find((m) => m.id === lesson.moduleId);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
  const base = `/apprendre/${courseSlug}`;
  const prevHref = prev ? `${base}/${prev.slug}` : null;
  const nextHref = next ? `${base}/${next.slug}` : null;
  const completed = flat.find((l) => l.id === lesson.id)?.completed ?? false;
  const progressPct = enrollment?.progressPct ?? 0;

  const [bookmark, certificate, review] = await Promise.all([
    db.select().from(s.bookmarks).where(and(eq(s.bookmarks.userId, user.id), eq(s.bookmarks.lessonId, lesson.id))).limit(1),
    enrolled && enrollment?.status === "completed"
      ? db.select({ id: s.certificates.id }).from(s.certificates).where(and(eq(s.certificates.userId, user.id), eq(s.certificates.courseId, course.id))).limit(1)
      : Promise.resolve([] as { id: string }[]),
    enrolled ? db.select({ rating: s.reviews.rating, comment: s.reviews.comment }).from(s.reviews).where(and(eq(s.reviews.userId, user.id), eq(s.reviews.courseId, course.id))).limit(1) : Promise.resolve([]),
  ]);
  const reviewEligible = enrolled && (progressPct >= 30 || enrollment?.status === "completed");

  let content: React.ReactNode;
  if (tab === "lecon") {
    const ctx = await loadLessonRenderData(lesson, user, enrolled ? "learn" : "preview");
    content =
      lesson.blocks.length === 0 ? (
        <EmptyState title="Cette leçon est en cours de rédaction" description="Revenez bientôt : le contenu sera publié prochainement." />
      ) : (
        <>
          <BlockRenderer blocks={lesson.blocks} context={ctx} />
          {/* Tuteur IA : ne s'affiche que si un fournisseur d'IA réel est configuré. */}
          <AiTutor courseId={course.id} lessonId={lesson.id} className="mt-10" />
        </>
      );
  } else if (tab === "questions") {
    content = (
      <QaPanel
        user={user}
        courseId={course.id}
        courseSlug={courseSlug}
        lessonId={lesson.id}
        lessonSlug={lessonSlug}
        lessonTitle={lesson.title}
        manager={manager}
        canAsk={enrolled || manager}
        params={{ portee: first(sp.portee), tri: first(sp.tri), q: first(sp.q), question: first(sp.question) }}
      />
    );
  } else if (tab === "faq") {
    const rows = await db
      .select()
      .from(s.faqs)
      .where(and(eq(s.faqs.courseId, course.id), or(isNull(s.faqs.lessonId), eq(s.faqs.lessonId, lesson.id))))
      .orderBy(asc(s.faqs.position));
    content = (
      <section aria-labelledby="faq-title" className="space-y-4">
        <h2 id="faq-title" className="font-display text-lg font-semibold">
          Questions fréquentes
        </h2>
        {rows.length === 0 ? (
          <EmptyState title="Pas encore de FAQ pour ce cours" description="Les questions les plus fréquentes apparaîtront ici. En attendant, posez la vôtre dans l'onglet « Questions »." />
        ) : (
          <FaqSearch items={rows.map((r) => ({ id: r.id, question: r.question, answer: r.answer, lessonScoped: r.lessonId === lesson.id }))} />
        )}
      </section>
    );
  } else {
    const [note] = await db.select({ body: s.notes.body }).from(s.notes).where(and(eq(s.notes.userId, user.id), eq(s.notes.lessonId, lesson.id))).limit(1);
    content = <NoteEditor lessonId={lesson.id} initial={note?.body ?? ""} editable={enrolled || manager} />;
  }

  const tabHref = (t: Tab) => `${base}/${lessonSlug}${t === "lecon" ? "" : `?onglet=${t}`}`;

  return (
    <ReaderShell
      courseSlug={courseSlug}
      courseTitle={course.title}
      modules={outline.map((m) => ({ id: m.id, title: m.title, lessons: m.lessons.map((l) => ({ id: l.id, slug: l.slug, title: l.title, kind: l.kind, durationMinutes: l.durationMinutes, completed: l.completed, draft: l.draft })) }))}
      currentLessonId={lesson.id}
      progressPct={progressPct}
      tracking={enrolled}
      prevHref={prevHref}
      nextHref={nextHref}
      sidebarFooter={
        reviewEligible ? (
          <ReviewDialog courseId={course.id} courseTitle={course.title} initialRating={review[0]?.rating} initialComment={review[0]?.comment} />
        ) : enrolled ? (
          <p className="text-xs text-muted">Votre avis sur le cours sera possible à partir de 30 % de progression.</p>
        ) : (
          <p className="text-xs text-muted">Mode aperçu enseignant : votre progression n&apos;est pas enregistrée.</p>
        )
      }
    >
      <CourseCompletion
        completed={enrollment?.status === "completed"}
        certificateId={certificate[0]?.id ?? null}
        courseId={course.id}
        courseTitle={course.title}
        review={review[0] ? { rating: review[0].rating, comment: review[0].comment } : null}
      />
      <header className="mb-6 space-y-3">
        <p className="text-sm text-muted">{currentModule ? `Module : ${currentModule.title}` : null}</p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 font-display text-2xl font-bold tracking-tight sm:text-3xl">{lesson.title}</h1>
          <div className="flex shrink-0 items-center gap-2">
            <BookmarkButton key={lesson.id} lessonId={lesson.id} bookmarked={bookmark.length > 0} />
            <CompleteButton lessonId={lesson.id} completed={completed} tracking={enrolled} />
          </div>
        </div>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {lesson.durationMinutes ? (
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden="true" className="size-4" /> {formatDuration(lesson.durationMinutes)}
            </span>
          ) : null}
          {lesson.status !== "published" ? <Badge variant="warning">Brouillon</Badge> : null}
          {lesson.summary ? <span>{lesson.summary}</span> : null}
        </p>
      </header>

      <nav aria-label="Sections de la leçon" className="mb-6 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={tabHref(t.value)}
            scroll={false}
            aria-current={tab === t.value ? "page" : undefined}
            className={cn("-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", tab === t.value ? "border-primary text-fg" : "border-transparent text-muted hover:text-fg")}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div>{content}</div>

      <nav aria-label="Navigation entre les leçons" className="mt-12 flex items-center justify-between gap-3 border-t border-border pt-6">
        {prev ? (
          <Link href={prevHref!} className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft aria-hidden="true" className="size-4" /> <span className="max-w-40 truncate sm:max-w-60">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={nextHref!} className={buttonVariants({ variant: completed ? "primary" : "outline" })}>
            <span className="max-w-40 truncate sm:max-w-60">{next.title}</span> <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <Link href="/mes-cours" className={buttonVariants({ variant: "outline" })}>
            Retour à mes cours
          </Link>
        )}
      </nav>
      <p className="mt-3 hidden text-center text-xs text-faint sm:block">Raccourcis : ← leçon précédente, → leçon suivante</p>
    </ReaderShell>
  );
}
