"use client";
import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { saveExerciseResult } from "@/lib/learning/actions";
import type { LessonRenderContext } from "@/lib/learning/types";

/** Enregistre une réussite / tentative de mini-jeu (silencieux en prévisualisation ou hors connexion). */
export function useSaveResult(context: Pick<LessonRenderContext, "lessonId" | "mode">, blockId: string) {
  return React.useCallback(
    async (solved: boolean) => {
      if (context.mode === "preview") return;
      try {
        await saveExerciseResult({ lessonId: context.lessonId, blockId, solved });
      } catch {
        /* la progression n'est pas critique : l'échec d'enregistrement ne doit pas gêner le jeu */
      }
    },
    [blockId, context.lessonId, context.mode],
  );
}

export function GameShell({ title, kind, solved, instructions, children }: { title?: string; kind: string; solved?: boolean; instructions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-label={`${kind}${title ? ` : ${title}` : ""}`} className="space-y-4 rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-semibold">{title ?? kind}</h3>
        <Badge variant="accent">{kind}</Badge>
        {solved ? (
          <Badge variant="success">
            <CheckCircle2 aria-hidden="true" className="size-3.5" /> Réussi
          </Badge>
        ) : null}
      </header>
      {instructions ? <div>{instructions}</div> : null}
      {children}
    </section>
  );
}
