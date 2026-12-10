/**
 * Blocs de contenu d'une leçon. Une leçon = liste ordonnée de blocs (colonne JSON `lessons.blocks`).
 * Ce fichier est le CONTRAT partagé entre : l'import de contenu (content/ → DB), le rendu côté étudiant,
 * et l'éditeur côté enseignant. Tout nouveau type de bloc doit être ajouté ici (type + schéma zod).
 */
import { z } from "zod";

const base = { id: z.string().min(1) };

export const calloutVariants = ["info", "tip", "warning", "danger", "success", "definition", "example", "remember"] as const;
export const runnableLanguages = ["python", "javascript", "sql", "html"] as const;

/** Texte riche en Markdown (GFM + maths KaTeX `$...$` + blocs de code colorés). */
export const markdownBlock = z.object({ ...base, type: z.literal("markdown"), md: z.string() });

/** Encadré pédagogique (astuce, attention, définition, à retenir…). */
export const calloutBlock = z.object({
  ...base,
  type: z.literal("callout"),
  variant: z.enum(calloutVariants).default("info"),
  title: z.string().optional(),
  md: z.string(),
});

/** Bloc de code. `runnable: true` → bac à sable exécutable dans le navigateur (Python/JS/SQL/HTML). */
export const codeBlock = z.object({
  ...base,
  type: z.literal("code"),
  language: z.string().default("text"),
  code: z.string(),
  filename: z.string().optional(),
  runnable: z.boolean().optional(),
  /** Pour SQL : script d'initialisation du schéma/données exécuté avant le code de l'étudiant. */
  setup: z.string().optional(),
});

export const videoBlock = z.object({
  ...base,
  type: z.literal("video"),
  /** URL YouTube / Vimeo / PeerTube ou fichier .mp4. */
  url: z.string(),
  title: z.string().optional(),
});

export const imageBlock = z.object({
  ...base,
  type: z.literal("image"),
  src: z.string(),
  alt: z.string().default(""),
  caption: z.string().optional(),
});

/** Référence vers un quiz de la table `quizzes`. */
export const quizBlock = z.object({ ...base, type: z.literal("quiz"), quizId: z.string() });

/** Exercice de code auto-corrigé dans le navigateur. */
export const exerciseBlock = z.object({
  ...base,
  type: z.literal("exercise"),
  title: z.string(),
  language: z.enum(runnableLanguages),
  /** Énoncé en Markdown. */
  instructions: z.string(),
  starter: z.string().default(""),
  solution: z.string().optional(),
  /**
   * Tests exécutés après le code de l'étudiant.
   * - python : instructions `assert ...` ; - javascript : code levant une exception en cas d'échec ;
   * - sql : requête de référence dont le résultat doit être identique ; - html : non testé (auto-évaluation).
   */
  tests: z.string().optional(),
  setup: z.string().optional(),
  hints: z.array(z.string()).default([]),
});

/** Cartes mémoire (répétition espacée). */
export const flashcardsBlock = z.object({
  ...base,
  type: z.literal("flashcards"),
  title: z.string().optional(),
  cards: z.array(z.object({ front: z.string(), back: z.string() })).min(1),
});

/** Diagramme Mermaid. */
export const mermaidBlock = z.object({ ...base, type: z.literal("mermaid"), code: z.string(), caption: z.string().optional() });

/** Contenu externe en iframe (CodePen, StackBlitz, YouTube…). */
export const embedBlock = z.object({ ...base, type: z.literal("embed"), url: z.string(), height: z.number().optional(), title: z.string().optional() });

export const fileBlock = z.object({ ...base, type: z.literal("file"), url: z.string(), name: z.string(), description: z.string().optional() });

/** Sections repliables (« Voir la solution », « Pour aller plus loin »…). */
export const accordionBlock = z.object({
  ...base,
  type: z.literal("accordion"),
  items: z.array(z.object({ title: z.string(), md: z.string() })).min(1),
});

/** Mini-jeu : remettre des lignes de code dans l'ordre (problème de Parsons). */
export const parsonsBlock = z.object({
  ...base,
  type: z.literal("parsons"),
  title: z.string().optional(),
  instructions: z.string().optional(),
  language: z.string().default("python"),
  /** Lignes dans le BON ordre (l'indentation fait partie de la ligne). Le rendu les mélange. */
  lines: z.array(z.string()).min(2),
  /** Lignes pièges à ne pas utiliser. */
  distractors: z.array(z.string()).default([]),
});

/** Mini-jeu : associer des paires (terme ↔ définition). */
export const matchBlock = z.object({
  ...base,
  type: z.literal("match"),
  title: z.string().optional(),
  instructions: z.string().optional(),
  pairs: z.array(z.tuple([z.string(), z.string()])).min(2),
});

/** Mini-jeu : texte à trous. Les trous sont notés `{{réponse}}` (variantes acceptées : `{{a|b}}`). */
export const fillBlock = z.object({
  ...base,
  type: z.literal("fill"),
  title: z.string().optional(),
  instructions: z.string().optional(),
  text: z.string(),
  /** Si vrai, le texte est affiché en police à chasse fixe (code à trous). */
  code: z.boolean().optional(),
  language: z.string().optional(),
});

export const dividerBlock = z.object({ ...base, type: z.literal("divider") });

export const blockSchema = z.discriminatedUnion("type", [
  markdownBlock,
  calloutBlock,
  codeBlock,
  videoBlock,
  imageBlock,
  quizBlock,
  exerciseBlock,
  flashcardsBlock,
  mermaidBlock,
  embedBlock,
  fileBlock,
  accordionBlock,
  parsonsBlock,
  matchBlock,
  fillBlock,
  dividerBlock,
]);

export const blocksSchema = z.array(blockSchema);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

export const BLOCK_LABELS: Record<BlockType, string> = {
  markdown: "Texte",
  callout: "Encadré",
  code: "Code",
  video: "Vidéo",
  image: "Image",
  quiz: "Quiz",
  exercise: "Exercice de code",
  flashcards: "Cartes mémoire",
  mermaid: "Diagramme",
  embed: "Contenu intégré",
  file: "Fichier",
  accordion: "Sections repliables",
  parsons: "Jeu : remettre dans l'ordre",
  match: "Jeu : associer les paires",
  fill: "Jeu : texte à trous",
  divider: "Séparateur",
};
