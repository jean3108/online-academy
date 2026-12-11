"use client";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { EditorQuiz, LessonOption, QuizKindValue } from "./types";

const optNumber = (v: string): number | undefined => {
  if (v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export function SettingsPanel({ quiz, onChange, lessons }: { quiz: EditorQuiz; onChange: (q: EditorQuiz) => void; lessons: LessonOption[] }) {
  const st = quiz.settings;
  const setSettings = (patch: Partial<EditorQuiz["settings"]>) => {
    const next = { ...st, ...patch };
    for (const k of Object.keys(next) as (keyof typeof next)[]) if (next[k] === undefined) delete next[k];
    onChange({ ...quiz, settings: next });
  };
  const graded = quiz.kind !== "practice";
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Field label="Titre" htmlFor="qs-title" required className="lg:col-span-2">
        <Input id="qs-title" value={quiz.title} maxLength={160} onChange={(e) => onChange({ ...quiz, title: e.target.value })} />
      </Field>
      <Field label="Description (facultatif)" htmlFor="qs-desc" className="lg:col-span-2" hint="Affichée à l'étudiant avant de commencer.">
        <Textarea id="qs-desc" rows={3} value={quiz.description} onChange={(e) => onChange({ ...quiz, description: e.target.value })} />
      </Field>
      <Field label="Type de quiz" htmlFor="qs-kind">
        <Select
          id="qs-kind"
          value={quiz.kind}
          onChange={(e) => {
            const kind = e.target.value as QuizKindValue;
            onChange({ ...quiz, kind, settings: kind !== "practice" && quiz.settings.feedback === "immediate" ? { ...quiz.settings, feedback: "end" } : quiz.settings });
          }}
        >
          <option value="practice">Entraînement</option>
          <option value="graded">Quiz noté</option>
          <option value="final">Examen final</option>
        </Select>
      </Field>
      <Field label="Rattacher à une leçon" htmlFor="qs-lesson" hint="Un bloc « Quiz » est ajouté en fin de leçon s'il n'y est pas déjà.">
        <Select id="qs-lesson" value={quiz.lessonId ?? ""} onChange={(e) => onChange({ ...quiz, lessonId: e.target.value || null })}>
          <option value="">Aucune leçon</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.moduleTitle} — {l.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Seuil de réussite (%)" htmlFor="qs-pass">
        <Input id="qs-pass" type="number" min={0} max={100} value={st.passingScore ?? 70} onChange={(e) => setSettings({ passingScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} />
      </Field>
      <Field label="Correction" htmlFor="qs-feedback" hint={graded ? "Un quiz noté ou final n'est jamais corrigé question par question." : undefined}>
        <Select id="qs-feedback" value={graded && st.feedback === "immediate" ? "end" : (st.feedback ?? (graded ? "end" : "immediate"))} onChange={(e) => setSettings({ feedback: e.target.value as "immediate" | "end" | "never" })}>
          {!graded && <option value="immediate">Immédiate (après chaque question)</option>}
          <option value="end">À la fin du quiz</option>
          <option value="never">Score seulement</option>
        </Select>
      </Field>
      <Field label="Nombre maximal de tentatives" htmlFor="qs-attempts" hint="Laisser vide pour illimité.">
        <Input id="qs-attempts" type="number" min={1} step={1} value={st.maxAttempts ?? ""} onChange={(e) => setSettings({ maxAttempts: optNumber(e.target.value) && Math.floor(optNumber(e.target.value)!) })} />
      </Field>
      <Field label="Temps limité (minutes)" htmlFor="qs-time" hint="Laisser vide pour aucune limite.">
        <Input id="qs-time" type="number" min={1} step={1} value={st.timeLimitMinutes ?? ""} onChange={(e) => setSettings({ timeLimitMinutes: optNumber(e.target.value) })} />
      </Field>
      <div className="space-y-3">
        <label className="flex min-h-10 items-center justify-between gap-3 text-sm">
          <span>Mélanger les questions</span>
          <Switch checked={st.shuffleQuestions === true} onCheckedChange={(v) => setSettings({ shuffleQuestions: v || undefined })} />
        </label>
        <label className="flex min-h-10 items-center justify-between gap-3 text-sm">
          <span>Mélanger les choix de réponse</span>
          <Switch checked={st.shuffleChoices === true} onCheckedChange={(v) => setSettings({ shuffleChoices: v || undefined })} />
        </label>
      </div>
      <div className="lg:col-span-2">
        {quiz.status === "published" ? (
          <Alert variant="info">Ce quiz est publié : les étudiants le voient. Vos modifications s&apos;appliquent à l&apos;enregistrement.</Alert>
        ) : (
          <Alert variant="warning">Ce quiz est un brouillon : il n&apos;est pas visible des étudiants tant que vous ne l&apos;avez pas publié.</Alert>
        )}
      </div>
    </div>
  );
}
