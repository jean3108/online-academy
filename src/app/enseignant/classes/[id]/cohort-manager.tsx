"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, RefreshCw, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import {
  announceToCohortAction,
  archiveCohortAction,
  assignCohortCourseAction,
  deleteCohortAction,
  regenerateJoinCodeAction,
  removeCohortMemberAction,
  unassignCohortCourseAction,
} from "@/lib/teaching/cohort-actions";
import { formatDate } from "@/lib/utils";
import { CohortForm, type CohortInitial } from "../cohort-form";

interface Props {
  cohort: CohortInitial & { joinCode: string; archived: boolean };
  schools: { id: string; name: string }[];
  programs: { id: string; title: string }[];
  assigned: { courseId: string; title: string; emoji: string | null; dueAt: string }[];
  members: { userId: string; name: string; email: string; joinedAt: string; progress: number | null }[];
  courseOptions: { id: string; title: string }[];
}

export function CohortManager({ cohort, schools, programs, assigned, members, courseOptions }: Props) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [code, setCode] = React.useState(cohort.joinCode);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- resynchronisation avec les données serveur après router.refresh()
  React.useEffect(() => setCode(cohort.joinCode), [cohort.joinCode]);
  const [origin, setOrigin] = React.useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- valeur dépendante du navigateur (origine) connue uniquement après hydratation
  React.useEffect(() => setOrigin(window.location.origin), []);
  const [copied, setCopied] = React.useState(false);
  const link = `${origin}/rejoindre/${code}`;

  const [courseChoice, setCourseChoice] = React.useState("");
  const [due, setDue] = React.useState("");
  const [memberToRemove, setMemberToRemove] = React.useState<{ userId: string; name: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [confirmRegen, setConfirmRegen] = React.useState(false);

  const [annTitle, setAnnTitle] = React.useState("");
  const [annBody, setAnnBody] = React.useState("");
  const [annError, setAnnError] = React.useState<string | null>(null);

  const available = courseOptions.filter((c) => !assigned.some((a) => a.courseId === c.id));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copie impossible : sélectionnez le lien manuellement.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{cohort.name}</h1>
        {cohort.archived ? <Badge>Archivée</Badge> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Invitation</CardTitle>
          <CardDescription>Partagez ce lien ou ce code : les étudiants rejoignent la classe et sont inscrits aux cours assignés.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input readOnly value={link} aria-label="Lien d'invitation" onFocus={(e) => e.currentTarget.select()} className="font-mono" />
            <Button variant="outline" onClick={copy}>
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copié" : "Copier"}
            </Button>
            <Button variant="ghost" onClick={() => setConfirmRegen(true)}>
              <RefreshCw className="size-4" aria-hidden="true" /> Nouveau code
            </Button>
          </div>
          <p className="text-sm text-muted">
            Code : <code className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-fg">{code}</code>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Cours assignés</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {assigned.length === 0 ? (
            <p className="text-sm text-muted">Aucun cours assigné pour l&apos;instant.</p>
          ) : (
            <ul className="divide-y divide-border">
              {assigned.map((a) => (
                <li key={a.courseId} className="flex flex-wrap items-center gap-3 py-2">
                  <span aria-hidden="true">{a.emoji ?? "📘"}</span>
                  <span className="min-w-0 flex-1 font-medium">{a.title}</span>
                  <label className="flex items-center gap-2 text-sm">
                    <span className="text-muted">Échéance</span>
                    <input
                      type="datetime-local"
                      defaultValue={a.dueAt}
                      aria-label={`Échéance pour ${a.title}`}
                      onBlur={(e) => {
                        if (e.target.value === a.dueAt) return;
                        startTransition(async () => {
                          const res = await assignCohortCourseAction(cohort.id, a.courseId, e.target.value || null);
                          if (res.ok) {
                            toast.success("Échéance mise à jour.");
                            router.refresh();
                          } else toast.error(res.error);
                        });
                      }}
                      className="h-9 rounded-md border border-border bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                    />
                  </label>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 text-danger"
                    aria-label={`Retirer « ${a.title} » de la classe`}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await unassignCohortCourseAction(cohort.id, a.courseId);
                        if (res.ok) router.refresh();
                        else toast.error(res.error);
                      })
                    }
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field label="Assigner un cours">
                <Select value={courseChoice} onChange={(e) => setCourseChoice(e.target.value)}>
                  <option value="">— Choisir un cours —</option>
                  {available.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Échéance (facultative)">
              <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
            </Field>
            <Button
              variant="outline"
              disabled={!courseChoice || pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await assignCohortCourseAction(cohort.id, courseChoice, due || null);
                  if (res.ok) {
                    toast.success("Cours assigné : les membres y sont inscrits.");
                    setCourseChoice("");
                    setDue("");
                    router.refresh();
                  } else toast.error(res.error);
                })
              }
            >
              Assigner
            </Button>
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="members-h">
        <h2 id="members-h" className="mb-3 font-display text-lg font-semibold">
          Membres ({members.length})
        </h2>
        {members.length === 0 ? (
          <p className="text-sm text-muted">Personne n&apos;a encore rejoint la classe. Partagez le lien d&apos;invitation ci-dessus.</p>
        ) : (
          <Table caption="Membres de la classe et progression">
            <TableHeader>
              <TableRow>
                <TableHead>Étudiant</TableHead>
                <TableHead>Progression moyenne</TableHead>
                <TableHead>Arrivé le</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.userId}>
                  <TableCell>
                    <span className="font-medium">{m.name}</span>
                    <span className="block text-xs text-muted">{m.email}</span>
                  </TableCell>
                  <TableCell className="min-w-40">
                    {m.progress === null ? (
                      <span className="text-muted">Aucun cours assigné</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Progress value={m.progress} size="sm" label={`Progression de ${m.name}`} />
                        <span className="w-10 text-right text-xs tabular-nums">{m.progress} %</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(m.joinedAt)}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setMemberToRemove({ userId: m.userId, name: m.name })}>
                      Retirer
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Annonce à la classe</CardTitle>
          <CardDescription>Chaque membre reçoit une notification.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setAnnError(null);
              startTransition(async () => {
                const res = await announceToCohortAction(cohort.id, { title: annTitle, body: annBody });
                if (res.ok) {
                  toast.success(`Annonce envoyée à ${res.notified} membre${res.notified > 1 ? "s" : ""}.`);
                  setAnnTitle("");
                  setAnnBody("");
                } else setAnnError(res.error);
              });
            }}
          >
            {annError ? <Alert variant="danger">{annError}</Alert> : null}
            <Field label="Titre" required>
              <Input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} maxLength={150} />
            </Field>
            <MarkdownField label="Message" value={annBody} onChange={setAnnBody} rows={4} noPreview />
            <Button type="submit" loading={pending}>
              Envoyer
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Réglages de la classe</h2>
        <CohortForm schools={schools} programs={programs} initial={cohort} />
      </div>

      <Card className="border-danger/50">
        <CardHeader>
          <CardTitle as="h2" className="text-danger">
            Zone de danger
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const res = await archiveCohortAction(cohort.id, !cohort.archived);
                if (res.ok) {
                  toast.success(cohort.archived ? "Classe réactivée." : "Classe archivée.");
                  router.refresh();
                } else toast.error(res.error);
              })
            }
          >
            {cohort.archived ? "Réactiver la classe" : "Archiver la classe"}
          </Button>
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            Supprimer la classe…
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={memberToRemove !== null}
        onOpenChange={(o) => !o && setMemberToRemove(null)}
        tone="danger"
        title="Retirer ce membre ?"
        description={memberToRemove ? `${memberToRemove.name} quittera la classe. Ses inscriptions aux cours sont conservées.` : undefined}
        confirmLabel="Retirer"
        onConfirm={async () => {
          if (!memberToRemove) return;
          const res = await removeCohortMemberAction(cohort.id, memberToRemove.userId);
          if (res.ok) {
            toast.success("Membre retiré.");
            router.refresh();
          } else toast.error(res.error);
        }}
      />
      <ConfirmDialog
        open={confirmRegen}
        onOpenChange={setConfirmRegen}
        title="Générer un nouveau code ?"
        description="L'ancien lien d'invitation cessera de fonctionner. Les membres actuels ne sont pas affectés."
        confirmLabel="Générer"
        onConfirm={async () => {
          const res = await regenerateJoinCodeAction(cohort.id);
          if (res.ok) {
            setCode(res.joinCode);
            toast.success("Nouveau code généré.");
          } else toast.error(res.error);
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        tone="danger"
        title="Supprimer cette classe ?"
        description="La classe, ses membres et ses cours assignés seront supprimés. Les cours et les inscriptions individuelles sont conservés."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          const res = await deleteCohortAction(cohort.id);
          if (res.ok) {
            toast.success("Classe supprimée.");
            router.push("/enseignant/classes");
          } else toast.error(res.error);
        }}
      />
    </div>
  );
}
