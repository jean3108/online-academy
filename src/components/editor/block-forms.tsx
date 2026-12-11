"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseVideoUrl, safeHttpUrl } from "@/components/blocks/url-safety";
import { calloutVariants, runnableLanguages, type Block, type BlockOf } from "@/lib/blocks/types";
import { AreaField, CheckField, CodeField, RepeatList, SelectField, TextField } from "./fields";
import { ExerciseTester } from "./exercise-tester";
import { MarkdownField } from "./markdown-field";

export interface QuizOption {
  id: string;
  title: string;
  status: string;
  questionCount: number;
}

export interface BlockFormContext {
  courseId: string;
  quizzes: QuizOption[];
  /** Crée un quiz brouillon, l'associe au bloc, enregistre puis ouvre l'éditeur de quiz. */
  onCreateQuiz: (blockId: string, title: string) => Promise<void>;
}

const CALLOUT_LABELS: Record<(typeof calloutVariants)[number], string> = {
  info: "Information",
  tip: "Astuce",
  warning: "Attention",
  danger: "Danger",
  success: "Réussite",
  definition: "Définition",
  example: "Exemple",
  remember: "À retenir",
};

const LANGUAGES = ["python", "javascript", "typescript", "sql", "html", "css", "bash", "json", "java", "c", "cpp", "csharp", "php", "go", "rust", "yaml", "markdown", "text"];
const LANGUAGE_LABELS: Record<string, string> = { cpp: "C++", csharp: "C#", html: "HTML", css: "CSS", sql: "SQL", json: "JSON", yaml: "YAML", php: "PHP", c: "C", bash: "Shell (bash)", text: "Texte brut" };
const languageOptions = (extra?: string) =>
  [...new Set([...(extra ? [extra] : []), ...LANGUAGES])].map((l) => ({ value: l, label: LANGUAGE_LABELS[l] ?? l.charAt(0).toUpperCase() + l.slice(1) }));

const optional = (v: string) => (v === "" ? undefined : v);

interface FormProps<T extends Block> {
  block: T;
  onChange: (block: T) => void;
  ctx: BlockFormContext;
}

