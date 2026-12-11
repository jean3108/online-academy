"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { MarkdownField } from "@/components/editor/markdown-field";
import { slugify } from "@/lib/ids";
import { deleteProgramAction, saveProgramCoursesAction, setProgramStatusAction, updateProgramAction } from "@/lib/teaching/program-actions";
import { cn } from "@/lib/utils";
import { StatusBadge } from "../../_components/status-badge";

interface ProgramData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: string;
  officialTitle: string;
  durationHours: number | null;
  emoji: string;
  schoolId: string;
  outcomes: string[];
  tags: string[];
  status: "draft" | "published" | "archived";
  source: "file" | "app";
}
interface Item {
  courseId: string;
  title: string;
  emoji: string | null;
  courseStatus: string;
  groupLabel: string;
  labelOverride: string;
  isRequired: boolean;
  note: string;
}
interface CourseOption {
  id: string;
  title: string;
  emoji: string | null;
  status: string;
}

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

export function ProgramBuilder({ program, items: initialItems, schools, availableCourses }: { program: ProgramData; items: Item[]; schools: { id: string; name: string }[]; availableCourses: CourseOption[] }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden="true" className="text-3xl">
          {program.emoji || "🎓"}
        </span>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{program.title}</h1>
        <StatusBadge status={program.status} />
        {program.status === "published" ? (
          <a href={`/parcours/${program.slug}`} className="inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4">
            Voir dans le catalogue <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-8">
          <ProgramInfo program={program} schools={schools} />
          <Composition programId={program.id} initial={initialItems} availableCourses={availableCourses} />
        </div>
        <aside className="space-y-6">
          <ProgramPublish program={program} count={initialItems.length} />
        </aside>
      </div>
    </div>
  );
}

function ProgramInfo({ program, schools }: { program: ProgramData; schools: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState(program.title);
  const [slug, setSlug] = React.useState(program.slug);
  const [subtitle, setSubtitle] = React.useState(program.subtitle);
  const [description, setDescription] = React.useState(program.description);
  const [officialTitle, setOfficialTitle] = React.useState(program.officialTitle);
  const [level, setLevel] = React.useState(program.level);
  const [duration, setDuration] = React.useState(program.durationHours === null ? "" : String(program.durationHours));
  const [emoji, setEmoji] = React.useState(program.emoji);
  const [schoolId, setSchoolId] = React.useState(program.schoolId);
  const [outcomes, setOutcomes] = React.useState(program.outcomes.join("\n"));
  const [tags, setTags] = React.useState(program.tags.join(", "));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const dur = duration.trim() === "" ? null : Number(duration);
    if (dur !== null && !Number.isFinite(dur)) return setError("La durée doit être un nombre d'heures.");
    startTransition(async () => {
      const res = await updateProgramAction(program.id, {
        title,
        slug,
        subtitle,
        description,
        level: (level || null) as "debutant" | "intermediaire" | "avance" | null,
        officialTitle,
        durationHours: dur,
        emoji,
        schoolId: schoolId || null,
        outcomes: lines(outcomes),
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      if (res.ok) {
        toast.success("Parcours enregistré.");
        router.refresh();
      } else setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h2">Informations du parcours</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {error ? <Alert variant="danger">{error}</Alert> : null}
          <Field label="Titre" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
          </Field>
          <Field label="Identifiant d'URL" required hint={`Adresse publique : /parcours/${slug || "…"}`}>
            <div className="flex gap-2">
              <Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} className="font-mono" maxLength={80} />
              <Button type="button" variant="outline" onClick={() => setSlug(slugify(title))}>
                Depuis le titre
              </Button>
            </div>
          </Field>
          <Field label="Intitulé officiel" hint="Intitulé exact de la maquette de l'établissement (diplôme, titre RNCP…).">
            <Input value={officialTitle} onChange={(e) => setOfficialTitle(e.target.value)} maxLength={200} />
          </Field>
          <Field label="Sous-titre">
            <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={200} />
          </Field>
          <MarkdownField label="Description (Markdown)" value={description} onChange={setDescription} rows={7} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="École">
              <Select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
                <option value="">Aucune</option>
                {schools.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Niveau">
              <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="">Non précisé</option>
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé</option>
              </Select>
            </Field>
            <Field label="Durée (heures)">
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} inputMode="numeric" />
            </Field>
            <Field label="Emoji">
              <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={8} />
            </Field>
          </div>
          <Field label="Compétences visées" hint="Une par ligne.">
            {(p) => <textarea {...p} value={outcomes} onChange={(e) => setOutcomes(e.target.value)} rows={4} className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring" />}
          </Field>
          <Field label="Mots-clés" hint="Séparés par des virgules.">
            <Input value={tags} onChange={(e) => setTags(e.target.value)} />
          </Field>
          <Button type="submit" loading={pending}>
            Enregistrer les informations
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}

function Composition({ programId, initial, availableCourses }: { programId: string; initial: Item[]; availableCourses: CourseOption[] }) {
  const router = useRouter();
  const [items, setItems] = React.useState(initial);
  const [dirty, setDirty] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const [choice, setChoice] = React.useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const used = new Set(items.map((i) => i.courseId));
  const options = availableCourses.filter((c) => !used.has(c.id));

  const change = (next: Item[]) => {
    setItems(next);
    setDirty(true);
  };
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.courseId === e.active.id);
    const to = items.findIndex((i) => i.courseId === e.over!.id);
    if (from >= 0 && to >= 0) change(arrayMove(items, from, to));
  };
  const add = () => {
    const c = availableCourses.find((x) => x.id === choice);
    if (!c) return;
    const last = items[items.length - 1];
    change([...items, { courseId: c.id, title: c.title, emoji: c.emoji, courseStatus: c.status, groupLabel: last?.groupLabel ?? "", labelOverride: "", isRequired: true, note: "" }]);
    setChoice("");
  };
  const save = () =>
    startTransition(async () => {
      const res = await saveProgramCoursesAction(
        programId,
        items.map((i) => ({ courseId: i.courseId, groupLabel: i.groupLabel, labelOverride: i.labelOverride, isRequired: i.isRequired, note: i.note })),
      );
      if (res.ok) {
        toast.success("Composition enregistrée.");
        setDirty(false);
        router.refresh();
      } else toast.error(res.error);
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Cours du parcours</CardTitle>
        <CardDescription>Glissez les poignées (ou utilisez les flèches) pour ordonner. Le groupe (ex. « Semestre 1 ») et l&apos;intitulé de maquette sont facultatifs.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="rounded-md border border-dashed border-border-strong px-4 py-8 text-center text-sm text-muted">Aucun cours : ajoutez-en depuis la liste ci-dessous.</p>
        ) : (
          <DndContext id="program-courses-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={items.map((i) => i.courseId)} strategy={verticalListSortingStrategy}>
              <ol className="space-y-2">
                {items.map((it, idx) => (
                  <ProgramItem
                    key={it.courseId}
                    item={it}
                    index={idx}
                    count={items.length}
                    onChange={(next) => change(items.map((x) => (x.courseId === it.courseId ? next : x)))}
                    onMove={(d) => change(arrayMove(items, idx, idx + d))}
                    onRemove={() => change(items.filter((x) => x.courseId !== it.courseId))}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Ajouter un cours">
              <Select value={choice} onChange={(e) => setChoice(e.target.value)}>
                <option value="">— Choisir un cours —</option>
                {options.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji ?? ""} {c.title}
                    {c.status !== "published" ? ` (${c.status === "draft" ? "brouillon" : "archivé"})` : ""}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Button type="button" variant="outline" onClick={add} disabled={!choice}>
            Ajouter
          </Button>
        </div>
        <div className="flex items-center gap-3 border-t border-border pt-4">
          <Button onClick={save} loading={pending} disabled={!dirty}>
            Enregistrer la composition
          </Button>
          {dirty ? <span className="text-sm text-warning">Modifications non enregistrées</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}

function ProgramItem({ item, index, count, onChange, onMove, onRemove }: { item: Item; index: number; count: number; onChange: (i: Item) => void; onMove: (d: -1 | 1) => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.courseId });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn("rounded-md border border-border bg-bg p-3", isDragging && "z-10 opacity-70 shadow-lg")}>
      <div className="flex items-center gap-2">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Déplacer le cours « ${item.title} »`}
          className="inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-subtle focus-visible:outline-2 focus-visible:outline-ring"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <span className="text-xs font-semibold text-muted">{index + 1}.</span>
        <span aria-hidden="true">{item.emoji ?? "📘"}</span>
        <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
        {item.courseStatus !== "published" ? <Badge variant="warning">{item.courseStatus === "draft" ? "Brouillon" : "Archivé"}</Badge> : null}
        <Button size="icon" variant="ghost" className="size-8" aria-label={`Monter « ${item.title} »`} disabled={index === 0} onClick={() => onMove(-1)}>
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" className="size-8" aria-label={`Descendre « ${item.title} »`} disabled={index === count - 1} onClick={() => onMove(1)}>
          <ArrowDown className="size-4" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" className="size-8 text-danger" aria-label={`Retirer « ${item.title} » du parcours`} onClick={onRemove}>
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Groupe" hint="Ex. Semestre 1, Bloc 2…">
          <Input value={item.groupLabel} onChange={(e) => onChange({ ...item, groupLabel: e.target.value })} maxLength={80} />
        </Field>
        <Field label="Intitulé dans la maquette" hint="Si différent du titre du cours.">
          <Input value={item.labelOverride} onChange={(e) => onChange({ ...item, labelOverride: e.target.value })} maxLength={200} />
        </Field>
      </div>
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={item.isRequired} onChange={(e) => onChange({ ...item, isRequired: e.target.checked })} className="size-4 accent-[var(--primary)]" />
        Cours obligatoire
      </label>
    </li>
  );
}

function ProgramPublish({ program, count }: { program: ProgramData; count: number }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [open, setOpen] = React.useState(false);
  const change = (status: "draft" | "published" | "archived", message: string) =>
    startTransition(async () => {
      const res = await setProgramStatusAction(program.id, status);
      if (res.ok) {
        toast.success(message);
        router.refresh();
      } else toast.error(res.error);
    });
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Publication</CardTitle>
        <CardDescription>
          {count} cours · {program.description.trim() ? "description renseignée" : "description manquante"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {program.status !== "published" ? (
          <Button onClick={() => change("published", "Parcours publié.")} loading={pending}>
            Publier
          </Button>
        ) : (
          <Button variant="outline" onClick={() => change("draft", "Parcours dépublié.")} loading={pending}>
            Dépublier
          </Button>
        )}
        {program.status !== "archived" ? (
          <Button variant="ghost" onClick={() => change("archived", "Parcours archivé.")} disabled={pending}>
            Archiver
          </Button>
        ) : null}
        <Button variant="ghost" className="text-danger" onClick={() => setOpen(true)}>
          Supprimer…
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          tone="danger"
          title="Supprimer ce parcours ?"
          description="Les cours eux-mêmes ne sont pas supprimés, seulement leur regroupement et les inscriptions au parcours."
          confirmLabel="Supprimer"
          onConfirm={async () => {
            const res = await deleteProgramAction(program.id);
            if (res.ok) {
              toast.success("Parcours supprimé.");
              router.push("/enseignant/parcours");
            } else toast.error(res.error);
          }}
        />
      </CardContent>
    </Card>
  );
}
