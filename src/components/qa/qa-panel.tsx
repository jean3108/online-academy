import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock, MessageCircleQuestion, Pin, Search } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import type * as s from "@/db/schema";
import { getQuestionThread, listQuestions, QUESTION_SORTS, type QuestionRow, type QuestionSort } from "@/lib/qa/queries";
import { cn, formatRelative, pluralize } from "@/lib/utils";
import { AnswerActions, AnswerForm, AskForm, QuestionActions, VoteButton } from "./qa-client";

export function QuestionBadges({ q }: { q: Pick<QuestionRow, "visibility" | "status" | "isPinned"> }) {
  return (
    <>
      {q.isPinned ? (
        <Badge variant="accent">
          <Pin aria-hidden="true" className="size-3" /> Épinglée
        </Badge>
      ) : null}
      {q.visibility === "private" ? (
        <Badge variant="warning">
          <Lock aria-hidden="true" className="size-3" /> Privée
        </Badge>
      ) : null}
      {q.status === "answered" ? (
        <Badge variant="success">
          <CheckCircle2 aria-hidden="true" className="size-3" /> Résolue
        </Badge>
      ) : null}
    </>
  );
}

export interface QaPanelProps {
  user: s.User;
  courseId: string;
  courseSlug: string;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  manager: boolean;
  /** Paramètres d'URL : portée, tri, recherche, question ouverte. */
  params: { portee?: string; tri?: string; q?: string; question?: string };
  canAsk: boolean;
}

function href(p: QaPanelProps, patch: Record<string, string | undefined>): string {
  const sp = new URLSearchParams({ onglet: "questions" });
  const merged = { portee: p.params.portee, tri: p.params.tri, q: p.params.q, question: undefined as string | undefined, ...patch };
  for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
  return `/apprendre/${p.courseSlug}/${p.lessonSlug}?${sp.toString()}`;
}

