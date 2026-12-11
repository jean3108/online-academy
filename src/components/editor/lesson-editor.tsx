"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, ArrowDown, ArrowUp, Check, ChevronDown, ChevronRight, Copy, Eye, GripVertical, Loader2, Save, Trash2, Undo2 } from "lucide-react";
import { BlockRendererClient } from "@/components/blocks/block-renderer-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { BLOCK_LABELS, type Block } from "@/lib/blocks/types";
import { previewContext } from "@/lib/learning/preview";
import type { LessonRenderContext } from "@/lib/learning/types";
import { createQuizForLessonAction, previewContextAction, saveLessonAction } from "@/lib/teaching/lesson-actions";
import { LESSON_KIND_LABELS } from "@/lib/teaching/schemas";
import { slugify } from "@/lib/ids";
import { cn, pluralize } from "@/lib/utils";
import { AddBlockMenu } from "./add-block-menu";
import { BlockForm, type BlockFormContext, type QuizOption } from "./block-forms";
import { blockWarnings, cloneBlock, createBlock } from "./block-defaults";
import { CheckField, SelectField, TextField, AreaField } from "./fields";

export interface LessonMeta {
  title: string;
  slug: string;
  summary: string;
  kind: "lesson" | "quiz" | "exercise" | "project";
  durationMinutes: number | null;
  isPreview: boolean;
  status: "draft" | "published";
}

type SaveState = "saved" | "dirty" | "saving" | "error";

const AUTOSAVE_MS = 1500;
const NO_PREVIEW = new Set(["markdown", "divider", "quiz"]);

export interface LessonEditorProps {
  courseId: string;
  courseSlug: string;
  lessonId: string;
  initialMeta: LessonMeta;
  initialBlocks: Block[];
  /** Horodatage (ms) de la version chargée. */
  version: number;
  quizzes: QuizOption[];
}

