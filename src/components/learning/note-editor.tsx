"use client";
import * as React from "react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Textarea } from "@/components/ui/textarea";
import { saveNoteAction } from "@/lib/learning/learner-actions";

type Status = "idle" | "dirty" | "saving" | "saved" | "error";

/** Note personnelle d'une leçon, enregistrée automatiquement 1 s après la dernière frappe. */
export function NoteEditor({ lessonId, initial, editable }: { lessonId: string; initial: string; editable: boolean }) {
  const [value, setValue] = React.useState(initial);
  const [status, setStatus] = React.useState<Status>("idle");
  const [savedAt, setSavedAt] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState(false);
  const latest = React.useRef(value);
  const saved = React.useRef(initial);
  const timer = React.useRef<number | null>(null);

  const flush = React.useCallback(async () => {
    if (latest.current === saved.current) return;
    const body = latest.current;
    setStatus("saving");
    const res = await saveNoteAction(lessonId, body).catch(() => null);
    if (res?.ok) {
      saved.current = body;
      setSavedAt(new Date(res.savedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
      setStatus(latest.current === body ? "saved" : "dirty");
    } else setStatus("error");
  }, [lessonId]);

  React.useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      if (timer.current) window.clearTimeout(timer.current);
      void flush();
    };
  }, [flush]);

  function onChange(v: string) {
    setValue(v);
    latest.current = v;
    setStatus("dirty");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), 1000);
  }

  const label =
    status === "saving" ? "Enregistrement…" : status === "error" ? "Échec de l'enregistrement, nouvel essai à la prochaine modification." : status === "dirty" ? "Modifications non enregistrées…" : savedAt ? `Enregistré à ${savedAt}` : "Enregistrement automatique";
  return (
    <section aria-labelledby="note-title" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="note-title" className="font-display text-lg font-semibold">
          Mes notes sur cette leçon
        </h2>
        <button type="button" onClick={() => setPreview((p) => !p)} aria-pressed={preview} className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          {preview ? "Modifier" : "Aperçu"}
        </button>
      </div>
      {!editable ? <p className="text-sm text-muted">Inscrivez-vous au cours pour prendre des notes.</p> : null}
      {preview ? (
        <div className="min-h-40 rounded-md border border-border bg-surface p-4">{value.trim() ? <MarkdownClient>{value}</MarkdownClient> : <p className="text-sm text-muted">Aucune note.</p>}</div>
      ) : (
        <Textarea aria-labelledby="note-title" rows={12} value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => void flush()} disabled={!editable} maxLength={20000} placeholder="Notez ce qu'il faut retenir, vos questions, vos astuces… (Markdown accepté)" />
      )}
      <p role="status" aria-live="polite" className="text-xs text-muted">
        {label}
      </p>
    </section>
  );
}
