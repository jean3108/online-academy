"use client";
import * as React from "react";
import { Check, Copy } from "lucide-react";
import { highlightCode, languageLabel, type HighlightLine } from "@/lib/highlight";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  /** Lignes déjà colorées (rendu serveur). Sinon la coloration est chargée à la demande. */
  lines?: HighlightLine[] | null;
  className?: string;
}

/** Contenu coloré (ou brut) d'un bloc de code — sans en-tête. Réutilisé par le bac à sable. */
export function HighlightedCode({ code, lines }: { code: string; lines?: HighlightLine[] | null }) {
  if (!lines) return <>{code}</>;
  return (
    <>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {line.map((tok, j) =>
            tok.l || tok.d ? (
              <span key={j} style={{ "--shiki-light": tok.l, "--shiki-dark": tok.d } as React.CSSProperties}>
                {tok.t}
              </span>
            ) : (
              tok.t
            ),
          )}
          {i < lines.length - 1 ? "\n" : null}
        </React.Fragment>
      ))}
    </>
  );
}

export function CopyButton({ text, label = "Copier", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
      } finally {
        area.remove();
      }
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-xs font-medium text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
    >
      {copied ? <Check aria-hidden="true" className="size-3.5 text-success" /> : <Copy aria-hidden="true" className="size-3.5" />}
      <span aria-live="polite">{copied ? "Copié !" : label}</span>
    </button>
  );
}

export function CodeBlock({ code, language, filename, lines: initialLines, className }: CodeBlockProps) {
  const [lines, setLines] = React.useState<HighlightLine[] | null | undefined>(initialLines);

  React.useEffect(() => {
    if (initialLines !== undefined) return;
    let cancelled = false;
    highlightCode(code, language).then((result) => {
      if (!cancelled) setLines(result);
    });
    return () => {
      cancelled = true;
    };
  }, [code, language, initialLines]);

  const label = languageLabel(language);
  const text = code.replace(/\n$/, "");
  return (
    <figure className={cn("oa-code", className)}>
      <figcaption className="oa-code-head">
        {filename ? <span className="oa-code-file">{filename}</span> : null}
        <span className="oa-code-lang">{label}</span>
        <CopyButton text={text} className="ml-auto" />
      </figcaption>
      <pre tabIndex={0} aria-label={`Code ${label}${filename ? ` : ${filename}` : ""}`}>
        <code>
          <HighlightedCode code={text} lines={lines} />
        </code>
      </pre>
    </figure>
  );
}
