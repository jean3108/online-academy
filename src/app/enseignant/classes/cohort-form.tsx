"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { createCohortAction, updateCohortAction } from "@/lib/teaching/cohort-actions";

export interface CohortInitial {
  id: string;
  name: string;
  description: string;
  schoolId: string;
  programId: string;
  startsAt: string;
  endsAt: string;
}

export function CohortForm({ schools, programs, initial }: { schools: { id: string; name: string }[]; programs: { id: string; title: string }[]; initial?: CohortInitial }) {
  const router = useRouter();
  const [name, setName] = React.useState(initial?.name ?? "");
  const [description, setDescription] = React.useState(initial?.description ?? "");
  const [schoolId, setSchoolId] = React.useState(initial?.schoolId ?? "");
  const [programId, setProgramId] = React.useState(initial?.programId ?? "");
  const [startsAt, setStartsAt] = React.useState(initial?.startsAt ?? "");
  const [endsAt, setEndsAt] = React.useState(initial?.endsAt ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const input = { name, description, schoolId: schoolId || null, programId: programId || null, startsAt: startsAt || null, endsAt: endsAt || null };
    startTransition(async () => {
      if (initial) {
        const res = await updateCohortAction(initial.id, input);
        if (res.ok) {
          toast.success("Classe enregistrée.");
          router.refresh();
        } else setError(res.error);
      } else {
        const res = await createCohortAction(input);
        if (res && !res.ok) setError(res.error);
      }
    });
  };

  return (
    <Card className="max-w-3xl">
      <CardContent className="pt-6">
        <form onSubmit={submit} noValidate className="space-y-5">
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Field label="Nom de la classe" required hint="Exemple : L3 MIAGE — promotion 2026">
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          </Field>
          <Field label="Description">
            {(p) => <textarea {...p} value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={2000} className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="École">
              <Select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
                <option value="">Aucune</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Parcours">
              <Select value={programId} onChange={(e) => setProgramId(e.target.value)}>
                <option value="">Aucun</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Début">
              <Input type="date" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
            </Field>
            <Field label="Fin">
              <Input type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" loading={pending}>
            {initial ? "Enregistrer" : "Créer la classe"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
