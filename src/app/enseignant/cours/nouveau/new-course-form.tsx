"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createCourseAction } from "@/lib/teaching/course-actions";

export function NewCourseForm() {
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await createCourseAction({
        title: String(fd.get("title") ?? ""),
        level: String(fd.get("level") ?? "debutant"),
        emoji: String(fd.get("emoji") ?? ""),
        category: String(fd.get("category") ?? ""),
      });
      // En cas de succès, l'action redirige : on n'arrive ici qu'en cas d'erreur.
      if (res && !res.ok) setError(res.error);
    });
  }

  return (
    <Card className="max-w-2xl">
      <CardContent className="pt-6">
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Field label="Titre du cours" required hint="Exemple : Introduction à Python">
            <Input name="title" maxLength={120} autoFocus required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Niveau">
              <Select name="level" defaultValue="debutant">
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </Select>
            </Field>
            <Field label="Catégorie" hint="Facultatif (Programmation, Réseaux…)">
              <Input name="category" maxLength={60} />
            </Field>
          </div>
          <Field label="Emoji" hint="Facultatif : illustre votre cours dans le catalogue.">
            <Input name="emoji" maxLength={8} className="w-24" placeholder="🐍" />
          </Field>
          <Button type="submit" loading={pending}>
            Créer le cours
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
