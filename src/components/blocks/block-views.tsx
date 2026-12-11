/**
 * Rendu commun des blocs de leçon, partagé par `BlockRenderer` (serveur) et `BlockRendererClient` (aperçus dans les
 * éditeurs). Module neutre : le Markdown et le code statique sont injectés (versions serveur ou navigateur).
 */
import * as React from "react";
import { Exercise } from "@/components/playground/exercise";
import { Playground } from "@/components/playground/playground";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import type { Block } from "@/lib/blocks/types";
import type { LessonRenderContext } from "@/lib/learning/types";
import { EmbedBlock } from "./embed-block";
import { FillBlock } from "./fill-block";
import { FlashcardsBlock } from "./flashcards-block";
import { ImageBlock } from "./image-block";
import { MatchBlock } from "./match-block";
import { MermaidBlock } from "./mermaid-block";
import { ParsonsBlock } from "./parsons-block";
import { AccordionBlock, Callout, FileBlock } from "./static-blocks";
import { VideoBlock } from "./video-block";

export interface BlockImpl {
  Md: React.ComponentType<{ children: string; inline?: boolean; className?: string }>;
  Code: React.ComponentType<{ code: string; language?: string; filename?: string }>;
}

const RUNNABLE = new Set(["python", "javascript", "sql", "html"]);
const LANG_ALIASES: Record<string, "python" | "javascript" | "sql" | "html"> = { py: "python", js: "javascript", python: "python", javascript: "javascript", sql: "sql", html: "html" };

function BlockView({ block, context, impl }: { block: Block; context: LessonRenderContext; impl: BlockImpl }) {
  const { Md, Code } = impl;
  switch (block.type) {
    case "markdown":
      return <Md>{block.md}</Md>;
    case "callout":
      return (
        <Callout variant={block.variant} title={block.title}>
          <Md>{block.md}</Md>
        </Callout>
      );
    case "code": {
      const lang = LANG_ALIASES[block.language.toLowerCase()];
      if (block.runnable && lang && RUNNABLE.has(lang)) return <Playground language={lang} code={block.code} setup={block.setup} filename={block.filename} />;
      return <Code code={block.code} language={block.language} filename={block.filename} />;
    }
    case "video":
      return <VideoBlock url={block.url} title={block.title} />;
    case "image":
      return <ImageBlock src={block.src} alt={block.alt} caption={block.caption ? <Md inline>{block.caption}</Md> : undefined} />;
    case "quiz": {
      const quiz = context.quizzes[block.quizId];
      if (!quiz)
        return (
          <p role="note" className="rounded-lg border border-dashed border-border-strong bg-subtle p-4 text-sm text-muted">
            Ce quiz n&apos;est pas disponible pour le moment.
          </p>
        );
      return <QuizPlayer quiz={quiz} context={context} />;
    }
    case "exercise":
      return <Exercise block={block} context={context} state={context.exercises[block.id]} instructions={<Md>{block.instructions}</Md>} />;
    case "flashcards":
      return <FlashcardsBlock block={block} context={context} />;
    case "mermaid":
      return <MermaidBlock code={block.code} caption={block.caption} />;
    case "embed":
      return <EmbedBlock url={block.url} height={block.height} title={block.title} />;
    case "file":
      return <FileBlock url={block.url} name={block.name} description={block.description} />;
    case "accordion":
      return <AccordionBlock items={block.items.map((it) => ({ title: it.title, body: <Md>{it.md}</Md> }))} />;
    case "parsons":
      return <ParsonsBlock block={block} context={context} solved={context.exercises[block.id]?.solved} instructions={block.instructions ? <Md>{block.instructions}</Md> : undefined} />;
    case "match":
      return <MatchBlock block={block} context={context} solved={context.exercises[block.id]?.solved} instructions={block.instructions ? <Md>{block.instructions}</Md> : undefined} />;
    case "fill":
      return <FillBlock block={block} context={context} solved={context.exercises[block.id]?.solved} instructions={block.instructions ? <Md>{block.instructions}</Md> : undefined} />;
    case "divider":
      return <hr className="my-2 border-border" />;
    default:
      return null;
  }
}

export function renderBlocks(blocks: readonly Block[], context: LessonRenderContext, impl: BlockImpl): React.ReactNode {
  return blocks.map((block) => (
    <div key={block.id} id={`bloc-${block.id}`} data-block-type={block.type} className="oa-block scroll-mt-20">
      <BlockView block={block} context={context} impl={impl} />
    </div>
  ));
}
