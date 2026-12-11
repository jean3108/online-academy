"use client";
import * as React from "react";
import { CodeBlock } from "@/components/markdown/code-block";
import { MarkdownClient } from "@/components/markdown/markdown-client";
import type { Block } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { cn } from "@/lib/utils";
import { renderBlocks, type BlockImpl } from "./block-views";

const impl: BlockImpl = { Md: MarkdownClient, Code: CodeBlock };

/** Même rendu que `BlockRenderer`, utilisable dans un composant client (aperçu en direct de l'éditeur enseignant). */
export function BlockRendererClient({ blocks, context, className }: { blocks: readonly Block[]; context: LessonRenderContext; className?: string }) {
  return <div className={cn("oa-lesson space-y-8", className)}>{renderBlocks(blocks, context, impl)}</div>;
}
