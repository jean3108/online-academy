"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Copy, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { deleteCourseAction, duplicateCourseAction, setCourseStatusAction } from "@/lib/teaching/course-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CourseRowActions({ courseId, title, status }: { courseId: string; title: string; status: "draft" | "published" | "archived" }) {
  const router = useRouter();
  const [busy, startTransition] = React.useTransition();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [typed, setTyped] = React.useState("");

  const duplicate = () =>
    startTransition(async () => {
      const res = await duplicateCourseAction(courseId);
      if (res.ok) {
        toast.success("Cours dupliqué : la copie est en brouillon.");
        router.push(`/enseignant/cours/${res.id}`);
      } else toast.error(res.error);
    });

  const toggleArchive = () =>
    startTransition(async () => {
      const res = await setCourseStatusAction(courseId, status === "archived" ? "draft" : "archived");
      if (res.ok) {
        toast.success(status === "archived" ? "Cours désarchivé (brouillon)." : "Cours archivé.");
        router.refresh();
      } else toast.error(res.error);
    });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions pour ${title}`} disabled={busy}>
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={duplicate}>
            <Copy className="size-4" aria-hidden="true" /> Dupliquer
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={toggleArchive}>
            {status === "archived" ? <ArchiveRestore className="size-4" aria-hidden="true" /> : <Archive className="size-4" aria-hidden="true" />}
            {status === "archived" ? "Désarchiver" : "Archiver"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem danger onSelect={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" aria-hidden="true" /> Supprimer…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={(o) => {
          setConfirmDelete(o);
          if (!o) setTyped("");
        }}
        tone="danger"
        title="Supprimer ce cours ?"
        confirmLabel="Supprimer définitivement"
        description={
          <span className="block space-y-3">
            <span className="block">Les modules, leçons, quiz, inscriptions et progressions seront supprimés. Cette action est irréversible.</span>
            <span className="block space-y-1.5">
              <Label htmlFor={`confirm-${courseId}`}>Saisissez le titre du cours pour confirmer</Label>
              <Input id={`confirm-${courseId}`} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={title} autoComplete="off" />
            </span>
          </span>
        }
        onConfirm={async () => {
          const res = await deleteCourseAction(courseId, typed);
          if (!res.ok) {
            toast.error(res.error);
            return;
          }
          toast.success("Cours supprimé.");
          router.refresh();
        }}
      />
    </>
  );
}
