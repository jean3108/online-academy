"use client";
import * as React from "react";
import { Bot, Send, Square, X } from "lucide-react";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export function AiTutorPanel({ courseId, lessonId, remaining, className }: { courseId: string; lessonId: string; remaining: number; className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [streaming, setStreaming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [left, setLeft] = React.useState(remaining);
  const abortRef = React.useRef<AbortController | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => () => abortRef.current?.abort(), []);
  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send() {
    const text = input.trim();
    if (!text || streaming) return;
    setError(null);
    setInput("");
    const history: Msg[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ courseId, lessonId, messages: history.slice(-12) }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Le tuteur est momentanément indisponible.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, content: acc } : x)));
      }
      setLeft((n) => Math.max(0, n - 1));
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e instanceof Error ? e.message : "Le tuteur est momentanément indisponible.");
        setMessages((m) => (m.at(-1)?.role === "assistant" && !m.at(-1)?.content ? m.slice(0, -1) : m));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  if (!open) {
    return (
      <div className={className}>
        <Button variant="outline" onClick={() => setOpen(true)} aria-expanded={false} aria-controls="ai-tutor-panel">
          <Bot aria-hidden="true" className="size-4" /> Poser une question au tuteur IA
        </Button>
      </div>
    );
  }

  return (
    <section id="ai-tutor-panel" aria-labelledby="ai-tutor-title" className={cn("flex max-h-[34rem] flex-col rounded-xl border border-border bg-surface shadow-md", className)}>
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Bot aria-hidden="true" className="size-5 text-primary" />
        <h2 id="ai-tutor-title" className="font-display text-base font-semibold">
          Tuteur IA
        </h2>
        <span className="ml-auto text-xs text-muted">{left} message(s) restant(s) aujourd&apos;hui</span>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Fermer le tuteur" onClick={() => setOpen(false)}>
          <X aria-hidden="true" className="size-4" />
        </Button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3" role="log" aria-live="polite" aria-label="Conversation avec le tuteur">
        {messages.length === 0 ? (
          <p className="text-sm text-muted">Je suis là pour vous aider à comprendre cette leçon. Je vous guiderai avec des indices plutôt que de donner directement les solutions.</p>
        ) : null}
        {messages.map((m, i) => (
          <div key={i} className={cn("max-w-[92%] rounded-lg px-3 py-2 text-sm", m.role === "user" ? "ml-auto bg-primary text-primary-fg" : "bg-subtle")}>
            {m.role === "assistant" ? m.content ? <MarkdownClient>{m.content}</MarkdownClient> : <Spinner size="sm" label="Le tuteur réfléchit…" /> : <p className="whitespace-pre-wrap">{m.content}</p>}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      {error ? (
        <p role="alert" className="border-t border-border bg-danger-soft px-4 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <form
        className="flex items-end gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label htmlFor="ai-tutor-input" className="sr-only">
          Votre question
        </label>
        <textarea
          id="ai-tutor-input"
          ref={inputRef}
          rows={2}
          maxLength={2000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder="Posez votre question sur cette leçon…"
          className="min-h-11 flex-1 resize-none rounded-md border border-border-strong bg-surface px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        />
        {streaming ? (
          <Button type="button" variant="outline" size="icon" aria-label="Arrêter la réponse" onClick={() => abortRef.current?.abort()}>
            <Square aria-hidden="true" className="size-4" />
          </Button>
        ) : (
          <Button type="submit" size="icon" aria-label="Envoyer" disabled={!input.trim() || left <= 0}>
            <Send aria-hidden="true" className="size-4" />
          </Button>
        )}
      </form>
    </section>
  );
}
