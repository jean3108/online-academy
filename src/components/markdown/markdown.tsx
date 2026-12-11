import { MarkdownAsync } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import "katex/dist/katex.min.css";
import "./prose.css";
import { highlightCode } from "@/lib/highlight";
import { cn } from "@/lib/utils";
import { buildMarkdownComponents } from "./components";

const components = buildMarkdownComponents({ highlight: highlightCode });

export interface MarkdownProps {
  /** Source Markdown. Le HTML brut n'est JAMAIS interprété. */
  children: string;
  className?: string;
  /** Rendu en ligne (sans marges de paragraphe), pour les libellés de choix de quiz. */
  inline?: boolean;
}

/** Rendu Markdown côté serveur : GFM, maths KaTeX, code coloré (Shiki), ancres de titres. */
export async function Markdown({ children, className, inline }: MarkdownProps) {
  return (
    <div className={cn("oa-prose", inline && "oa-prose-inline", className)}>
      <MarkdownAsync
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeSlug, [rehypeKatex, { throwOnError: false, strict: "ignore" }]]}
        components={components}
      >
        {children}
      </MarkdownAsync>
    </div>
  );
}
