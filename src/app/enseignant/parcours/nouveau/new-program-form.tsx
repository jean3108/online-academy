"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createProgramAction } from "@/lib/teaching/program-actions";

export function NewProgramForm() {
  const [title, setTitle] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  return (
    <Card className="max-w-2xl">
      <CardContent className="pt-6">
        <form
          noValidate
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            startTransition(async () => {
              const res = await createProgramAction({ title });
              if (res && !res.ok) setError(res.error);
            });
          }}
        >
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Field label="Titre du parcours" required hint="Exemple : Développeur web et web mobile">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} autoFocus />
          </Field>
          <Button type="submit" loading={pending}>
            Créer le parcours
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
