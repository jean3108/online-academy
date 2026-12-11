"use client";
import * as React from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { submitReviewAction } from "@/lib/learning/learner-actions";
import { cn } from "@/lib/utils";

/** Avis sur un cours : note 1–5 (groupe de boutons radio accessible) + commentaire. */
export function ReviewDialog({ courseId, courseTitle, initialRating, initialComment, triggerLabel, variant = "outline", open: controlledOpen, onOpenChange }: {
  courseId: string;
  courseTitle: string;
  initialRating?: number | null;
  initialComment?: string | null;
  triggerLabel?: string;
  variant?: "outline" | "primary" | "ghost" | "secondary";
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
}) {
  const [innerOpen, setInnerOpen] = React.useState(false);
  const open = controlledOpen ?? innerOpen;
  const setOpen = onOpenChange ?? setInnerOpen;
  const [rating, setRating] = React.useState(initialRating ?? 0);
  const [comment, setComment] = React.useState(initialComment ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const uid = React.useId();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) return setError("Choisissez une note de 1 à 5 étoiles.");
    setError(null);
    start(async () => {
      const res = await submitReviewAction({ courseId, rating, comment });
      if (!res.ok) return setError(res.error);
      toast.success("Merci pour votre avis !");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {controlledOpen === undefined ? (
        <DialogTrigger asChild>
          <Button variant={variant}>
            <Star aria-hidden="true" className="size-4" /> {triggerLabel ?? (initialRating ? "Modifier mon avis" : "Donner mon avis")}
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Votre avis sur ce cours</DialogTitle>
          <DialogDescription>{courseTitle}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Note</legend>
            <div role="radiogroup" aria-label="Note de 1 à 5" className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                  onClick={() => setRating(n)}
                  className="rounded-md p-1 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Star aria-hidden="true" className={cn("size-8 transition-colors", n <= rating ? "fill-warning text-warning" : "text-border-strong")} />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-c`} className="text-sm font-medium">
              Commentaire (facultatif)
            </label>
            <Textarea id={`${uid}-c`} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} placeholder="Ce que vous avez aimé, ce qui pourrait être amélioré…" />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
          <Button type="submit" loading={pending}>
            Envoyer mon avis
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
