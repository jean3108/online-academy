"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Download, GripVertical, Plus, Save, Sparkles, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { checkQuestion, normalizeQuestion } from "@/lib/ai/validate";
import { QUESTION_TYPE_LABELS, questionTypes, type QuestionType, type QuizQuestion } from "@/lib/quiz/types";
import { newId } from "@/lib/ids";
import { cn } from "@/lib/utils";
import { deleteQuizAction, duplicateQuizAction, markQuizAiGeneratedAction, saveQuizAction } from "@/app/enseignant/cours/[id]/quiz/actions";
import { AssistantPanel } from "./assistant-panel";
import { createBlankQuestion, duplicateQuestion, moveItem, summarizePrompt } from "./helpers";
import { PreviewPanel } from "./preview-panel";
import { QuestionForm } from "./question-form";
import { SettingsPanel } from "./settings-panel";
import { StatsPanel } from "./stats-panel";
import type { AssistantInit, EditorQuiz, LessonOption, QuizStats } from "./types";

export interface QuizEditorProps {
  quizId: string;
  initial: EditorQuiz;
  lessons: LessonOption[];
  stats: QuizStats;
  assistant: AssistantInit;
}

const snapshot = (q: EditorQuiz) => JSON.stringify(q);

export function QuizEditor({ quizId, initial, lessons, stats, assistant }: QuizEditorProps) {
  const router = useRouter();
  const [quiz, setQuiz] = React.useState<EditorQuiz>(initial);
  const [saved, setSaved] = React.useState(() => snapshot(initial));
  const [saving, setSaving] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [newType, setNewType] = React.useState<QuestionType>("single");
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [overIndex, setOverIndex] = React.useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);
  const [tab, setTab] = React.useState("questions");
  const quizRef = React.useRef(quiz);
  React.useEffect(() => {
    quizRef.current = quiz;
  }, [quiz]);

  const dirty = snapshot(quiz) !== saved;
  const errors = React.useMemo(() => quiz.questions.map((q) => checkQuestion(q)), [quiz.questions]);
  const invalidCount = errors.filter((e) => e.length > 0).length;

  React.useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const persist = React.useCallback(
    async (next: EditorQuiz, opts: { silent?: boolean } = {}): Promise<boolean> => {
      const bad = next.questions.findIndex((q) => checkQuestion(q).length > 0);
      if (bad >= 0) {
        const message = `Question ${bad + 1} : ${checkQuestion(next.questions[bad]!)[0]}`;
        if (opts.silent) toast.info("Enregistrement en attente", { description: `${message} Corrigez-la pour enregistrer.` });
        else toast.error("Enregistrement impossible", { description: message });
        setOpenId(next.questions[bad]!.id);
        setTab("questions");
        return false;
      }
      if (!next.title.trim()) {
        toast.error("Enregistrement impossible", { description: "Le titre est obligatoire." });
        setTab("reglages");
        return false;
      }
      setSaving(true);
      const res = await saveQuizAction(quizId, {
        title: next.title,
        description: next.description || null,
        kind: next.kind,
        status: next.status,
        settings: next.settings,
        questions: next.questions,
        lessonId: next.lessonId,
      }).catch(() => ({ ok: false as const, error: "La requête a échoué. Vérifiez votre connexion." }));
      setSaving(false);
      if (!res.ok) {
        toast.error("Enregistrement impossible", { description: res.error });
        return false;
      }
      setSaved(snapshot(next));
      if (!opts.silent) toast.success("Quiz enregistré");
      router.refresh();
      return true;
    },
    [quizId, router],
  );

  const update = (patch: Partial<EditorQuiz>) => setQuiz((q) => ({ ...q, ...patch }));
  const setQuestions = (questions: QuizQuestion[]) => update({ questions });

  function addQuestion() {
    const q = createBlankQuestion(newType);
    setQuestions([...quiz.questions, q]);
    setOpenId(q.id);
    requestAnimationFrame(() => document.getElementById(`q-${q.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" }));
  }

  async function acceptProposal(q: QuizQuestion) {
    const current = quizRef.current;
    const next = { ...current, questions: [...current.questions, { ...q, id: newId() }] };
    quizRef.current = next;
    setQuiz(next);
    toast.success("Question ajoutée au quiz");
    if (await persist(next, { silent: true })) void markQuizAiGeneratedAction(quizId);
  }

  function exportJson() {
    const payload = {
      format: "online-academy-quiz",
      version: 1,
      title: quiz.title,
      description: quiz.description,
      kind: quiz.kind,
      settings: quiz.settings,
      questions: quiz.questions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(quiz.title || "quiz").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "quiz"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const togglePublish = async () => {
    const next: EditorQuiz = { ...quiz, status: quiz.status === "published" ? "draft" : "published" };
    if (await persist(next)) setQuiz(next);
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0 space-y-6">
        <div className="sticky top-0 z-20 -mx-1 flex flex-wrap items-center gap-2 border-b border-border bg-bg/95 px-1 py-3 backdrop-blur">
          <Badge variant={quiz.status === "published" ? "success" : "warning"}>{quiz.status === "published" ? "Publié" : "Brouillon"}</Badge>
          {dirty ? <span className="text-sm text-warning">Modifications non enregistrées</span> : <span className="text-sm text-muted">Enregistré</span>}
          {invalidCount > 0 ? (
            <span className="flex items-center gap-1 text-sm text-danger">
              <AlertTriangle aria-hidden="true" className="size-4" /> {invalidCount} question(s) à corriger
            </span>
          ) : null}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="xl:hidden" onClick={() => setAssistantOpen((o) => !o)} aria-expanded={assistantOpen} aria-controls="assistant-aside">
              <Sparkles aria-hidden="true" className="size-4" /> Assistant IA
            </Button>
            <Button variant="outline" size="sm" onClick={togglePublish} disabled={saving}>
              {quiz.status === "published" ? "Repasser en brouillon" : "Publier"}
            </Button>
            <Button size="sm" onClick={() => void persist(quiz)} loading={saving} disabled={!dirty && !saving}>
              <Save aria-hidden="true" className="size-4" /> Enregistrer
            </Button>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="questions">Questions ({quiz.questions.length})</TabsTrigger>
            <TabsTrigger value="reglages">Réglages</TabsTrigger>
            <TabsTrigger value="apercu">Aperçu étudiant</TabsTrigger>
            <TabsTrigger value="stats">Statistiques</TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4 pt-4">
            {quiz.questions.length === 0 ? (
              <EmptyState
                icon={<Sparkles />}
                title="Ce quiz est vide"
                description="Ajoutez une question à la main ci-dessous, importez un fichier JSON, ou demandez des propositions à l'assistant."
              />
            ) : (
              <ol className="space-y-3" aria-label="Questions du quiz">
                {quiz.questions.map((q, i) => {
                  const open = openId === q.id;
                  const errs = errors[i] ?? [];
                  return (
                    <li
                      key={q.id}
                      id={`q-${q.id}`}
                      onDragOver={(e) => {
                        if (dragIndex === null) return;
                        e.preventDefault();
                        setOverIndex(i);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIndex !== null) setQuestions(moveItem(quiz.questions, dragIndex, i));
                        setDragIndex(null);
                        setOverIndex(null);
                      }}
                      className={cn("rounded-lg border bg-surface shadow-sm", errs.length ? "border-danger/60" : "border-border", overIndex === i && dragIndex !== i && "ring-2 ring-ring")}
                    >
                      <div
                        draggable
                        onDragStart={(e) => {
                          setDragIndex(i);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", q.id);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setOverIndex(null);
                        }}
                        className="flex items-center gap-1 px-2 py-2"
                      >
                        <GripVertical aria-hidden="true" className="size-5 shrink-0 cursor-grab text-faint" />
                        <button
                          type="button"
                          className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-md px-1 text-left hover:bg-subtle focus-visible:outline-2 focus-visible:outline-ring"
                          aria-expanded={open}
                          aria-controls={`q-panel-${q.id}`}
                          onClick={() => setOpenId(open ? null : q.id)}
                        >
                          {open ? <ChevronDown aria-hidden="true" className="size-4 shrink-0" /> : <ChevronRight aria-hidden="true" className="size-4 shrink-0" />}
                          <span className="w-6 shrink-0 text-sm font-semibold text-muted">{i + 1}.</span>
                          <span className="min-w-0 flex-1 truncate text-sm">{summarizePrompt(q)}</span>
                          <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                            {QUESTION_TYPE_LABELS[q.type]}
                          </Badge>
                          {errs.length ? <AlertTriangle aria-label="Question à corriger" className="size-4 shrink-0 text-danger" /> : null}
                        </button>
                        <Button variant="ghost" size="icon" className="size-9" aria-label={`Monter la question ${i + 1}`} disabled={i === 0} onClick={() => setQuestions(moveItem(quiz.questions, i, i - 1))}>
                          <ArrowUp aria-hidden="true" className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-9" aria-label={`Descendre la question ${i + 1}`} disabled={i === quiz.questions.length - 1} onClick={() => setQuestions(moveItem(quiz.questions, i, i + 1))}>
                          <ArrowDown aria-hidden="true" className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-9"
                          aria-label={`Dupliquer la question ${i + 1}`}
                          onClick={() => {
                            const copy = duplicateQuestion(q);
                            const list = [...quiz.questions];
                            list.splice(i + 1, 0, copy);
                            setQuestions(list);
                            setOpenId(copy.id);
                          }}
                        >
                          <Copy aria-hidden="true" className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-9 text-danger"
                          aria-label={`Supprimer la question ${i + 1}`}
                          onClick={() => {
                            setQuestions(quiz.questions.filter((x) => x.id !== q.id));
                            if (openId === q.id) setOpenId(null);
                          }}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </div>
                      {open ? (
                        <div id={`q-panel-${q.id}`} className="border-t border-border px-4 py-5">
                          <QuestionForm question={q} errors={errs} idPrefix={`q-${q.id}`} onChange={(next) => setQuestions(quiz.questions.map((x) => (x.id === q.id ? next : x)))} />
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}

            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="new-type" className="mb-1.5 block text-sm font-medium">
                  Ajouter une question
                </label>
                <Select id="new-type" value={newType} onChange={(e) => setNewType(e.target.value as QuestionType)}>
                  {questionTypes.map((t) => (
                    <option key={t} value={t}>
                      {QUESTION_TYPE_LABELS[t]}
                    </option>
                  ))}
                </Select>
              </div>
              <Button onClick={addQuestion}>
                <Plus aria-hidden="true" className="size-4" /> Ajouter
              </Button>
              <Button variant="outline" onClick={() => setImportOpen(true)}>
                <Upload aria-hidden="true" className="size-4" /> Importer (JSON)
              </Button>
              <Button variant="outline" onClick={exportJson} disabled={quiz.questions.length === 0}>
                <Download aria-hidden="true" className="size-4" /> Exporter (JSON)
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="reglages" className="space-y-6 pt-4">
            <SettingsPanel quiz={quiz} onChange={setQuiz} lessons={lessons} />
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <form action={duplicateQuizAction.bind(null, quizId) as unknown as () => void}>
                <Button type="submit" variant="outline" disabled={dirty}>
                  <Copy aria-hidden="true" className="size-4" /> Dupliquer le quiz
                </Button>
              </form>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                <Trash2 aria-hidden="true" className="size-4" /> Supprimer le quiz
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="apercu" className="pt-4">
            <PreviewPanel quizId={quizId} quiz={quiz} dirty={dirty} saving={saving} onSave={() => void persist(quiz)} />
          </TabsContent>

          <TabsContent value="stats" className="pt-4">
            <StatsPanel stats={stats} quiz={quiz} dirty={dirty} />
          </TabsContent>
        </Tabs>
      </div>

      <aside id="assistant-aside" aria-label="Assistant IA" className={cn("min-w-0 xl:block", assistantOpen ? "block" : "hidden")}>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
          <AssistantPanel
            quizId={quizId}
            lessons={lessons}
            init={assistant}
            existingPrompts={() => quizRef.current.questions.map((q) => q.prompt)}
            onAccept={(q) => void acceptProposal(q)}
          />
        </div>
      </aside>

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={(questions) => {
          setQuestions([...quiz.questions, ...questions]);
          setTab("questions");
          toast.success(`${questions.length} question(s) importée(s)`);
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        tone="danger"
        title="Supprimer ce quiz ?"
        description="Le quiz, ses tentatives et son bloc dans la leçon seront supprimés définitivement."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          await deleteQuizAction(quizId);
        }}
      />
    </div>
  );
}

function ImportDialog({ open, onOpenChange, onImport }: { open: boolean; onOpenChange: (o: boolean) => void; onImport: (q: QuizQuestion[]) => void }) {
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function run() {
    setError(null);
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      return setError("Ce contenu n'est pas du JSON valide.");
    }
    const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { questions?: unknown }).questions) ? (raw as { questions: unknown[] }).questions : null;
    if (!list || list.length === 0) return setError("Le JSON doit contenir une liste « questions » non vide.");
    if (list.length > 200) return setError("Importez au maximum 200 questions à la fois.");
    const ok: QuizQuestion[] = [];
    const problems: string[] = [];
    list.forEach((item, i) => {
      const r = normalizeQuestion(item);
      if (r.ok) ok.push({ ...r.question, id: newId() });
      else problems.push(`Question ${i + 1} : ${r.error}`);
    });
    if (problems.length) return setError(`${problems.length} question(s) invalide(s), rien n'a été importé. ${problems.slice(0, 3).join(" — ")}`);
    onImport(ok);
    setText("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importer des questions</DialogTitle>
          <DialogDescription>Collez un export JSON de quiz (ou une liste de questions), ou choisissez un fichier. Les questions sont ajoutées à la fin.</DialogDescription>
        </DialogHeader>
        <input
          type="file"
          accept="application/json,.json"
          aria-label="Choisir un fichier JSON"
          className="text-sm"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setText(await f.text());
          }}
        />
        <Textarea aria-label="Contenu JSON" rows={10} className="font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} />
        {error ? <Alert variant="danger">{error}</Alert> : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={run} disabled={!text.trim()}>
            Importer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