export function BlockForm({ block, onChange, ctx }: { block: Block; onChange: (b: Block) => void; ctx: BlockFormContext }) {
  switch (block.type) {
    case "markdown":
      return <MarkdownField label="Texte (Markdown)" value={block.md} onChange={(md) => onChange({ ...block, md })} rows={10} placeholder="Écrivez votre cours en Markdown : titres, listes, code, formules $x^2$…" />;
    case "callout":
      return <CalloutForm block={block} onChange={onChange} ctx={ctx} />;
    case "code":
      return <CodeForm block={block} onChange={onChange} ctx={ctx} />;
    case "video":
      return <VideoForm block={block} onChange={onChange} ctx={ctx} />;
    case "image":
      return <ImageForm block={block} onChange={onChange} ctx={ctx} />;
    case "quiz":
      return <QuizForm block={block} onChange={onChange} ctx={ctx} />;
    case "exercise":
      return <ExerciseForm block={block} onChange={onChange} ctx={ctx} />;
    case "flashcards":
      return <FlashcardsForm block={block} onChange={onChange} ctx={ctx} />;
    case "mermaid":
      return (
        <div className="space-y-3">
          <CodeField label="Code Mermaid" value={block.code} onChange={(code) => onChange({ ...block, code })} language="text" minHeight="8rem" hint="Exemples : flowchart LR, sequenceDiagram, classDiagram, erDiagram. L'aperçu s'affiche juste en dessous." />
          <TextField label="Légende" value={block.caption ?? ""} onChange={(v) => onChange({ ...block, caption: optional(v) })} />
        </div>
      );
    case "embed":
      return <EmbedForm block={block} onChange={onChange} ctx={ctx} />;
    case "file":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Adresse du fichier" value={block.url} onChange={(url) => onChange({ ...block, url })} placeholder="https://… ou /fichiers/support.pdf" mono />
          <TextField label="Nom affiché" value={block.name} onChange={(name) => onChange({ ...block, name })} placeholder="Support de cours (PDF)" />
          <div className="sm:col-span-2">
            <TextField label="Description" value={block.description ?? ""} onChange={(v) => onChange({ ...block, description: optional(v) })} />
          </div>
        </div>
      );
    case "accordion":
      return (
        <RepeatList
          items={block.items}
          onChange={(items) => onChange({ ...block, items })}
          min={1}
          itemLabel="la section"
          addLabel="Ajouter une section"
          makeNew={() => ({ title: "", md: "" })}
          render={(item, update) => (
            <div className="space-y-3">
              <TextField label="Titre de la section" value={item.title} onChange={(title) => update({ ...item, title })} placeholder="Voir la solution" />
              <MarkdownField label="Contenu (Markdown)" value={item.md} onChange={(md) => update({ ...item, md })} rows={5} noPreview />
            </div>
          )}
        />
      );
    case "parsons":
      return <ParsonsForm block={block} onChange={onChange} ctx={ctx} />;
    case "match":
      return (
        <div className="space-y-3">
          <TextField label="Titre" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
          <TextField label="Consigne" value={block.instructions ?? ""} onChange={(v) => onChange({ ...block, instructions: optional(v) })} placeholder="Associez chaque terme à sa définition." />
          <RepeatList
            items={block.pairs}
            onChange={(pairs) => onChange({ ...block, pairs })}
            min={2}
            itemLabel="la paire"
            addLabel="Ajouter une paire"
            makeNew={() => ["", ""] as [string, string]}
            render={(pair, update) => (
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Terme" value={pair[0]} onChange={(v) => update([v, pair[1]])} />
                <TextField label="Correspondance" value={pair[1]} onChange={(v) => update([pair[0], v])} />
              </div>
            )}
          />
        </div>
      );
    case "fill":
      return (
        <div className="space-y-3">
          <TextField label="Titre" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
          <TextField label="Consigne" value={block.instructions ?? ""} onChange={(v) => onChange({ ...block, instructions: optional(v) })} />
          <AreaField label="Texte à trous" value={block.text} onChange={(text) => onChange({ ...block, text })} rows={6} mono={block.code} hint="Entourez chaque réponse de doubles accolades : {{réponse}}. Variantes acceptées : {{a|b}}." />
          <CheckField label="Afficher en police de code" checked={Boolean(block.code)} onChange={(code) => onChange({ ...block, code })} />
          {block.code ? <SelectField label="Langage" value={block.language ?? "python"} onChange={(language) => onChange({ ...block, language })} options={languageOptions(block.language)} /> : null}
        </div>
      );
    case "divider":
      return <p className="text-sm text-muted">Une ligne de séparation sera affichée entre les blocs. Aucun réglage.</p>;
  }
}

function CalloutForm({ block, onChange }: FormProps<BlockOf<"callout">>) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="Type d'encadré" value={block.variant} onChange={(v) => onChange({ ...block, variant: v as BlockOf<"callout">["variant"] })} options={calloutVariants.map((v) => ({ value: v, label: CALLOUT_LABELS[v] }))} />
        <TextField label="Titre (facultatif)" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
      </div>
      <MarkdownField label="Contenu (Markdown)" value={block.md} onChange={(md) => onChange({ ...block, md })} rows={5} />
    </div>
  );
}

function CodeForm({ block, onChange }: FormProps<BlockOf<"code">>) {
  const canRun = (runnableLanguages as readonly string[]).includes(block.language);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="Langage" value={block.language} onChange={(language) => onChange({ ...block, language, runnable: (runnableLanguages as readonly string[]).includes(language) ? block.runnable : false })} options={languageOptions(block.language)} />
        <TextField label="Nom de fichier (facultatif)" value={block.filename ?? ""} onChange={(v) => onChange({ ...block, filename: optional(v) })} placeholder="main.py" mono />
      </div>
      <CodeField label="Code" value={block.code} onChange={(code) => onChange({ ...block, code })} language={block.language} minHeight="9rem" />
      {canRun ? <CheckField label="Exécutable dans le navigateur" checked={Boolean(block.runnable)} onChange={(runnable) => onChange({ ...block, runnable })} hint="L'étudiant peut modifier et lancer le code (bac à sable)." /> : null}
      {canRun && block.runnable && block.language === "sql" ? <CodeField label="Script d'initialisation SQL" value={block.setup ?? ""} onChange={(v) => onChange({ ...block, setup: optional(v) })} language="sql" hint="Exécuté avant le code de l'étudiant (CREATE TABLE, INSERT…)." /> : null}
    </div>
  );
}