export function LessonEditor({ courseId, courseSlug, lessonId, initialMeta, initialBlocks, version, quizzes }: LessonEditorProps) {
  const router = useRouter();
  const [meta, setMeta] = React.useState<LessonMeta>(initialMeta);
  const [blocks, setBlocks] = React.useState<Block[]>(initialBlocks);
  const [state, setState] = React.useState<SaveState>("saved");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = React.useState<Date | null>(null);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set());
  const [deleted, setDeleted] = React.useState<{ block: Block; index: number } | null>(null);
  const [tab, setTab] = React.useState("edit");
  const [announce, setAnnounce] = React.useState("");
  const [preview, setPreview] = React.useState<{ ctx: LessonRenderContext | null; error: string | null; loading: boolean }>({ ctx: null, error: null, loading: false });

  const latest = React.useRef({ meta, blocks });
  const versionRef = React.useRef(version);
  const dirtyRef = React.useRef(false);
  const savingRef = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveRef = React.useRef<() => Promise<boolean>>(async () => true);

  // Marque comme modifié et programme l'enregistrement automatique.
  const touch = React.useCallback(() => {
    dirtyRef.current = true;
    setState((s) => (s === "saving" ? s : "dirty"));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveRef.current(), AUTOSAVE_MS);
  }, []);

  const updateMeta = React.useCallback(
    (patch: Partial<LessonMeta>) => {
      setMeta((m) => {
        const next = { ...m, ...patch };
        latest.current.meta = next;
        return next;
      });
      touch();
    },
    [touch],
  );
  const updateBlocks = React.useCallback(
    (updater: (prev: Block[]) => Block[]) => {
      setBlocks((prev) => {
        const next = updater(prev);
        latest.current.blocks = next;
        return next;
      });
      touch();
    },
    [touch],
  );

  const save = React.useCallback(async (): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current);
    if (savingRef.current) {
      // Un enregistrement est en cours : le suivant partira juste après.
      timer.current = setTimeout(() => void saveRef.current(), 400);
      return false;
    }
    if (!dirtyRef.current) return true;
    savingRef.current = true;
    dirtyRef.current = false;
    setState("saving");
    const snapshot = latest.current;
    const res = await saveLessonAction(courseId, lessonId, {
      meta: { ...snapshot.meta, summary: snapshot.meta.summary },
      blocks: snapshot.blocks,
      expectedUpdatedAt: versionRef.current,
    });
    savingRef.current = false;
    if (res.ok) {
      versionRef.current = res.updatedAt;
      setLastSavedAt(new Date());
      setErrorMsg(null);
      if (dirtyRef.current) {
        setState("dirty");
        timer.current = setTimeout(() => void saveRef.current(), 300);
      } else setState("saved");
      return true;
    }
    dirtyRef.current = true;
    setErrorMsg(res.error);
    setState("error");
    return false;
  }, [courseId, lessonId]);
  // eslint-disable-next-line react-hooks/refs -- toujours la dernière version de save pour les minuteurs et écouteurs
  saveRef.current = save;

  // Protection contre la perte de modifications : fermeture d'onglet, changement de page.
  React.useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current || savingRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const onHide = () => {
      if (document.visibilityState === "hidden" && dirtyRef.current) void saveRef.current();
    };
    const onClick = (e: MouseEvent) => {
      if (!dirtyRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin || a.pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      const href = a.pathname + a.search + a.hash;
      void saveRef.current().then((ok) => {
        if (ok) router.push(href);
        else if (window.confirm("L'enregistrement a échoué. Quitter quand même et perdre les modifications ?")) {
          dirtyRef.current = false;
          router.push(href);
        }
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveRef.current();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onHide);
    document.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onHide);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);

  // Aperçu étudiant : le contexte (quiz du cours…) est chargé côté serveur à l'ouverture de l'onglet.
  React.useEffect(() => {
    if (tab !== "preview") return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement asynchrone de l'aperçu à l'ouverture de l'onglet
    setPreview((p) => ({ ...p, loading: true, error: null }));
    void previewContextAction(courseId, lessonId, latest.current.blocks).then((res) => {
      if (cancelled) return;
      setPreview(res.ok ? { ctx: res.context, error: null, loading: false } : { ctx: null, error: res.error, loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, [tab, courseId, lessonId]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    updateBlocks((prev) => {
      const from = prev.findIndex((b) => b.id === active.id);
      const to = prev.findIndex((b) => b.id === over.id);
      return from < 0 || to < 0 ? prev : arrayMove(prev, from, to);
    });
    setAnnounce("Bloc déplacé.");
  };

  const insert = (type: Block["type"], index: number) => {
    const block = createBlock(type);
    updateBlocks((prev) => [...prev.slice(0, index), block, ...prev.slice(index)]);
    setAnnounce(`Bloc « ${BLOCK_LABELS[type]} » ajouté.`);
    requestAnimationFrame(() => document.getElementById(`block-${block.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" }));
  };
  const move = (index: number, delta: -1 | 1) => {
    updateBlocks((prev) => (index + delta < 0 || index + delta >= prev.length ? prev : arrayMove(prev, index, index + delta)));
    setAnnounce("Bloc déplacé.");
  };
  const duplicate = (index: number) => updateBlocks((prev) => [...prev.slice(0, index + 1), cloneBlock(prev[index]), ...prev.slice(index + 1)]);
  const remove = (index: number) => {
    const block = blocks[index];
    setDeleted({ block, index });
    updateBlocks((prev) => prev.filter((_, i) => i !== index));
    setAnnounce("Bloc supprimé. Vous pouvez annuler.");
  };
  const undoDelete = () => {
    if (!deleted) return;
    const { block, index } = deleted;
    updateBlocks((prev) => [...prev.slice(0, Math.min(index, prev.length)), block, ...prev.slice(Math.min(index, prev.length))]);
    setDeleted(null);
  };
  React.useEffect(() => {
    if (!deleted) return;
    const t = setTimeout(() => setDeleted(null), 12000);
    return () => clearTimeout(t);
  }, [deleted]);

  const onCreateQuiz = React.useCallback<BlockFormContext["onCreateQuiz"]>(
    async (blockId, title) => {
      const res = await createQuizForLessonAction(courseId, lessonId, title);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      updateBlocks((prev) => prev.map((b) => (b.id === blockId && b.type === "quiz" ? { ...b, quizId: res.quizId } : b)));
      const ok = await saveRef.current();
      if (!ok) {
        // L'enregistrement peut être en cours : on attend un instant puis on réessaie une fois.
        await new Promise((r) => setTimeout(r, 600));
        await saveRef.current();
      }
      router.push(`/enseignant/cours/${courseId}/quiz/${res.quizId}`);
    },
    [courseId, lessonId, router, updateBlocks],
  );

  const formCtx: BlockFormContext = { courseId, quizzes, onCreateQuiz };
  const toggleCollapsed = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-5">
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>

      <header className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="min-w-0 flex-1 basis-64">
          <label htmlFor="lesson-title" className="sr-only">
            Titre de la leçon
          </label>
          <input
            id="lesson-title"
            value={meta.title}
            onChange={(e) => updateMeta({ title: e.target.value })}
            maxLength={160}
            className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 font-display text-xl font-bold hover:border-border focus-visible:border-border-strong focus-visible:outline-2 focus-visible:outline-ring sm:text-2xl"
          />
        </div>
        <SaveIndicator state={state} lastSavedAt={lastSavedAt} error={errorMsg} />
        <Button size="sm" variant="outline" onClick={() => void save()} disabled={state === "saving" || state === "saved"}>
          <Save className="size-4" aria-hidden="true" /> Enregistrer
        </Button>
        <button
          type="button"
          onClick={() => updateMeta({ status: meta.status === "published" ? "draft" : "published" })}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={meta.status === "published" ? "Leçon publiée : cliquer pour repasser en brouillon" : "Leçon en brouillon : cliquer pour publier"}
        >
          <Badge variant={meta.status === "published" ? "success" : "warning"}>{meta.status === "published" ? "Publiée" : "Brouillon"}</Badge>
        </button>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Modes d'édition">
          <TabsTrigger value="edit">Blocs</TabsTrigger>
          <TabsTrigger value="preview">
            <Eye className="size-4" aria-hidden="true" /> Aperçu étudiant
          </TabsTrigger>
          <TabsTrigger value="settings">Paramètres de la leçon</TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="space-y-1">
          {blocks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border-strong bg-surface-2 px-6 py-12 text-center">
              <p className="font-medium">Cette leçon ne contient pas encore de bloc.</p>
              <p className="mt-1 text-sm text-muted">Commencez par un texte, un encadré, une vidéo ou un exercice.</p>
              <div className="mt-4 flex justify-center">
                <AddBlockMenu onPick={(t) => insert(t, 0)} />
              </div>
            </div>
          ) : (
            <DndContext id="lesson-blocks-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <ol className="space-y-0">
                  <li>
                    <AddBlockMenu variant="inline" position={1} onPick={(t) => insert(t, 0)} />
                  </li>
                  {blocks.map((b, i) => (
                    <React.Fragment key={b.id}>
                      <BlockCard
                        block={b}
                        index={i}
                        count={blocks.length}
                        collapsed={collapsed.has(b.id)}
                        onToggle={() => toggleCollapsed(b.id)}
                        onChange={(next) => updateBlocks((prev) => prev.map((x) => (x.id === b.id ? next : x)))}
                        onMove={(d) => move(i, d)}
                        onDuplicate={() => duplicate(i)}
                        onDelete={() => remove(i)}
                        ctx={formCtx}
                        courseId={courseId}
                        lessonId={lessonId}
                      />
                      <li>
                        <AddBlockMenu variant="inline" position={i + 2} onPick={(t) => insert(t, i + 1)} />
                      </li>
                    </React.Fragment>
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
          {blocks.length > 0 ? (
            <div className="pt-3">
              <AddBlockMenu onPick={(t) => insert(t, blocks.length)} />
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="preview">
          <p className="mb-4 text-sm text-muted">Rendu fidèle de la leçon telle que l&apos;étudiant la verra (les quiz et exercices sont jouables, rien n&apos;est enregistré).</p>
          {preview.loading && !preview.ctx ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Chargement de l&apos;aperçu…
            </p>
          ) : null}
          {preview.error ? (
            <p role="alert" className="text-sm text-danger">
              {preview.error}
            </p>
          ) : null}
          {tab === "preview" && preview.ctx ? (
            <article className="mx-auto max-w-3xl rounded-lg border border-border bg-surface p-5 sm:p-8">
              <h2 className="mb-6 font-display text-3xl font-bold">{meta.title}</h2>
              {blocks.length === 0 ? <p className="text-muted">Cette leçon est vide.</p> : <BlockRendererClient blocks={blocks} context={preview.ctx} />}
            </article>
          ) : null}
        </TabsContent>

        <TabsContent value="settings">
          <LessonSettings meta={meta} onChange={updateMeta} courseSlug={courseSlug} />
        </TabsContent>
      </Tabs>

      {deleted ? (
        <div role="status" className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg border border-border-strong bg-surface p-3 shadow-lg">
          <span className="text-sm">Bloc « {BLOCK_LABELS[deleted.block.type]} » supprimé.</span>
          <Button size="sm" variant="outline" onClick={undoDelete}>
            <Undo2 className="size-4" aria-hidden="true" /> Annuler
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function SaveIndicator({ state, lastSavedAt, error }: { state: SaveState; lastSavedAt: Date | null; error: string | null }) {
  return (
    <div role="status" aria-live="polite" className="flex min-w-0 max-w-sm items-center gap-1.5 text-sm">
      {state === "saving" ? (
        <>
          <Loader2 className="size-4 animate-spin text-muted" aria-hidden="true" />
          <span className="text-muted">Enregistrement…</span>
        </>
      ) : state === "dirty" ? (
        <>
          <span className="size-2 rounded-full bg-warning" aria-hidden="true" />
          <span className="text-muted">Modifications non enregistrées</span>
        </>
      ) : state === "error" ? (
        <>
          <AlertTriangle className="size-4 shrink-0 text-danger" aria-hidden="true" />
          <span className="text-danger">{error ?? "Échec de l'enregistrement"}</span>
        </>
      ) : (
        <>
          <Check className="size-4 text-success" aria-hidden="true" />
          <span className="text-muted">{lastSavedAt ? `Enregistré à ${lastSavedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}` : "À jour"}</span>
        </>
      )}
    </div>
  );
}

function LessonSettings({ meta, onChange, courseSlug }: { meta: LessonMeta; onChange: (p: Partial<LessonMeta>) => void; courseSlug: string }) {
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <TextField label="Titre" value={meta.title} onChange={(title) => onChange({ title })} maxLength={160} />
      </div>
      <TextField label="Identifiant d'URL" value={meta.slug} onChange={(slug) => onChange({ slug: slug.toLowerCase() })} mono hint={`/apprendre/${courseSlug}/${meta.slug || "…"}`} />
      <div className="flex items-end">
        <Button type="button" variant="outline" onClick={() => onChange({ slug: slugify(meta.title) || meta.slug })}>
          Générer depuis le titre
        </Button>
      </div>
      <div className="sm:col-span-2">
        <AreaField label="Résumé" value={meta.summary} onChange={(summary) => onChange({ summary })} rows={3} hint="Affiché dans le plan du cours (500 caractères maximum)." />
      </div>
      <TextField label="Durée estimée (minutes)" type="number" value={meta.durationMinutes === null ? "" : String(meta.durationMinutes)} onChange={(v) => onChange({ durationMinutes: v === "" ? null : Math.max(0, Math.round(Number(v) || 0)) })} />
      <SelectField label="Type de leçon" value={meta.kind} onChange={(kind) => onChange({ kind: kind as LessonMeta["kind"] })} options={Object.entries(LESSON_KIND_LABELS).map(([value, label]) => ({ value, label }))} />
      <SelectField label="Statut" value={meta.status} onChange={(status) => onChange({ status: status as LessonMeta["status"] })} options={[{ value: "draft", label: "Brouillon (invisible des étudiants)" }, { value: "published", label: "Publiée" }]} />
      <CheckField label="Aperçu gratuit" checked={meta.isPreview} onChange={(isPreview) => onChange({ isPreview })} hint="Accessible aux visiteurs non inscrits depuis la page du cours." />
    </div>
  );
}

interface BlockCardProps {
  block: Block;
  index: number;
  count: number;
  collapsed: boolean;
  onToggle: () => void;
  onChange: (b: Block) => void;
  onMove: (d: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  ctx: BlockFormContext;
  courseId: string;
  lessonId: string;
}

function BlockCard({ block, index, count, collapsed, onToggle, onChange, onMove, onDuplicate, onDelete, ctx, courseId, lessonId }: BlockCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const warnings = blockWarnings(block);
  const label = BLOCK_LABELS[block.type];
  const ctxPreview = React.useMemo(() => previewContext({ courseId, lessonId }), [courseId, lessonId]);
  const [showPreview, setShowPreview] = React.useState(block.type === "mermaid");
  const debounced = useDebounced(block, 400);

  return (
    <li
      ref={setNodeRef}
      id={`block-${block.id}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("rounded-lg border border-border bg-surface shadow-sm", isDragging && "z-10 opacity-70 shadow-lg")}
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-subtle px-2 py-1.5">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Déplacer le bloc ${index + 1} (${label})`}
          className="inline-flex size-8 cursor-grab touch-none items-center justify-center rounded-sm text-muted hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={onToggle} aria-expanded={!collapsed} aria-label={`${collapsed ? "Développer" : "Réduire"} le bloc ${index + 1} (${label})`} className="inline-flex items-center gap-1.5 rounded-sm px-1 py-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">
          {collapsed ? <ChevronRight className="size-4" aria-hidden="true" /> : <ChevronDown className="size-4" aria-hidden="true" />}
          {label}
        </button>
        <span className="text-xs text-muted">#{index + 1}</span>
        {warnings.length ? (
          <Badge variant="warning" title={warnings.join(" ")}>
            <AlertTriangle className="size-3" aria-hidden="true" /> À compléter
          </Badge>
        ) : null}
        <div className="ml-auto flex items-center">
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Monter le bloc ${index + 1}`} disabled={index === 0} onClick={() => onMove(-1)}>
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Descendre le bloc ${index + 1}`} disabled={index === count - 1} onClick={() => onMove(1)}>
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8" aria-label={`Dupliquer le bloc ${index + 1}`} onClick={onDuplicate}>
            <Copy className="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" variant="ghost" className="size-8 text-danger" aria-label={`Supprimer le bloc ${index + 1}`} onClick={onDelete}>
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
      {collapsed ? (
        <p className="truncate px-4 py-2 text-sm text-muted">{summarize(block)}</p>
      ) : (
        <div className="space-y-4 p-4">
          <BlockForm block={block} onChange={onChange} ctx={ctx} />
          {warnings.length ? (
            <ul className="space-y-0.5 text-xs text-warning">
              {warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          ) : null}
          {NO_PREVIEW.has(block.type) ? null : (
            <div>
              <button type="button" onClick={() => setShowPreview((v) => !v)} aria-expanded={showPreview} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                {showPreview ? <ChevronDown className="size-4" aria-hidden="true" /> : <ChevronRight className="size-4" aria-hidden="true" />}
                Aperçu du bloc
              </button>
              {showPreview ? (
                <div className="mt-2 overflow-x-auto rounded-md border border-border bg-surface-2 p-4">
                  <BlockRendererClient blocks={[debounced]} context={ctxPreview} />
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function summarize(b: Block): string {
  switch (b.type) {
    case "markdown":
    case "callout":
      return b.md.replace(/\s+/g, " ").trim().slice(0, 140) || "(vide)";
    case "code":
      return `${b.language}${b.filename ? ` · ${b.filename}` : ""} — ${b.code.split("\n")[0]?.slice(0, 100) ?? ""}`;
    case "video":
    case "embed":
      return b.url || "(adresse manquante)";
    case "image":
      return b.alt || b.src || "(image)";
    case "quiz":
      return b.quizId ? "Quiz sélectionné" : "(aucun quiz)";
    case "exercise":
      return b.title;
    case "flashcards":
      return pluralize(b.cards.length, "carte");
    case "mermaid":
      return b.code.split("\n")[0] ?? "";
    case "file":
      return b.name || b.url;
    case "accordion":
      return pluralize(b.items.length, "section");
    case "parsons":
      return pluralize(b.lines.length, "ligne");
    case "match":
      return pluralize(b.pairs.length, "paire");
    case "fill":
      return b.text.slice(0, 120);
    case "divider":
      return "Séparateur";
  }
}

export function LessonEditorBackLink({ courseId }: { courseId: string }) {
  return (
    <Link href={`/enseignant/cours/${courseId}/programme`} className="text-sm text-primary underline underline-offset-4">
      ← Retour au programme
    </Link>
  );
}
