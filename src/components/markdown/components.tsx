/**
 * Éléments HTML du rendu Markdown, partagés entre `Markdown` (serveur) et `MarkdownClient` (navigateur)
 * pour garantir un rendu identique. Module neutre (ni "use client" ni "use server").
 */
import * as React from "react";
import type { Components } from "react-markdown";
import { Link as LinkIcon } from "lucide-react";
import { CodeBlock } from "./code-block";
import type { HighlightLine } from "@/lib/highlight";
import { cn } from "@/lib/utils";

interface HastLike {
  children?: HastLike[];
  data?: { meta?: string | null };
  properties?: { className?: string[] | string };
  value?: string;
}

/** Extrait nom de fichier depuis la méta d'un bloc ```python title="main.py" (ou filename= / file=). */
export function parseFenceMeta(meta: string | null | undefined): { filename?: string } {
  if (!meta) return {};
  const quoted = /(?:title|filename|file)\s*=\s*(?:"([^"]{1,120})"|'([^']{1,120})')/i.exec(meta);
  if (quoted) return { filename: quoted[1] ?? quoted[2] };
  const bare = /(?:title|filename|file)\s*=\s*([^\s"']{1,120})/i.exec(meta);
  if (bare) return { filename: bare[1] };
  return {};
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children);
  return "";
}

function codeInfo(node: HastLike | undefined, children: React.ReactNode) {
  const codeNode = node?.children?.find((c) => c.children !== undefined || c.value !== undefined);
  const classes = codeNode?.properties?.className;
  const classList = Array.isArray(classes) ? classes : typeof classes === "string" ? classes.split(" ") : [];
  const language = classList.find((c) => c.startsWith("language-"))?.slice("language-".length);
  const code = textOf(children).replace(/\n$/, "");
  return { language, code, filename: parseFenceMeta(codeNode?.data?.meta).filename };
}

function headingFactory(Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") {
  return function Heading({ node: _node, id, children, ...props }: React.ComponentPropsWithoutRef<"h2"> & { node?: unknown }) {
    void _node;
    return (
      <Tag id={id} {...props}>
        {children}
        {id ? (
          <a className="oa-anchor" href={`#${id}`} aria-label="Lien vers cette section">
            <LinkIcon aria-hidden="true" className="size-[0.7em]" />
          </a>
        ) : null}
      </Tag>
    );
  };
}

function isExternal(href: string | undefined): boolean {
  return !!href && /^(https?:)?\/\//i.test(href);
}

export interface BuildComponentsOptions {
  /** Colore un bloc de code (serveur). Si absent, `CodeBlock` colore à la demande (client). */
  highlight?: (code: string, language: string | undefined) => Promise<HighlightLine[] | null>;
}

export function buildMarkdownComponents({ highlight }: BuildComponentsOptions = {}): Components {
  const PreServer = async function Pre({ node, children }: { node?: unknown; children?: React.ReactNode }) {
    const info = codeInfo(node as HastLike | undefined, children);
    const lines = highlight ? await highlight(info.code, info.language) : undefined;
    return <CodeBlock code={info.code} language={info.language} filename={info.filename} lines={lines} />;
  };
  const PreClient = function Pre({ node, children }: { node?: unknown; children?: React.ReactNode }) {
    const info = codeInfo(node as HastLike | undefined, children);
    return <CodeBlock code={info.code} language={info.language} filename={info.filename} />;
  };

  return {
    pre: (highlight ? PreServer : PreClient) as Components["pre"],
    h1: headingFactory("h1"),
    h2: headingFactory("h2"),
    h3: headingFactory("h3"),
    h4: headingFactory("h4"),
    h5: headingFactory("h5"),
    h6: headingFactory("h6"),
    a({ node: _node, href, children, className, ...props }) {
      void _node;
      const external = isExternal(href);
      return (
        <a
          href={href}
          className={className}
          {...props}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
          {external ? <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span> : null}
        </a>
      );
    },
    img({ node: _node, src, alt, ...props }) {
      void _node;
      if (typeof src !== "string" || !src) return null;
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" {...props} />;
    },
    table({ node: _node, children, ...props }) {
      void _node;
      return (
        <div className="oa-table-wrap" tabIndex={0} role="region" aria-label="Tableau (défilement horizontal possible)">
          <table {...props}>{children}</table>
        </div>
      );
    },
    input({ node: _node, type, checked, ...props }) {
      void _node;
      if (type === "checkbox") {
        return <input type="checkbox" checked={!!checked} readOnly disabled aria-label={checked ? "Tâche terminée" : "Tâche à faire"} className={cn("oa-task")} />;
      }
      return <input type={type} {...props} />;
    },
  };
}
