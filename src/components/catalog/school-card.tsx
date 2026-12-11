import { plural } from "@/lib/catalog/format";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SchoolSummary } from "@/lib/catalog/types";

import { SchoolMonogram } from "./school-monogram";

export function SchoolCard({ school, headingLevel = "h3" }: { school: SchoolSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="flex items-start gap-3">
        <SchoolMonogram name={school.name} />
        <div className="min-w-0 space-y-1">
          <Heading className="font-display text-lg font-semibold leading-snug">
            <Link href={`/ecoles/${school.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {school.name}
            </Link>
          </Heading>
          {school.kind ? <p className="text-xs text-muted">{school.kind}</p> : null}
        </div>
      </div>
      {school.tagline ? <p className="text-sm text-muted">{school.tagline}</p> : null}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-xs text-muted">
        {!school.isPublic ? <Badge variant="warning">Privé</Badge> : null}
        {school.city ? (
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" /> {school.city}
          </span>
        ) : null}
        <span>
          {school.programCount} {plural(school.programCount, "parcours", "parcours")}
        </span>
      </div>
    </article>
  );
}
