"use client";
import * as React from "react";
import { Bookmark, BookmarkCheck, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { completeLessonAction, toggleBookmarkAction, uncompleteLessonAction } from "@/lib/learning/learner-actions";

export function CompleteButton({ lessonId, completed, tracking }: { lessonId: string; completed: boolean; tracking: boolean }) {
  const [pending, start] = React.useTransition();
  if (!tracking) return null;
  return completed ? (
    <Button
      variant="outline"
      loading={pending}
      aria-label="Leçon terminée. Marquer comme non terminée"
      onClick={() =>
        start(async () => {
          const res = await uncompleteLessonAction(lessonId);
          if (!res.ok) toast.error(res.error);
        })
      }
    >
      <Check aria-hidden="true" className="size-4 text-success" /> Terminée
      <RotateCcw aria-hidden="true" className="size-3.5 text-muted" />
    </Button>
  ) : (
    <Button
      loading={pending}
      onClick={() =>
        start(async () => {
          const res = await completeLessonAction(lessonId);
          if (!res.ok) return void toast.error(res.error);
          if (!res.courseCompleted) toast.success(res.newlyCompleted ? "Leçon terminée, +10 XP" : "Leçon déjà terminée");
        })
      }
    >
      <Check aria-hidden="true" className="size-4" /> Marquer comme terminée
    </Button>
  );
}

export function BookmarkButton({ lessonId, bookmarked }: { lessonId: string; bookmarked: boolean }) {
  const [on, setOn] = React.useState(bookmarked);
  const [pending, start] = React.useTransition();
  React.useEffect(() => setOn(bookmarked), [bookmarked]);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={on}
      aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await toggleBookmarkAction(lessonId);
          if (!res.ok) return void toast.error(res.error);
          setOn(res.bookmarked);
          toast.info(res.bookmarked ? "Ajoutée à vos favoris." : "Retirée de vos favoris.");
        })
      }
    >
      {on ? <BookmarkCheck aria-hidden="true" className="size-5 text-primary" /> : <Bookmark aria-hidden="true" className="size-5" />}
    </Button>
  );
}