function VideoForm({ block, onChange }: FormProps<BlockOf<"video">>) {
  const source = block.url.trim() ? parseVideoUrl(block.url) : null;
  return (
    <div className="space-y-3">
      <TextField label="Adresse de la vidéo" value={block.url} onChange={(url) => onChange({ ...block, url })} placeholder="https://www.youtube.com/watch?v=…" mono hint={block.url.trim() ? (source ? `Reconnue : ${source.label}.` : "Adresse non reconnue : YouTube, Vimeo, PeerTube ou fichier .mp4 attendus.") : "YouTube, Vimeo, PeerTube ou fichier .mp4."} />
      <TextField label="Titre (facultatif)" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
    </div>
  );
}

function ImageForm({ block, onChange }: FormProps<BlockOf<"image">>) {
  const ok = !block.src.trim() || safeHttpUrl(block.src, { allowRelative: true });
  return (
    <div className="space-y-3">
      <TextField label="Adresse de l'image" value={block.src} onChange={(src) => onChange({ ...block, src })} placeholder="https://… ou /images/schema.png" mono hint={ok ? undefined : "Adresse refusée : utilisez http(s) ou un chemin du site."} />
      <TextField label="Texte alternatif" value={block.alt} onChange={(alt) => onChange({ ...block, alt })} hint="Décrit l'image pour les lecteurs d'écran. Laisser vide uniquement si elle est purement décorative." />
      <TextField label="Légende (facultatif)" value={block.caption ?? ""} onChange={(v) => onChange({ ...block, caption: optional(v) })} />
    </div>
  );
}

function EmbedForm({ block, onChange }: FormProps<BlockOf<"embed">>) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <TextField label="Adresse du contenu" value={block.url} onChange={(url) => onChange({ ...block, url })} placeholder="https://codepen.io/…/embed/…" mono hint="Seules les adresses http(s) sont acceptées ; le rendu est isolé dans un cadre sécurisé." />
      </div>
      <TextField label="Titre" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
      <TextField label="Hauteur (pixels)" type="number" value={block.height ? String(block.height) : ""} onChange={(v) => onChange({ ...block, height: v === "" ? undefined : Math.min(2000, Math.max(100, Number(v) || 400)) })} placeholder="400" />
    </div>
  );
}

function QuizForm({ block, onChange, ctx }: FormProps<BlockOf<"quiz">>) {
  const [title, setTitle] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const selected = ctx.quizzes.find((q) => q.id === block.quizId);
  return (
    <div className="space-y-4">
      <SelectField
        label="Quiz de ce cours"
        value={block.quizId}
        onChange={(quizId) => onChange({ ...block, quizId })}
        options={[{ value: "", label: ctx.quizzes.length ? "— Choisir un quiz —" : "— Aucun quiz dans ce cours —" }, ...ctx.quizzes.map((q) => ({ value: q.id, label: `${q.title} (${q.questionCount} question${q.questionCount > 1 ? "s" : ""}${q.status === "draft" ? ", brouillon" : ""})` }))]}
      />
      {selected ? (
        <p className="flex flex-wrap items-center gap-3 text-sm">
          {selected.status === "draft" ? <span className="text-warning">Ce quiz est un brouillon : les étudiants ne le verront pas tant qu&apos;il n&apos;est pas publié.</span> : null}
          <Link href={`/enseignant/cours/${ctx.courseId}/quiz/${selected.id}`} className="inline-flex items-center gap-1 text-primary underline underline-offset-4">
            Modifier ce quiz <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        </p>
      ) : null}
      <div className="rounded-md border border-dashed border-border-strong p-3">
        <p className="mb-2 text-sm font-medium">Ou créer un nouveau quiz</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField label="Titre du nouveau quiz" value={title} onChange={setTitle} placeholder="Quiz : les variables" />
          </div>
          <Button
            type="button"
            variant="outline"
            loading={busy}
            disabled={title.trim().length < 2}
            onClick={async () => {
              setBusy(true);
              try {
                await ctx.onCreateQuiz(block.id, title);
              } finally {
                setBusy(false);
              }
            }}
          >
            <Plus className="size-4" aria-hidden="true" /> Créer et éditer
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted">La leçon est enregistrée, puis vous arrivez dans l&apos;éditeur de quiz.</p>
      </div>
    </div>
  );
}