/** Onglet « Questions » du lecteur : liste (leçon ou cours entier), recherche, tri, fil de discussion. */
export async function QaPanel(p: QaPanelProps) {
  const scopeCourse = p.params.portee === "cours";
  const sort: QuestionSort = p.params.tri === "votees" || p.params.tri === "sans-reponse" ? p.params.tri : "recentes";

  if (p.params.question) {
    const thread = await getQuestionThread(p.user.id, p.user, p.params.question);
    if (!thread || thread.question.courseId !== p.courseId) {
      return (
        <div className="space-y-4">
          <Link href={href(p, { question: undefined })} className={buttonVariants({ variant: "ghost", size: "sm" })}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Retour aux questions
          </Link>
          <EmptyState icon={<Lock />} title="Question introuvable" description="Cette question n'existe pas, a été supprimée, ou elle est privée et réservée à son auteur et aux enseignants." />
        </div>
      );
    }
    const { question: q, answers } = thread;
    const isAuthor = q.authorId === p.user.id;
    return (
      <div className="space-y-6">
        <Link href={href(p, { question: undefined })} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Retour aux questions
        </Link>
        <article className="space-y-3 rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5" aria-labelledby="question-title">
          <div className="flex flex-wrap items-center gap-2">
            <QuestionBadges q={q} />
            {q.lessonTitle ? <Badge variant="outline">{q.lessonTitle}</Badge> : <Badge variant="outline">Cours</Badge>}
          </div>
          <h2 id="question-title" className="font-display text-xl font-semibold">
            {q.title}
          </h2>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Avatar name={q.authorName} src={q.authorAvatar} size="xs" />
            <span>{isAuthor ? "Vous" : q.authorName}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={q.createdAt.toISOString()}>{formatRelative(q.createdAt)}</time>
          </p>
          {q.visibility === "private" ? <p className="text-sm text-muted">Question privée : seuls {isAuthor ? "vous" : "son auteur"} et les enseignants du cours peuvent la voir.</p> : null}
          <Markdown>{q.body}</Markdown>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <VoteButton key={q.id} questionId={q.id} count={q.upvoteCount} voted={q.voted} disabled={isAuthor || q.visibility === "private"} />
            <QuestionActions question={{ id: q.id, title: q.title, body: q.body, isPinned: q.isPinned }} isAuthor={isAuthor} canModerate={thread.manager} afterDeleteHref={href(p, { question: undefined })} />
          </div>
        </article>

        <section aria-labelledby="answers-title" className="space-y-4">
          <h3 id="answers-title" className="font-display text-lg font-semibold">
            {pluralize(answers.length, "réponse")}
          </h3>
          {answers.length === 0 ? <p className="text-sm text-muted">Pas encore de réponse. Soyez le premier à aider !</p> : null}
          <ul className="space-y-4">
            {answers.map((a) => (
              <li key={a.id} id={`reponse-${a.id}`} className={cn("rounded-lg border p-4", a.isAccepted ? "border-success bg-success-soft/40" : "border-border bg-surface")}>
                <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                  <Avatar name={a.authorName} src={a.authorAvatar} size="xs" />
                  <span className="font-medium">{a.authorId === p.user.id ? "Vous" : a.authorName}</span>
                  {a.isInstructor ? <Badge variant="primary">Enseignant</Badge> : null}
                  {a.isAccepted ? (
                    <Badge variant="success">
                      <CheckCircle2 aria-hidden="true" className="size-3" /> Réponse acceptée
                    </Badge>
                  ) : null}
                  <time className="text-muted" dateTime={a.createdAt.toISOString()}>
                    {formatRelative(a.createdAt)}
                  </time>
                </div>
                <Markdown>{a.body}</Markdown>
                <AnswerActions
                  answer={{ id: a.id, body: a.body, isAccepted: a.isAccepted }}
                  canAccept={isAuthor || thread.manager}
                  canEdit={a.authorId === p.user.id}
                  canDelete={a.authorId === p.user.id || thread.manager}
                />
              </li>
            ))}
          </ul>
          {p.canAsk ? <AnswerForm questionId={q.id} /> : null}
        </section>
      </div>
    );
  }

  const rows = await listQuestions({ userId: p.user.id, courseId: p.courseId, lessonId: scopeCourse ? null : p.lessonId, sort, q: p.params.q, manager: p.manager });
  const scopeLabel = `la leçon « ${p.lessonTitle} »`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Portée des questions" className="flex gap-1 rounded-md bg-subtle p-1 text-sm">
          {[
            { v: undefined, label: "Cette leçon", on: !scopeCourse },
            { v: "cours", label: "Tout le cours", on: scopeCourse },
          ].map((o) => (
            <Link key={o.label} href={href(p, { portee: o.v })} aria-current={o.on ? "true" : undefined} className={cn("rounded-sm px-3 py-1.5 font-medium focus-visible:outline-2 focus-visible:outline-ring", o.on ? "bg-surface shadow-sm" : "text-muted hover:text-fg")}>
              {o.label}
            </Link>
          ))}
        </nav>
        {p.canAsk ? <AskForm courseId={p.courseId} lessonId={p.lessonId} scopeLabel={scopeLabel} /> : null}
      </div>

      <form method="get" action={`/apprendre/${p.courseSlug}/${p.lessonSlug}`} role="search" className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="onglet" value="questions" />
        {scopeCourse ? <input type="hidden" name="portee" value="cours" /> : null}
        <div className="relative min-w-48 flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            name="q"
            defaultValue={p.params.q ?? ""}
            aria-label="Rechercher dans les questions"
            placeholder="Rechercher une question…"
            className="h-10 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm placeholder:text-faint focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>
        <label className="sr-only" htmlFor="tri">
          Trier par
        </label>
        <select id="tri" name="tri" defaultValue={sort} className="h-10 rounded-md border border-border-strong bg-surface px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring">
          {QUESTION_SORTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button type="submit" className={buttonVariants({ variant: "outline" })}>
          Appliquer
        </button>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          icon={<MessageCircleQuestion />}
          title={p.params.q ? "Aucun résultat" : "Aucune question pour l'instant"}
          description={p.params.q ? "Essayez avec d'autres mots-clés." : "Une notion vous échappe ? Posez la première question, publique ou privée."}
        />
      ) : (
        <ul className="space-y-3">
          {rows.map((q) => (
            <li key={q.id}>
              <Link href={href(p, { question: q.id })} className="block rounded-lg border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <QuestionBadges q={q} />
                  {scopeCourse && q.lessonTitle ? <Badge variant="outline">{q.lessonTitle}</Badge> : null}
                </div>
                <h3 className="font-medium">{q.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{plain(q.body)}</p>
                <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted">
                  <span>{q.authorId === p.user.id ? "Vous" : q.authorName}</span>
                  <span>{formatRelative(q.createdAt)}</span>
                  <span>{pluralize(q.answerCount, "réponse")}</span>
                  <span>{pluralize(q.upvoteCount, "vote")}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Texte brut approximatif d'un Markdown (aperçu en liste uniquement ; jamais injecté comme HTML). */
export function plain(md: string): string {
  return md.replace(/```[\s\S]*?```/g, " [code] ").replace(/[`*_>#~[\]]/g, "").replace(/\s+/g, " ").trim();
}
