"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { deleteCourseAction, duplicateCourseAction, setCourseStatusAction } from "@/lib/teaching/course-actions";

export function DangerZone({ courseId, title, status }: { courseId: string; title: string; status: "draft" | "published" | "archived" }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");

  return (
    <Card className="border-danger/50">
      <CardHeader>
        <CardTitle as="h2" className="text-danger">
          Zone de danger
        </CardTitle>
        <CardDescription>Ces actions affectent les étudiants inscrits.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            <span className="font-medium">Dupliquer</span> : crée une copie en brouillon, sans inscrits.
          </p>
          <Button
            variant="outline"
            loading={pending}
            onClick={() =>
              startTransition(async () => {
                const res = await duplicateCourseAction(courseId);
                if (res.ok) {
                  toast.success("Cours dupliqué.");
                  router.push(`/enseignant/cours/${res.id}`);
                } else toast.error(res.error);
              })
            }
          >
            Dupliquer le cours
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            <span className="font-medium">{status === "archived" ? "Désarchiver" : "Archiver"}</span> : {status === "archived" ? "repasse le cours en brouillon." : "retire le cours du catalogue sans rien supprimer."}
          </p>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const res = await setCourseStatusAction(courseId, status === "archived" ? "draft" : "archived");
                if (res.ok) {
                  toast.success(status === "archived" ? "Cours désarchivé." : "Cours archivé.");
                  router.refresh();
                } else toast.error(res.error);
              })
            }
          >
            {status === "archived" ? "Désarchiver" : "Archiver le cours"}
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm">
            <span className="font-medium">Supprimer définitivement</span> : modules, leçons, quiz, inscriptions et progressions.
          </p>
          <Button variant="danger" onClick={() => setOpen(true)}>
            Supprimer le cours…
          </Button>
        </div>
      </CardContent>
      <ConfirmDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setTyped("");
        }}
        tone="danger"
        title="Supprimer ce cours ?"
        confirmLabel="Supprimer définitivement"
        description={
          <span className="block space-y-3">
            <span className="block">Cette action est irréversible.</span>
            <span className="block space-y-1.5">
              <Label htmlFor="confirm-delete-title">Saisissez le titre du cours pour confirmer</Label>
              <Input id="confirm-delete-title" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={title} autoComplete="off" />
            </span>
          </span>
        }
        onConfirm={async () => {
          const res = await deleteCourseAction(courseId, typed);
          if (res.ok) {
            toast.success("Cours supprimé.");
            router.push("/enseignant/cours");
          } else toast.error(res.error);
        }}
      />
    </Card>
  );
}
