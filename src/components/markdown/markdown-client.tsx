"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import "katex/dist/katex.min.css";
import "./prose.css";
import { cn } from "@/lib/utils";
import { buildMarkdownComponents } from "./components";
import type { MarkdownProps } from "./markdown";

const components = buildMarkdownComponents();

/** Rendu Markdown côté navigateur (aperçus en direct, formulaires) — visuellement identique à `Markdown`. */
export function MarkdownClient({ children, className, inline }: MarkdownProps) {
  return (
    <div className={cn("oa-prose", inline && "oa-prose-inline", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeSlug, [rehypeKatex, { throwOnError: false, strict: "ignore" }]]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
