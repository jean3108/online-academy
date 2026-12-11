"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { updateCourseInfoAction } from "@/lib/teaching/course-actions";
import { slugify } from "@/lib/ids";

interface Initial {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  level: "debutant" | "intermediaire" | "avance";
  durationHours: number | null;
  category: string;
  emoji: string;
  tags: string[];
  objectives: string[];
  prerequisites: string[];
}

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

export function CourseInfoForm({ courseId, initial, importedFromFiles }: { courseId: string; initial: Initial; importedFromFiles: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState(initial.title);
  const [slug, setSlug] = React.useState(initial.slug);
  const [subtitle, setSubtitle] = React.useState(initial.subtitle);
  const [description, setDescription] = React.useState(initial.description);
  const [level, setLevel] = React.useState(initial.level);
  const [duration, setDuration] = React.useState(initial.durationHours === null ? "" : String(initial.durationHours));
  const [category, setCategory] = React.useState(initial.category);
  const [emoji, setEmoji] = React.useState(initial.emoji);
  const [tags, setTags] = React.useState(initial.tags.join(", "));
  const [objectives, setObjectives] = React.useState(initial.objectives.join("\n"));
  const [prerequisites, setPrerequisites] = React.useState(initial.prerequisites.join("\n"));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const dur = duration.trim() === "" ? null : Number(duration.replace(",", "."));
    if (dur !== null && !Number.isFinite(dur)) {
      setError("La durée doit être un nombre d'heures.");
      return;
    }
    startTransition(async () => {
      const res = await updateCourseInfoAction(courseId, {
        title,
        slug,
        subtitle,
        description,
        level,
        durationHours: dur,
        category,
        emoji,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        objectives: lines(objectives),
        prerequisites: lines(prerequisites),
      });
      if (res.ok) {
        toast.success("Informations enregistrées.");
        router.refresh();
      } else setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {importedFromFiles ? (
        <Alert variant="info" title="Cours importé depuis des fichiers">
          Vos modifications faites ici sont conservées : la synchronisation du contenu ignore les cours modifiés dans l&apos;application (sauf option « force »).
        </Alert>
      ) : null}
      {error ? <Alert variant="danger">{error}</Alert> : null}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Présentation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="Titre" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
          </Field>
          <Field label="Identifiant d'URL" required hint={`Adresse publique : /cours/${slug || "…"}. Le modifier casse les anciens liens.`}>
            <div className="flex gap-2">
              <Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} maxLength={80} className="font-mono" />
              <Button type="button" variant="outline" onClick={() => setSlug(slugify(title))}>
                Depuis le titre
              </Button>
            </div>
          </Field>
          <Field label="Sous-titre" hint="Une phrase d'accroche (200 caractères maximum).">
            <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={200} />
          </Field>
          <MarkdownField label="Description (Markdown)" value={description} onChange={setDescription} rows={8} placeholder="Présentez le cours : public visé, contenu, méthode…" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Niveau">
              <Select value={level} onChange={(e) => setLevel(e.target.value as Initial["level"])}>
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </Select>
            </Field>
            <Field label="Durée (heures)">
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} inputMode="decimal" placeholder="12" />
            </Field>
            <Field label="Catégorie">
              <Input value={category} onChange={(e) => setCategory(e.target.value)} maxLength={60} />
            </Field>
            <Field label="Emoji">
              <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} />
            </Field>
          </div>
          <Field label="Mots-clés" hint="Séparés par des virgules.">
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="python, bases, algorithmique" />
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle as="h2">Objectifs et prérequis</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field label="Objectifs pédagogiques" hint="Un par ligne. Commencez par un verbe d'action.">
            {(p) => <textarea {...p} value={objectives} onChange={(e) => setObjectives(e.target.value)} rows={6} className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" />}
          </Field>
          <Field label="Prérequis" hint="Un par ligne.">
            {(p) => <textarea {...p} value={prerequisites} onChange={(e) => setPrerequisites(e.target.value)} rows={6} className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" />}
          </Field>
        </CardContent>
      </Card>
      <div className="sticky bottom-0 -mx-1 flex items-center gap-3 border-t border-border bg-bg/95 px-1 py-3 backdrop-blur">
        <Button type="submit" loading={pending}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}
