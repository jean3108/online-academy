"use client";
import * as React from "react";
import Link from "next/link";
import { Award, PartyPopper } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ReviewDialog } from "./review-dialog";

/**
 * Bannière « cours terminé » + écran de félicitations (ouvert automatiquement à la transition
 * « en cours → terminé », que la complétion vienne du bouton ou de la réussite d'un quiz).
 */
export function CourseCompletion({ completed, certificateId, courseId, courseTitle, review }: { completed: boolean; certificateId: string | null; courseId: string; courseTitle: string; review: { rating: number; comment: string | null } | null }) {
  const [open, setOpen] = React.useState(false);
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const previous = React.useRef(completed);
  React.useEffect(() => {
    if (completed && !previous.current) setOpen(true);
    previous.current = completed;
  }, [completed]);

  if (!completed) return null;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-success bg-success-soft p-4" role="status">
        <p className="flex items-center gap-2 font-medium">
          <PartyPopper aria-hidden="true" className="size-5 text-success" /> Cours terminé, félicitations !
        </p>
        <div className="flex flex-wrap gap-2">
          {certificateId ? (
            <Link href={`/certificats/${certificateId}`} className={buttonVariants({ size: "sm" })}>
              <Award aria-hidden="true" className="size-4" /> Voir mon certificat
            </Link>
          ) : null}
          <ReviewDialog courseId={courseId} courseTitle={courseTitle} initialRating={review?.rating} initialComment={review?.comment} />
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bravo, cours terminé !</DialogTitle>
            <DialogDescription>Vous avez terminé « {courseTitle} ». Votre certificat est prêt, avec un code de vérification public.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {certificateId ? (
              <Link href={`/certificats/${certificateId}`} className={buttonVariants()}>
                <Award aria-hidden="true" className="size-4" /> Voir mon certificat
              </Link>
            ) : null}
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                setReviewOpen(true);
              }}
            >
              Donner mon avis
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Continuer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ReviewDialog courseId={courseId} courseTitle={courseTitle} initialRating={review?.rating} initialComment={review?.comment} open={reviewOpen} onOpenChange={setReviewOpen} />
    </>
  );
}