function ExerciseForm({ block, onChange }: FormProps<BlockOf<"exercise">>) {
  const isHtml = block.language === "html";
  const testHint =
    block.language === "python"
      ? "Instructions assert : assert somme(2, 3) == 5"
      : block.language === "javascript"
        ? "Code JS : assert(cond, msg) et assertEquals(a, b, msg) sont disponibles."
        : block.language === "sql"
          ? "Requête de référence : son résultat doit être identique à celui de l'étudiant."
          : "Non utilisé pour HTML (auto-évaluation).";
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Titre de l'exercice" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <SelectField label="Langage" value={block.language} onChange={(language) => onChange({ ...block, language: language as BlockOf<"exercise">["language"] })} options={runnableLanguages.map((l) => ({ value: l, label: LANGUAGE_LABELS[l] ?? l.charAt(0).toUpperCase() + l.slice(1) }))} />
      </div>
      <MarkdownField label="Énoncé (Markdown)" value={block.instructions} onChange={(instructions) => onChange({ ...block, instructions })} rows={6} />
      <CodeField label="Code de départ" value={block.starter} onChange={(starter) => onChange({ ...block, starter })} language={block.language} />
      <CodeField label="Solution" value={block.solution ?? ""} onChange={(v) => onChange({ ...block, solution: optional(v) })} language={block.language} hint="Affichée à l'étudiant après plusieurs échecs." />
      {block.language === "sql" ? <CodeField label="Script d'initialisation SQL" value={block.setup ?? ""} onChange={(v) => onChange({ ...block, setup: optional(v) })} language="sql" /> : null}
      {isHtml ? null : <CodeField label="Tests" value={block.tests ?? ""} onChange={(v) => onChange({ ...block, tests: optional(v) })} language={block.language} hint={testHint} />}
      <ExerciseTester block={block} />
      <div>
        <p className="mb-1.5 text-sm font-medium">Indices (du plus discret au plus explicite)</p>
        <RepeatList items={block.hints} onChange={(hints) => onChange({ ...block, hints })} itemLabel="l'indice" addLabel="Ajouter un indice" makeNew={() => ""} render={(h, update) => <TextField label="Indice" value={h} onChange={update} />} />
      </div>
    </div>
  );
}

function FlashcardsForm({ block, onChange }: FormProps<BlockOf<"flashcards">>) {
  return (
    <div className="space-y-3">
      <TextField label="Titre (facultatif)" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
      <RepeatList
        items={block.cards}
        onChange={(cards) => onChange({ ...block, cards })}
        min={1}
        itemLabel="la carte"
        addLabel="Ajouter une carte"
        makeNew={() => ({ front: "", back: "" })}
        render={(c, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <AreaField label="Recto (question)" value={c.front} onChange={(front) => update({ ...c, front })} rows={3} />
            <AreaField label="Verso (réponse)" value={c.back} onChange={(back) => update({ ...c, back })} rows={3} />
          </div>
        )}
      />
    </div>
  );
}

function ParsonsForm({ block, onChange }: FormProps<BlockOf<"parsons">>) {
  const [lines, setLines] = React.useState(block.lines.join("\n"));
  const [distractors, setDistractors] = React.useState(block.distractors.join("\n"));
  const toLines = (text: string) => text.split("\n").filter((l) => l.trim() !== "");
  return (
    <div className="space-y-3">
      <TextField label="Titre" value={block.title ?? ""} onChange={(v) => onChange({ ...block, title: optional(v) })} />
      <TextField label="Consigne" value={block.instructions ?? ""} onChange={(v) => onChange({ ...block, instructions: optional(v) })} placeholder="Remettez ces lignes dans l'ordre pour afficher la somme." />
      <SelectField label="Langage" value={block.language} onChange={(language) => onChange({ ...block, language })} options={languageOptions(block.language)} />
      <AreaField
        label="Lignes dans le bon ordre"
        value={lines}
        rows={7}
        mono
        onChange={(v) => {
          setLines(v);
          const l = toLines(v);
          onChange({ ...block, lines: l.length >= 2 ? l : [...l, ...Array(2 - l.length).fill("")] });
        }}
        hint="Une ligne de code par ligne ; l'indentation fait partie de la ligne. Le rendu les mélange pour l'étudiant."
      />
      <AreaField
        label="Lignes pièges (facultatif)"
        value={distractors}
        rows={3}
        mono
        onChange={(v) => {
          setDistractors(v);
          onChange({ ...block, distractors: toLines(v) });
        }}
        hint="Lignes à ne pas utiliser."
      />
    </div>
  );
}
