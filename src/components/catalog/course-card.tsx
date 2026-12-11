import Link from "next/link";
import { BookOpen, Clock, Users } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { CourseSummary } from "@/lib/catalog/types";
import { formatNumber, pluralize } from "@/lib/utils";
import { formatHours } from "@/lib/catalog/format";
import { LevelBadge } from "./level-badge";
import { RatingStars } from "./rating-stars";

export interface CourseCardProps {
  course: CourseSummary;
  /** Progression de l'utilisateur connecté, si inscrit. */
  progressPct?: number | null;
  /** Intitulé de maquette (parcours d'école) affiché au-dessus du titre. */
  eyebrow?: string | null;
  headingLevel?: "h2" | "h3";
}

export function CourseCard({ course, progressPct, eyebrow, headingLevel = "h3" }: CourseCardProps) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div aria-hidden="true" className="flex h-24 items-center justify-between bg-primary-soft px-5">
        <span className="text-4xl">{course.emoji ?? "💻"}</span>
        {course.category ? <span className="rounded-full bg-surface/80 px-2.5 py-0.5 text-xs font-medium text-fg">{course.category}</span> : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={course.level} />
          {course.durationHours ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <Clock aria-hidden="true" className="size-3.5" /> {formatHours(course.durationHours)}
            </span>
          ) : null}
        </div>
        <div className="space-y-1">
          {eyebrow ? <p className="text-xs font-medium text-muted">{eyebrow}</p> : null}
          <Heading className="font-display text-lg font-semibold leading-snug">
            <Link href={`/cours/${course.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {course.title}
            </Link>
          </Heading>
          {course.subtitle ? <p className="line-clamp-2 text-sm text-muted">{course.subtitle}</p> : null}
        </div>
        <div className="mt-auto space-y-3 pt-2">
          <RatingStars rating={course.ratingAvg} count={course.ratingCount} />
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <li className="inline-flex items-center gap-1">
              <BookOpen aria-hidden="true" className="size-3.5" /> {course.lessonCount} {pluralize(course.lessonCount, "leçon")}
            </li>
            <li className="inline-flex items-center gap-1">
              <Users aria-hidden="true" className="size-3.5" /> {formatNumber(course.enrollmentCount)} {pluralize(course.enrollmentCount, "inscrit")}
            </li>
          </ul>
          {progressPct != null ? <Progress value={progressPct} size="sm" label={`Progression dans ${course.title}`} /> : null}
        </div>
      </div>
    </article>
  );
}
