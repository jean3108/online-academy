"use client";
import * as React from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { difficulties, questionTypes, QUESTION_TYPE_LABELS, type QuestionType, type QuizQuestion } from "@/lib/quiz/types";
import { convertQuestionType, moveItem } from "./helpers";

export interface QuestionFormProps {
  question: QuizQuestion;
  onChange: (q: QuizQuestion) => void;
  errors: string[];
  /** Préfixe unique pour les `id` des champs. */
  idPrefix: string;
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <Button type="button" variant="ghost" size="icon" className="size-9" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      {children}
    </Button>
  );
}

const difficultyLabel = { facile: "Facile", moyen: "Moyen", difficile: "Difficile" } as const;

export function QuestionForm({ question: q, onChange, errors, idPrefix }: QuestionFormProps) {
  const [preview, setPreview] = React.useState(false);
  const set = (patch: Record<string, unknown>) => onChange({ ...q, ...patch } as QuizQuestion);
  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <div className="space-y-5">
      {errors.length > 0 ? (
        <ul role="alert" className="space-y-1 rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type de question" htmlFor={id("type")}>
          <Select id={id("type")} value={q.type} onChange={(e) => onChange(convertQuestionType(q, e.target.value as QuestionType))}>
            {questionTypes.map((t) => (
              <option key={t} value={t}>
                {QUESTION_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Difficulté" htmlFor={id("difficulty")}>
            <Select id={id("difficulty")} value={q.difficulty ?? ""} onChange={(e) => set({ difficulty: e.target.value || undefined })}>
              <option value="">Non précisée</option>
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {difficultyLabel[d]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Points" htmlFor={id("points")}>
            <Input id={id("points")} type="number" min={0.5} step={0.5} value={q.points} onChange={(e) => set({ points: Number(e.target.value) || 1 })} />
          </Field>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor={id("prompt")} required>
            Énoncé (Markdown)
          </Label>
          <Button type="button" variant="link" size="sm" onClick={() => setPreview((p) => !p)} aria-pressed={preview}>
            {preview ? "Modifier" : "Aperçu"}
          </Button>
        </div>
        {preview ? (
          <div className="min-h-24 rounded-md border border-border bg-surface px-3 py-2">
            <MarkdownClient>{q.prompt || "*Énoncé vide*"}</MarkdownClient>
          </div>
        ) : (
          <Textarea id={id("prompt")} rows={4} value={q.prompt} onChange={(e) => set({ prompt: e.target.value })} placeholder="Posez la question. Vous pouvez insérer du code avec ```python … ```." />
        )}
      </div>

      {(q.type === "single" || q.type === "multiple") && <ChoicesEditor q={q} onChange={onChange} id={id} />}

      {q.type === "truefalse" && (
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Bonne réponse</legend>
          <div className="flex gap-4">
            {[true, false].map((v) => (
              <label key={String(v)} className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                <input type="radio" className="size-4 accent-[var(--color-primary)]" name={id("tf")} checked={q.answer === v} onChange={() => set({ answer: v })} />
                {v ? "Vrai" : "Faux"}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {q.type === "short" && (
        <div className="space-y-3">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">
              Réponses acceptées <span className="text-danger">*</span>
            </legend>
            <ul className="space-y-2">
              {q.answers.map((a, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Input aria-label={`Réponse acceptée ${i + 1}`} value={a} onChange={(e) => set({ answers: q.answers.map((x, j) => (j === i ? e.target.value : x)) })} />
                  <IconButton label={`Supprimer la réponse ${i + 1}`} disabled={q.answers.length <= 1} onClick={() => set({ answers: q.answers.filter((_, j) => j !== i) })}>
                    <Trash2 aria-hidden="true" className="size-4" />
                  </IconButton>
                </li>
              ))}
            </ul>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => set({ answers: [...q.answers, ""] })}>
              <Plus aria-hidden="true" className="size-4" /> Ajouter une variante
            </Button>
          </fieldset>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <Checkbox checked={q.caseSensitive === true} onCheckedChange={(v) => set({ caseSensitive: v === true ? true : undefined })} /> Respecter la casse
            </label>
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <Checkbox checked={q.regex === true} onCheckedChange={(v) => set({ regex: v === true ? true : undefined })} /> Expressions régulières
            </label>
          </div>
          <Field label="Texte indicatif du champ (facultatif)" htmlFor={id("placeholder")}>
            <Input id={id("placeholder")} value={q.placeholder ?? ""} onChange={(e) => set({ placeholder: e.target.value || undefined })} />
          </Field>
        </div>
      )}

      {q.type === "numeric" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Bonne réponse" htmlFor={id("answer")} required>
            <Input id={id("answer")} type="number" step="any" value={Number.isFinite(q.answer) ? q.answer : ""} onChange={(e) => set({ answer: e.target.value === "" ? Number.NaN : Number(e.target.value) })} />
          </Field>
          <Field label="Tolérance (±)" htmlFor={id("tolerance")} hint="0 = valeur exacte.">
            <Input id={id("tolerance")} type="number" min={0} step="any" value={q.tolerance} onChange={(e) => set({ tolerance: Math.max(0, Number(e.target.value) || 0) })} />
          </Field>
          <Field label="Unité (facultatif)" htmlFor={id("unit")}>
            <Input id={id("unit")} value={q.unit ?? ""} onChange={(e) => set({ unit: e.target.value || undefined })} placeholder="ms, Mo…" />
          </Field>
        </div>
      )}

      {q.type === "ordering" && (
        <fieldset>
          <legend className="mb-1 text-sm font-medium">
            Éléments dans le bon ordre <span className="text-danger">*</span>
          </legend>
          <p className="mb-2 text-xs text-muted">Saisissez-les dans l&apos;ordre correct : l&apos;étudiant les verra mélangés.</p>
          <ol className="space-y-2">
            {q.items.map((item, i) => (
              <li key={i} className="flex items-center gap-1">
                <span aria-hidden="true" className="w-6 text-center text-sm font-medium text-muted">
                  {i + 1}.
                </span>
                <Input aria-label={`Élément ${i + 1}`} value={item} onChange={(e) => set({ items: q.items.map((x, j) => (j === i ? e.target.value : x)) })} />
                <IconButton label={`Monter l'élément ${i + 1}`} disabled={i === 0} onClick={() => set({ items: moveItem(q.items, i, i - 1) })}>
                  <ArrowUp aria-hidden="true" className="size-4" />
                </IconButton>
                <IconButton label={`Descendre l'élément ${i + 1}`} disabled={i === q.items.length - 1} onClick={() => set({ items: moveItem(q.items, i, i + 1) })}>
                  <ArrowDown aria-hidden="true" className="size-4" />
                </IconButton>
                <IconButton label={`Supprimer l'élément ${i + 1}`} disabled={q.items.length <= 2} onClick={() => set({ items: q.items.filter((_, j) => j !== i) })}>
                  <Trash2 aria-hidden="true" className="size-4" />
                </IconButton>
              </li>
            ))}
          </ol>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => set({ items: [...q.items, ""] })}>
            <Plus aria-hidden="true" className="size-4" /> Ajouter un élément
          </Button>
        </fieldset>
      )}

      {q.type === "matching" && (
        <fieldset>
          <legend className="mb-1 text-sm font-medium">
            Paires à associer <span className="text-danger">*</span>
          </legend>
          <ul className="space-y-2">
            {q.pairs.map((p, i) => (
              <li key={i} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
                <Input aria-label={`Paire ${i + 1}, élément de gauche`} value={p.left} onChange={(e) => set({ pairs: q.pairs.map((x, j) => (j === i ? { ...x, left: e.target.value } : x)) })} />
                <span aria-hidden="true" className="text-muted">
                  ↔
                </span>
                <Input aria-label={`Paire ${i + 1}, élément de droite`} value={p.right} onChange={(e) => set({ pairs: q.pairs.map((x, j) => (j === i ? { ...x, right: e.target.value } : x)) })} />
                <IconButton label={`Supprimer la paire ${i + 1}`} disabled={q.pairs.length <= 2} onClick={() => set({ pairs: q.pairs.filter((_, j) => j !== i) })}>
                  <Trash2 aria-hidden="true" className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => set({ pairs: [...q.pairs, { left: "", right: "" }] })}>
            <Plus aria-hidden="true" className="size-4" /> Ajouter une paire
          </Button>
        </fieldset>
      )}

      <Field label="Explication affichée après la réponse (Markdown, facultatif)" htmlFor={id("explanation")}>
        <Textarea id={id("explanation")} rows={3} value={q.explanation ?? ""} onChange={(e) => set({ explanation: e.target.value || undefined })} />
      </Field>
      <Field label="Étiquettes (séparées par des virgules, facultatif)" htmlFor={id("tags")}>
        <TagsInput id={id("tags")} tags={q.tags ?? []} onChange={(tags) => set({ tags: tags.length ? tags : undefined })} />
      </Field>
    </div>
  );
}

/** Saisie de tags : le texte brut est conservé pendant la frappe, la liste n'est reconstruite qu'au blur. */
function TagsInput({ id, tags, onChange }: { id: string; tags: string[]; onChange: (tags: string[]) => void }) {
  const [text, setText] = React.useState(tags.join(", "));
  return (
    <Input
      id={id}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(",").map((t) => t.trim()).filter(Boolean));
      }}
      placeholder="boucles, python"
    />
  );
}

function ChoicesEditor({ q, onChange, id }: { q: Extract<QuizQuestion, { type: "single" | "multiple" }>; onChange: (q: QuizQuestion) => void; id: (n: string) => string }) {
  const update = (choices: typeof q.choices) => onChange({ ...q, choices });
  const single = q.type === "single";
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">
        Choix de réponse <span className="text-danger">*</span>
      </legend>
      <p className="mb-2 text-xs text-muted">
        {single ? "Une seule bonne réponse : sélectionnez-la avec le bouton rond." : "Cochez toutes les bonnes réponses."} Le « retour » est un commentaire affiché pour ce choix.
      </p>
      <ul className="space-y-3">
        {q.choices.map((c, i) => (
          <li key={c.id} className="rounded-md border border-border bg-subtle p-3">
            <div className="flex items-center gap-2">
              {single ? (
                <input
                  type="radio"
                  className="size-5 shrink-0 accent-[var(--color-primary)]"
                  name={id("correct")}
                  checked={c.correct}
                  aria-label={`Choix ${i + 1} : bonne réponse`}
                  onChange={() => update(q.choices.map((x, j) => ({ ...x, correct: j === i })))}
                />
              ) : (
                <Checkbox checked={c.correct} aria-label={`Choix ${i + 1} : bonne réponse`} onCheckedChange={(v) => update(q.choices.map((x, j) => (j === i ? { ...x, correct: v === true } : x)))} />
              )}
              <Input aria-label={`Texte du choix ${i + 1}`} value={c.text} onChange={(e) => update(q.choices.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} placeholder={`Choix ${i + 1}`} />
              <IconButton label={`Monter le choix ${i + 1}`} disabled={i === 0} onClick={() => update(moveItem(q.choices, i, i - 1))}>
                <ArrowUp aria-hidden="true" className="size-4" />
              </IconButton>
              <IconButton label={`Descendre le choix ${i + 1}`} disabled={i === q.choices.length - 1} onClick={() => update(moveItem(q.choices, i, i + 1))}>
                <ArrowDown aria-hidden="true" className="size-4" />
              </IconButton>
              <IconButton label={`Supprimer le choix ${i + 1}`} disabled={q.choices.length <= 2} onClick={() => update(q.choices.filter((_, j) => j !== i))}>
                <Trash2 aria-hidden="true" className="size-4" />
              </IconButton>
            </div>
            <Input
              className="mt-2"
              aria-label={`Retour pour le choix ${i + 1}`}
              value={c.feedback ?? ""}
              onChange={(e) => update(q.choices.map((x, j) => (j === i ? { ...x, feedback: e.target.value || undefined } : x)))}
              placeholder="Retour pour ce choix (facultatif)"
            />
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-2"
        disabled={q.choices.length >= 8}
        onClick={() => update([...q.choices, { id: `c${Date.now().toString(36)}${q.choices.length}`, text: "", correct: false }])}
      >
        <Plus aria-hidden="true" className="size-4" /> Ajouter un choix
      </Button>
    </fieldset>
  );
}
