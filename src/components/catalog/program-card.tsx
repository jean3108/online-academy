import Link from "next/link";
import { Clock, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProgramSummary } from "@/lib/catalog/types";
import { formatHours } from "@/lib/catalog/format";
import { pluralize } from "@/lib/utils";
import { LevelBadge } from "./level-badge";

export function ProgramCard({ program, headingLevel = "h3" }: { program: ProgramSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-2xl">
          {program.emoji ?? "🎓"}
        </span>
        <div className="min-w-0 space-y-1">
          <Heading className="font-display text-lg font-semibold leading-snug">
            <Link href={`/parcours/${program.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {program.title}
            </Link>
          </Heading>
          {program.officialTitle ? <p className="text-xs font-medium text-muted">{program.officialTitle}</p> : null}
        </div>
      </div>
      {program.subtitle ? <p className="line-clamp-3 text-sm text-muted">{program.subtitle}</p> : null}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <LevelBadge level={program.level} />
        {program.school ? <Badge variant="outline">{program.school.shortName ?? program.school.name}</Badge> : null}
        {!program.school?.isPublic && program.school ? <Badge variant="warning">Privé</Badge> : null}
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Layers aria-hidden="true" className="size-3.5" /> {program.courseCount} {pluralize(program.courseCount, "cours", "cours")}
        </span>
        {program.durationHours ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Clock aria-hidden="true" className="size-3.5" /> {formatHours(program.durationHours)}
          </span>
        ) : null}
      </div>
    </article>
  );
}
