import type { Metadata } from "next";
import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";
import { MessageCircleQuestion } from "lucide-react";
import { db } from "@/db";
import * as s from "@/db/schema";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { isRealAiAvailable } from "@/lib/ai/providers";
import { requireRole } from "@/lib/auth";
import { pluralize } from "@/lib/utils";
import { QuestionCard, type InboxAnswer, type InboxQuestion } from "./_components/question-card";

export const metadata: Metadata = { title: "Questions des étudiants" };

const PAGE_SIZE = 20;
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function InboxPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireRole("teacher");
  const sp = await searchParams;

  const courseRows =
    user.role === "admin"
      ? await db.select({ id: s.courses.id, title: s.courses.title }).from(s.courses).orderBy(asc(s.courses.title))
      : await db
          .select({ id: s.courses.id, title: s.courses.title })
          .from(s.courses)
          .where(or(eq(s.courses.authorId, user.id), sql`${s.courses.id} in (select course_id from course_teachers where user_id = ${user.id})`))
          .orderBy(asc(s.courses.title));
  const courseIds = courseRows.map((c) => c.id);

  const courseFilter = one(sp.cours);
  const status = ["open", "answered", "closed"].includes(one(sp.statut) ?? "") ? (one(sp.statut) as "open" | "answered" | "closed") : undefined;
  const visibility = ["public", "private"].includes(one(sp.visibilite) ?? "") ? (one(sp.visibilite) as "public" | "private") : undefined;
  const unanswered = one(sp.sans_reponse) === "1";
  const page = Math.max(1, Number.parseInt(one(sp.page) ?? "1", 10) || 1);

  const where = and(
    courseIds.length ? inArray(s.questions.courseId, courseFilter && courseIds.includes(courseFilter) ? [courseFilter] : courseIds) : sql`0`,
    status ? eq(s.questions.status, status) : undefined,
    visibility ? eq(s.questions.visibility, visibility) : undefined,
    unanswered ? and(eq(s.questions.answerCount, 0), sql`${s.questions.status} <> 'closed'`) : undefined,
  );

  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)` }).from(s.questions).where(where);
  const rows = await db
    .select({
      id: s.questions.id,
      title: s.questions.title,
      body: s.questions.body,
      visibility: s.questions.visibility,
      status: s.questions.status,
      isPinned: s.questions.isPinned,
      answerCount: s.questions.answerCount,
      createdAt: s.questions.createdAt,
      courseId: s.questions.courseId,
      courseTitle: s.courses.title,
      lessonTitle: s.lessons.title,
      authorName: s.users.name,
    })
    .from(s.questions)
    .innerJoin(s.courses, eq(s.courses.id, s.questions.courseId))
    .innerJoin(s.users, eq(s.users.id, s.questions.authorId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(where)
    .orderBy(desc(s.questions.isPinned), desc(s.questions.createdAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const ids = rows.map((r) => r.id);
  const [answerRows, faqRows] = ids.length
    ? await Promise.all([
        db
          .select({ id: s.answers.id, questionId: s.answers.questionId, body: s.answers.body, isInstructor: s.answers.isInstructor, isAccepted: s.answers.isAccepted, createdAt: s.answers.createdAt, authorName: s.users.name })
          .from(s.answers)
          .innerJoin(s.users, eq(s.users.id, s.answers.authorId))
          .where(inArray(s.answers.questionId, ids))
          .orderBy(asc(s.answers.createdAt)),
        db.select({ sourceQuestionId: s.faqs.sourceQuestionId }).from(s.faqs).where(inArray(s.faqs.sourceQuestionId, ids)),
      ])
    : [[], []];
  const promoted = new Set(faqRows.map((f) => f.sourceQuestionId));
  const answersBy = new Map<string, InboxAnswer[]>();
  for (const a of answerRows) {
    const list = answersBy.get(a.questionId) ?? [];
    list.push({ id: a.id, body: a.body, authorName: a.authorName, isInstructor: a.isInstructor, isAccepted: a.isAccepted, createdAt: a.createdAt.toISOString() });
    answersBy.set(a.questionId, list);
  }
  const questions: InboxQuestion[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    visibility: r.visibility,
    status: r.status,
    isPinned: r.isPinned,
    createdAt: r.createdAt.toISOString(),
    courseTitle: r.courseTitle,
    lessonTitle: r.lessonTitle,
    authorName: r.authorName,
    answers: answersBy.get(r.id) ?? [],
    promoted: promoted.has(r.id),
  }));

  const pageCount = Math.max(1, Math.ceil(Number(total) / PAGE_SIZE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (courseFilter) u.set("cours", courseFilter);
    if (status) u.set("statut", status);
    if (visibility) u.set("visibilite", visibility);
    if (unanswered) u.set("sans_reponse", "1");
    if (p > 1) u.set("page", String(p));
    const str = u.toString();
    return `/enseignant/questions${str ? `?${str}` : ""}`;
  };
  const aiReal = isRealAiAvailable();

  return (
    <div className="w-full">
      <PageHeader title="Questions des étudiants" description={`${pluralize(Number(total), "question")} dans vos cours. Répondez, épinglez, et transformez les questions fréquentes en FAQ.`} />

      <form method="get" className="mb-6 grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto_auto] lg:items-end">
        <Field label="Cours" htmlFor="f-cours">
          <Select id="f-cours" name="cours" defaultValue={courseFilter ?? ""}>
            <option value="">Tous mes cours</option>
            {courseRows.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Statut" htmlFor="f-statut">
          <Select id="f-statut" name="statut" defaultValue={status ?? ""}>
            <option value="">Tous</option>
            <option value="open">Ouvertes</option>
            <option value="answered">Répondues</option>
            <option value="closed">Clôturées</option>
          </Select>
        </Field>
        <Field label="Visibilité" htmlFor="f-vis">
          <Select id="f-vis" name="visibilite" defaultValue={visibility ?? ""}>
            <option value="">Toutes</option>
            <option value="public">Publiques</option>
            <option value="private">Privées</option>
          </Select>
        </Field>
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" name="sans_reponse" value="1" defaultChecked={unanswered} className="size-4 accent-[var(--color-primary)]" /> Sans réponse
        </label>
        <Button type="submit" variant="secondary">
          Filtrer
        </Button>
      </form>

      {questions.length === 0 ? (
        <EmptyState icon={<MessageCircleQuestion />} title="Aucune question" description={courseIds.length === 0 ? "Vous n'avez pas encore de cours." : "Aucune question ne correspond à ces filtres."} />
      ) : (
        <ul className="space-y-4">
          {questions.map((q) => (
            <li key={q.id}>
              <QuestionCard question={q} aiReal={aiReal} />
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 ? <Pagination className="mt-8" page={page} pageCount={pageCount} hrefFor={qs} /> : null}
    </div>
  );
}
