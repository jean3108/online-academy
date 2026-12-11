"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  type UniqueIdentifier,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Copy, Eye, FileText, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  addLessonAction,
  addModuleAction,
  deleteLessonAction,
  deleteModuleAction,
  duplicateLessonAction,
  renameModuleAction,
  saveCurriculumLayoutAction,
  setLessonFlagsAction,
} from "@/lib/teaching/curriculum-actions";
import { LESSON_KIND_LABELS } from "@/lib/teaching/schemas";
import { cn, pluralize } from "@/lib/utils";

export interface LessonItem {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  kind: "lesson" | "quiz" | "exercise" | "project";
  durationMinutes: number | null;
  isPreview: boolean;
  status: "draft" | "published";
  blockCount: number;
}
export interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

const M = "m:";
const L = "l:";
const C = "c:";

export function CurriculumEditor({ courseId, initial }: { courseId: string; initial: ModuleItem[] }) {
  const router = useRouter();
  const [modules, setModules] = React.useState<ModuleItem[]>(initial);
  const modulesRef = React.useRef(modules);
  // eslint-disable-next-line react-hooks/refs -- miroir de l'état lu par les gestionnaires de glisser-déposer
  modulesRef.current = modules;
  const [announce, setAnnounce] = React.useState("");
  const [newModule, setNewModule] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const [toDelete, setToDelete] = React.useState<{ type: "module" | "lesson"; id: string; title: string } | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- resynchronisation avec les données serveur après router.refresh()
  React.useEffect(() => setModules(initial), [initial]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const persist = React.useCallback(
    async (next: ModuleItem[]) => {
      const res = await saveCurriculumLayoutAction(
        courseId,
        next.map((m) => ({ id: m.id, lessonIds: m.lessons.map((l) => l.id) })),
      );
      if (!res.ok) {
        toast.error(res.error);
        router.refresh();
      }
    },
    [courseId, router],
  );

  const findContainer = (id: UniqueIdentifier | undefined, mods = modulesRef.current): string | null => {
    if (!id) return null;
    const sid = String(id);
    if (sid.startsWith(C)) return sid.slice(C.length);
    if (sid.startsWith(M)) return sid.slice(M.length);
    if (sid.startsWith(L)) return mods.find((m) => m.lessons.some((l) => L + l.id === sid))?.id ?? null;
    return null;
  };

  const onDragStart = () => {
    setAnnounce("Élément saisi.");
  };

  const onDragOver = (e: DragOverEvent) => {
    const { active, over } = e;
    if (!over || !String(active.id).startsWith(L)) return;
    const from = findContainer(active.id);
    const to = findContainer(over.id);
    if (!from || !to || from === to) return;
    setModules((prev) => {
      const src = prev.find((m) => m.id === from)!;
      const dst = prev.find((m) => m.id === to)!;
      const item = src.lessons.find((l) => L + l.id === active.id);
      if (!item) return prev;
      const overIsLesson = String(over.id).startsWith(L);
      const overIndex = overIsLesson ? dst.lessons.findIndex((l) => L + l.id === over.id) : dst.lessons.length;
      const rect = active.rect.current.translated;
      const below = overIsLesson && rect && rect.top > over.rect.top + over.rect.height / 2 ? 1 : 0;
      const insertAt = overIsLesson ? overIndex + below : dst.lessons.length;
      return prev.map((m) => {
        if (m.id === from) return { ...m, lessons: m.lessons.filter((l) => l.id !== item.id) };
        if (m.id === to) {
          const lessons = [...m.lessons];
          lessons.splice(Math.max(0, Math.min(insertAt, lessons.length)), 0, { ...item, moduleId: to });
          return { ...m, lessons };
        }
        return m;
      });
    });
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over) {
      setAnnounce("Déplacement annulé.");
      router.refresh();
      return;
    }
    const a = String(active.id);
    let next = modulesRef.current;
    if (a.startsWith(M)) {
      const oldIndex = next.findIndex((m) => M + m.id === a);
      const overContainer = findContainer(over.id);
      const newIndex = next.findIndex((m) => m.id === overContainer);
      if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) next = arrayMove(next, oldIndex, newIndex);
    } else {
      const container = findContainer(active.id);
      const overContainer = findContainer(over.id);
      if (container && container === overContainer && String(over.id).startsWith(L)) {
        next = next.map((m) => {
          if (m.id !== container) return m;
          const oldIndex = m.lessons.findIndex((l) => L + l.id === a);
          const newIndex = m.lessons.findIndex((l) => L + l.id === over.id);
          return oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex ? { ...m, lessons: arrayMove(m.lessons, oldIndex, newIndex) } : m;
        });
      }
    }
    setModules(next);
    setAnnounce("Élément déplacé.");
    void persist(next);
  };

  /* ----- Déplacements au clavier (boutons) ----- */
  const moveModule = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= modules.length) return;
    const next = arrayMove(modules, index, target);
    setModules(next);
    setAnnounce(`Module déplacé en position ${target + 1}.`);
    void persist(next);
  };
  const moveLesson = (moduleIndex: number, lessonIndex: number, delta: -1 | 1) => {
    const next = modules.map((m) => ({ ...m, lessons: [...m.lessons] }));
    const src = next[moduleIndex];
    const target = lessonIndex + delta;
    if (target >= 0 && target < src.lessons.length) {
      src.lessons = arrayMove(src.lessons, lessonIndex, target);
    } else {
      // Au bord d'un module : la leçon passe dans le module voisin.
      const dst = next[moduleIndex + delta];
      if (!dst) return;
      const [item] = src.lessons.splice(lessonIndex, 1);
      if (delta === -1) dst.lessons.push({ ...item, moduleId: dst.id });
      else dst.lessons.unshift({ ...item, moduleId: dst.id });
    }
    setModules(next);
    setAnnounce("Leçon déplacée.");
    void persist(next);
  };

  /* ----- Mutations ----- */
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    startTransition(async () => {
      const res = await fn();
      if (res.ok) {
        if (success) toast.success(success);
        router.refresh();
      } else toast.error(res.error ?? "Erreur");
    });

  const addModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModule.trim()) return;
    run(() => addModuleAction(courseId, newModule), "Module ajouté.");
    setNewModule("");
  };

  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-sm text-muted">
        Organisez votre cours en modules et leçons. Glissez les poignées <GripVertical className="inline size-4" aria-hidden="true" /> pour réordonner (ou utilisez les flèches), y compris pour déplacer une leçon dans un autre module.
      </p>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>

      {modules.length === 0 ? (
        <EmptyState title="Aucun module" description="Ajoutez un premier module pour commencer à structurer votre cours." />
      ) : (
        <DndContext id="curriculum-dnd" sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => router.refresh()}>
          <SortableContext items={modules.map((m) => M + m.id)} strategy={verticalListSortingStrategy}>
            <ol className="space-y-5">
              {modules.map((m, mi) => (
                <ModuleCard
                  key={m.id}
                  module={m}
                  index={mi}
                  count={modules.length}
                  courseId={courseId}
                  busy={pending}
                  onMove={(d) => moveModule(mi, d)}
                  onRename={(title) => run(() => renameModuleAction(courseId, m.id, title), "Module renommé.")}
                  onDelete={() => setToDelete({ type: "module", id: m.id, title: m.title })}
                  onAddLesson={(title, kind) => run(() => addLessonAction(courseId, m.id, { title, kind }), "Leçon ajoutée.")}
                  onMoveLesson={(li, d) => moveLesson(mi, li, d)}
                  onDeleteLesson={(l) => setToDelete({ type: "lesson", id: l.id, title: l.title })}
                  onDuplicateLesson={(l) => run(() => duplicateLessonAction(courseId, l.id), "Leçon dupliquée (brouillon).")}
                  onFlags={(l, flags) => run(() => setLessonFlagsAction(courseId, l.id, flags))}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}

      <form onSubmit={addModule} className="flex max-w-xl flex-col gap-2 sm:flex-row">
        <label htmlFor="new-module" className="sr-only">
          Titre du nouveau module
        </label>
        <Input id="new-module" value={newModule} onChange={(e) => setNewModule(e.target.value)} placeholder="Titre du nouveau module" maxLength={160} />
        <Button type="submit" variant="outline" disabled={!newModule.trim() || pending}>
          <Plus className="size-4" aria-hidden="true" /> Ajouter un module
        </Button>
      </form>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        tone="danger"
        title={toDelete?.type === "module" ? "Supprimer ce module ?" : "Supprimer cette leçon ?"}
        description={
          toDelete?.type === "module"
            ? `Le module « ${toDelete.title} » et toutes ses leçons seront supprimés, ainsi que la progression associée.`
            : `La leçon « ${toDelete?.title} » sera supprimée, ainsi que la progression associée.`
        }
        confirmLabel="Supprimer"
        onConfirm={async () => {
          if (!toDelete) return;
          const res = toDelete.type === "module" ? await deleteModuleAction(courseId, toDelete.id) : await deleteLessonAction(courseId, toDelete.id);
          if (res.ok) {
            toast.success("Supprimé.");
            router.refresh();
          } else toast.error(res.error);
        }}
      />
    </div>
  );
}

interface ModuleCardProps {
  module: ModuleItem;
  index: number;
  count: number;
  courseId: string;
  busy: boolean;
  onMove: (delta: -1 | 1) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
  onAddLesson: (title: string, kind: string) => void;
  onMoveLesson: (lessonIndex: number, delta: -1 | 1) => void;
  onDeleteLesson: (l: LessonItem) => void;
  onDuplicateLesson: (l: LessonItem) => void;
  onFlags: (l: LessonItem, flags: { isPreview?: boolean; status?: "draft" | "published" }) => void;
}

function ModuleCard({ module: m, index, count, courseId, busy, onMove, onRename, onDelete, onAddLesson, onMoveLesson, onDeleteLesson, onDuplicateLesson, onFlags }: ModuleCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: M + m.id });
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: C + m.id });
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState(m.title);
  const [adding, setAdding] = React.useState(false);
  const [lessonTitle, setLessonTitle] = React.useState("");
  const [lessonKind, setLessonKind] = React.useState("lesson");

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("rounded-lg border border-border bg-surface shadow-sm", isDragging && "z-10 opacity-70 shadow-lg")}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-subtle px-3 py-2.5">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Déplacer le module « ${m.title} » (flèches du clavier après Espace)`}
          className="inline-flex size-8 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">Module {index + 1}</span>
        {editing ? (
          <form
            className="flex min-w-0 flex-1 gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim()) onRename(title);
              setEditing(false);
            }}
          >
            <Input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Titre du module" autoFocus maxLength={160} className="h-9" />
            <Button type="submit" size="sm">
              OK
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => { setTitle(m.title); setEditing(false); }}>
              Annuler
            </Button>
          </form>
        ) : (
          <h2 className="min-w-0 flex-1 truncate font-display text-base font-semibold">{m.title}</h2>
        )}
        <span className="text-xs text-muted">{pluralize(m.lessons.length, "leçon")}</span>
        <div className="flex items-center">
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Monter le module « ${m.title} »`} disabled={index === 0 || busy} onClick={() => onMove(-1)}>
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Descendre le module « ${m.title} »`} disabled={index === count - 1 || busy} onClick={() => onMove(1)}>
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Renommer le module « ${m.title} »`} onClick={() => setEditing(true)}>
            <Pencil className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8 text-danger" aria-label={`Supprimer le module « ${m.title} »`} onClick={onDelete}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div ref={setDropRef} className={cn("p-2 transition-colors", isOver && "bg-primary-soft/40")}>
        <SortableContext items={m.lessons.map((l) => L + l.id)} strategy={verticalListSortingStrategy}>
          <ul aria-label={`Leçons du module ${m.title}`} className="min-h-12 space-y-1.5">
            {m.lessons.map((l, li) => (
              <LessonRow
                key={l.id}
                lesson={l}
                courseId={courseId}
                busy={busy}
                canUp={li > 0 || index > 0}
                canDown={li < m.lessons.length - 1 || index < count - 1}
                onMove={(d) => onMoveLesson(li, d)}
                onDelete={() => onDeleteLesson(l)}
                onDuplicate={() => onDuplicateLesson(l)}
                onFlags={(f) => onFlags(l, f)}
              />
            ))}
            {m.lessons.length === 0 ? <li className="rounded-md border border-dashed border-border-strong px-3 py-4 text-center text-sm text-muted">Module vide : ajoutez une leçon ou glissez-en une ici.</li> : null}
          </ul>
        </SortableContext>
        {adding ? (
          <form
            className="mt-2 flex flex-col gap-2 rounded-md border border-border bg-surface-2 p-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!lessonTitle.trim()) return;
              onAddLesson(lessonTitle, lessonKind);
              setLessonTitle("");
              setAdding(false);
            }}
          >
            <Input value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} aria-label="Titre de la nouvelle leçon" placeholder="Titre de la leçon" autoFocus maxLength={160} />
            <div className="sm:w-40">
              <Select value={lessonKind} onChange={(e) => setLessonKind(e.target.value)} aria-label="Type de leçon">
                {Object.entries(LESSON_KIND_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" disabled={!lessonTitle.trim()}>
              Ajouter
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
              Annuler
            </Button>
          </form>
        ) : (
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden="true" /> Ajouter une leçon
          </Button>
        )}
      </div>
    </li>
  );
}

function LessonRow({
  lesson: l,
  courseId,
  busy,
  canUp,
  canDown,
  onMove,
  onDelete,
  onDuplicate,
  onFlags,
}: {
  lesson: LessonItem;
  courseId: string;
  busy: boolean;
  canUp: boolean;
  canDown: boolean;
  onMove: (d: -1 | 1) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onFlags: (f: { isPreview?: boolean; status?: "draft" | "published" }) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: L + l.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("flex flex-wrap items-center gap-2 rounded-md border border-border bg-bg px-2 py-2", isDragging && "z-10 opacity-70 shadow-md")}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Déplacer la leçon « ${l.title} »`}
        className="inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
      <FileText className="size-4 shrink-0 text-muted" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-40">
        <Link href={`/enseignant/cours/${courseId}/lecons/${l.id}`} className="block truncate font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          {l.title}
        </Link>
        <p className="text-xs text-muted">
          {LESSON_KIND_LABELS[l.kind]} · {pluralize(l.blockCount, "bloc")}
          {l.durationMinutes ? ` · ${l.durationMinutes} min` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onFlags({ status: l.status === "published" ? "draft" : "published" })}
          disabled={busy}
          aria-label={l.status === "published" ? `Passer « ${l.title} » en brouillon` : `Publier « ${l.title} »`}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Badge variant={l.status === "published" ? "success" : "warning"}>{l.status === "published" ? "Publiée" : "Brouillon"}</Badge>
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={l.isPreview}
          onClick={() => onFlags({ isPreview: !l.isPreview })}
          disabled={busy}
          aria-label={`Aperçu gratuit pour « ${l.title} »`}
          title="Aperçu gratuit : accessible sans inscription"
          className="rounded-full focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Badge variant={l.isPreview ? "info" : "outline"}>
            <Eye className="size-3" aria-hidden="true" /> Aperçu gratuit
          </Badge>
        </button>
      </div>
      <div className="flex items-center">
        <Button size="icon" variant="ghost" className="size-8" aria-label={`Monter la leçon « ${l.title} »`} disabled={!canUp || busy} onClick={() => onMove(-1)}>
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" className="size-8" aria-label={`Descendre la leçon « ${l.title} »`} disabled={!canDown || busy} onClick={() => onMove(1)}>
          <ArrowDown className="size-4" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" className="size-8" aria-label={`Dupliquer la leçon « ${l.title} »`} disabled={busy} onClick={onDuplicate}>
          <Copy className="size-4" aria-hidden="true" />
        </Button>
        <Button size="icon" variant="ghost" className="size-8 text-danger" aria-label={`Supprimer la leçon « ${l.title} »`} onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
