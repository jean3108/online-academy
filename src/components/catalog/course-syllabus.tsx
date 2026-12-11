"use client";

import { plural } from "@/lib/catalog/format";
import * as React from "react";
import Link from "next/link";
import { ChevronDown, ClipboardCheck, Code2, FileText, FolderGit2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SyllabusModule } from "@/lib/catalog/types";
import { cn, formatDuration } from "@/lib/utils";

const KIND = {
  lesson: { label: "Leçon", icon: FileText },
  quiz: { label: "Quiz", icon: ClipboardCheck },
  exercise: { label: "Exercice", icon: Code2 },
  project: { label: "Projet", icon: FolderGit2 },
} as const;

export interface CourseSyllabusProps {
  courseSlug: string;
  modules: SyllabusModule[];
}

/** Programme détaillé : modules repliables → leçons (durée, type, badge « Aperçu » avec lien public). */
export function CourseSyllabus({ courseSlug, modules }: CourseSyllabusProps) {
  const baseId = React.useId();
  const [open, setOpen] = React.useState<Set<string>>(() => new Set(modules.slice(0, 1).map((m) => m.id)));
  const allOpen = open.size === modules.length;

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (modules.length === 0) return <p className="text-muted">Le programme détaillé de ce cours sera bientôt disponible.</p>;

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button variant="ghost" size="sm" onClick={() => setOpen(allOpen ? new Set() : new Set(modules.map((m) => m.id)))}>
          {allOpen ? "Tout replier" : "Tout déplier"}
        </Button>
      </div>
      <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
        {modules.map((mod, i) => {
          const isOpen = open.has(mod.id);
          const minutes = mod.lessons.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);
          const panelId = `${baseId}-${mod.id}`;
          return (
            <li key={mod.id}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(mod.id)}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5"
                >
                  <ChevronDown aria-hidden="true" className={cn("size-5 shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      Module {i + 1} — {mod.title}
                    </span>
                    <span className="block text-xs text-muted">
                      {mod.lessons.length} {plural(mod.lessons.length, "leçon")}
                      {minutes > 0 ? ` · ${formatDuration(minutes)}` : ""}
                    </span>
                  </span>
                </button>
              </h3>
              <div id={panelId} hidden={!isOpen}>
                {mod.description ? <p className="px-5 pb-2 text-sm text-muted sm:pl-13">{mod.description}</p> : null}
                <ul className="border-t border-border bg-surface-2">
                  {mod.lessons.map((lesson) => {
                    const Icon = KIND[lesson.kind].icon;
                    return (
                      <li key={lesson.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-3 last:border-b-0 sm:px-5 sm:pl-13">
                        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                        <span className="min-w-0 flex-1">
                          {lesson.isPreview ? (
                            <Link href={`/cours/${courseSlug}/apercu/${lesson.slug}`} className="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                              {lesson.title}
                            </Link>
                          ) : (
                            <span>{lesson.title}</span>
                          )}
                          <span className="sr-only"> ({KIND[lesson.kind].label})</span>
                        </span>
                        {lesson.isPreview ? (
                          <Badge variant="primary">
                            <Eye aria-hidden="true" className="size-3" /> Aperçu
                          </Badge>
                        ) : null}
                        <span aria-hidden="true" className="hidden text-xs text-muted sm:inline">
                          {KIND[lesson.kind].label}
                        </span>
                        {lesson.durationMinutes ? <span className="w-14 text-right text-xs text-muted">{formatDuration(lesson.durationMinutes)}</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
