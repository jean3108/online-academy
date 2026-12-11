"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { addCoTeacherAction, removeCoTeacherAction } from "@/lib/teaching/course-actions";

export function CoTeachers({
  courseId,
  author,
  teachers,
  canEdit,
}: {
  courseId: string;
  author: { name: string; email: string } | null;
  teachers: { id: string; name: string; email: string }[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await addCoTeacherAction(courseId, email);
      if (res.ok) {
        toast.success(`${res.name} peut maintenant modifier ce cours.`);
        setEmail("");
        router.refresh();
      } else setError(res.error);
    });
  };
  const remove = (userId: string) =>
    startTransition(async () => {
      const res = await removeCoTeacherAction(courseId, userId);
      if (res.ok) router.refresh();
      else toast.error(res.error);
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Équipe pédagogique</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm">
          {author ? (
            <li>
              <span className="font-medium">{author.name}</span> <span className="text-muted">· auteur</span>
            </li>
          ) : null}
          {teachers.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-2">
              <span className="min-w-0">
                <span className="font-medium">{t.name}</span> <span className="break-all text-muted">· {t.email}</span>
              </span>
              {canEdit ? (
                <Button size="icon" variant="ghost" aria-label={`Retirer ${t.name}`} onClick={() => remove(t.id)} disabled={pending}>
                  <X className="size-4" aria-hidden="true" />
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        {canEdit ? (
          <form onSubmit={add} className="space-y-2" noValidate>
            <Field label="Ajouter un co-enseignant" hint="Adresse e-mail d'un compte enseignant." error={error}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="collegue@exemple.fr" />
            </Field>
            <Button type="submit" size="sm" variant="outline" loading={pending} disabled={!email.trim()}>
              Ajouter
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
