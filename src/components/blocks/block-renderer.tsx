import * as React from "react";
import { CodeBlock } from "@/components/markdown/code-block";
import { Markdown } from "@/components/markdown/markdown";
import { highlightCode } from "@/lib/highlight";
import type { Block } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { cn } from "@/lib/utils";
import { renderBlocks, type BlockImpl } from "./block-views";

async function ServerCode({ code, language, filename }: { code: string; language?: string; filename?: string }) {
  const lines = await highlightCode(code, language);
  return <CodeBlock code={code} language={language} filename={filename} lines={lines} />;
}

const impl: BlockImpl = { Md: Markdown, Code: ServerCode };

export interface BlockRendererProps {
  blocks: readonly Block[];
  context: LessonRenderContext;
  className?: string;
}

/**
 * Rend une leçon (liste de blocs). Composant serveur : Markdown et code sont colorés côté serveur ;
 * les blocs interactifs (quiz, exercices, jeux, cartes…) sont des îlots client hydratés.
 * Pour une prévisualisation dans un composant client, utiliser `BlockRendererClient`.
 */
export function BlockRenderer({ blocks, context, className }: BlockRendererProps) {
  return <div className={cn("oa-lesson space-y-8", className)}>{renderBlocks(blocks, context, impl)}</div>;
}
