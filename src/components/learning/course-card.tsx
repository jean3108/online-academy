import Link from "next/link";
import { Award, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { EnrolledCourse } from "@/lib/learning/dashboard";
import { formatRelative } from "@/lib/utils";
import { ReviewDialog } from "./review-dialog";

const LEVELS = { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" } as const;

/** Carte d'un cours suivi : progression, reprise, certificat, avis. */
export function EnrolledCourseCard({ course, showReview = false }: { course: EnrolledCourse; showReview?: boolean }) {
  const done = course.status === "completed";
  const href = course.lastLessonSlug ? `/apprendre/${course.slug}/${course.lastLessonSlug}` : `/apprendre/${course.slug}`;
  return (
    <Card className="flex h-full flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-2xl">
          {course.emoji ?? "📘"}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-tight">
            <Link href={`/cours/${course.slug}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-ring">
              {course.title}
            </Link>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
            <Badge variant="outline">{LEVELS[course.level]}</Badge>
            {done ? (
              <Badge variant="success">
                <CheckCircle2 aria-hidden="true" className="size-3" /> Terminé
              </Badge>
            ) : null}
            {course.lastAccessAt ? <span>Dernière visite {formatRelative(course.lastAccessAt)}</span> : null}
          </p>
        </div>
      </div>
      <div className="space-y-1.5">
        <Progress value={course.progressPct} tone={done ? "success" : "primary"} label={`Progression : ${course.title}`} />
        <p className="text-xs text-muted">
          {course.progressPct} % · {course.totalLessons} leçon{course.totalLessons > 1 ? "s" : ""}
        </p>
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link href={href} className={buttonVariants({ variant: done ? "outline" : "primary", size: "sm" })}>
          {done ? "Revoir le cours" : course.progressPct > 0 ? "Continuer" : "Commencer"}
        </Link>
        {course.certificateId ? (
          <Link href={`/certificats/${course.certificateId}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
            <Award aria-hidden="true" className="size-4" /> Certificat
          </Link>
        ) : null}
        {showReview && (done || course.progressPct >= 30) ? <ReviewDialog courseId={course.courseId} courseTitle={course.title} initialRating={course.myRating} variant="ghost" /> : null}
      </div>
    </Card>
  );
}
