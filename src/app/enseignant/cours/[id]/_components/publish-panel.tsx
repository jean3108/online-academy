"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { setCourseStatusAction } from "@/lib/teaching/course-actions";
import type { PublishCheck } from "@/lib/teaching/publish";

export function PublishPanel({ courseId, status, checks }: { courseId: string; status: "draft" | "published" | "archived"; checks: PublishCheck[] }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const blocked = checks.some((c) => c.blocking && !c.ok);

  const change = (next: "draft" | "published" | "archived", message: string) =>
    startTransition(async () => {
      const res = await setCourseStatusAction(courseId, next);
      if (res.ok) {
        toast.success(message);
        router.refresh();
      } else toast.error(res.error);
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Publication</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm" aria-label="Contrôles avant publication">
          {checks.map((c) => (
            <li key={c.id} className="flex gap-2">
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Validé" />
              ) : c.blocking ? (
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Bloquant" />
              ) : (
                <Circle className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Recommandé" />
              )}
              <span>
                {c.label}
                {!c.ok && c.hint ? <span className="block text-xs text-muted">{c.hint}</span> : null}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {status !== "published" ? (
            <Button onClick={() => change("published", "Cours publié : il est visible dans le catalogue.")} loading={pending} disabled={blocked}>
              Publier le cours
            </Button>
          ) : (
            <Button variant="outline" onClick={() => change("draft", "Cours dépublié : retour en brouillon.")} loading={pending}>
              Dépublier
            </Button>
          )}
          {status !== "archived" ? (
            <Button variant="ghost" onClick={() => change("archived", "Cours archivé.")} disabled={pending}>
              Archiver
            </Button>
          ) : null}
        </div>
        {blocked ? <p className="text-xs text-muted">Corrigez les points bloquants pour pouvoir publier.</p> : null}
      </CardContent>
    </Card>
  );
}
