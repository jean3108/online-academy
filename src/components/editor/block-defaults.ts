import { newId } from "@/lib/ids";
import { BLOCK_LABELS, type Block, type BlockType } from "@/lib/blocks/types";

/** Nouveau bloc avec des valeurs par défaut valides pour `blocksSchema`. */
export function createBlock(type: BlockType): Block {
  const id = newId();
  switch (type) {
    case "markdown":
      return { id, type, md: "" };
    case "callout":
      return { id, type, variant: "info", title: "", md: "" };
    case "code":
      return { id, type, language: "python", code: "", runnable: false };
    case "video":
      return { id, type, url: "", title: "" };
    case "image":
      return { id, type, src: "", alt: "", caption: "" };
    case "quiz":
      return { id, type, quizId: "" };
    case "exercise":
      return { id, type, title: "Exercice", language: "python", instructions: "", starter: "", solution: "", tests: "", hints: [] };
    case "flashcards":
      return { id, type, title: "", cards: [{ front: "", back: "" }] };
    case "mermaid":
      return { id, type, code: "flowchart LR\n  A[Début] --> B[Fin]", caption: "" };
    case "embed":
      return { id, type, url: "", title: "" };
    case "file":
      return { id, type, url: "", name: "", description: "" };
    case "accordion":
      return { id, type, items: [{ title: "", md: "" }] };
    case "parsons":
      return { id, type, title: "", instructions: "", language: "python", lines: ["", ""], distractors: [] };
    case "match":
      return { id, type, title: "", instructions: "", pairs: [["", ""], ["", ""]] };
    case "fill":
      return { id, type, title: "", instructions: "", text: "", code: false };
    case "divider":
      return { id, type };
  }
}

/** Copie d'un bloc avec de nouveaux identifiants (sans partager de références). */
export function cloneBlock(block: Block): Block {
  return { ...(JSON.parse(JSON.stringify(block)) as Block), id: newId() };
}

export const BLOCK_GROUPS: { title: string; types: BlockType[] }[] = [
  { title: "Contenu", types: ["markdown", "callout", "code", "image", "video", "mermaid", "embed", "file", "accordion", "divider"] },
  { title: "Évaluation", types: ["quiz", "exercise", "flashcards"] },
  { title: "Jeux", types: ["parsons", "match", "fill"] },
];

export const BLOCK_HINTS: Record<BlockType, string> = {
  markdown: "Texte riche, listes, tableaux, formules",
  callout: "Astuce, attention, définition…",
  code: "Extrait de code, exécutable ou non",
  video: "YouTube, Vimeo, PeerTube ou fichier",
  image: "Illustration avec texte alternatif",
  quiz: "Quiz du cours (questions auto-corrigées)",
  exercise: "Exercice de code avec tests",
  flashcards: "Cartes recto/verso à réviser",
  mermaid: "Schéma, flux, diagramme de classes",
  embed: "CodePen, StackBlitz, etc.",
  file: "Document à télécharger",
  accordion: "Sections qui se déplient",
  parsons: "Remettre des lignes de code dans l'ordre",
  match: "Associer des paires",
  fill: "Texte ou code à trous",
  divider: "Ligne de séparation",
};

export { BLOCK_LABELS };

const BLANK = (s: string | undefined) => !s || !s.trim();

/** Problèmes de complétude d'un bloc (affichés dans l'éditeur ; n'empêchent pas l'enregistrement). */
export function blockWarnings(b: Block): string[] {
  switch (b.type) {
    case "markdown":
      return BLANK(b.md) ? ["Le texte est vide."] : [];
    case "callout":
      return BLANK(b.md) ? ["Le contenu de l'encadré est vide."] : [];
    case "code":
      return BLANK(b.code) ? ["Le code est vide."] : [];
    case "video":
      return BLANK(b.url) ? ["Renseignez l'adresse de la vidéo."] : [];
    case "image":
      return [...(BLANK(b.src) ? ["Renseignez l'adresse de l'image."] : []), ...(BLANK(b.alt) ? ["Ajoutez un texte alternatif (accessibilité)."] : [])];
    case "quiz":
      return BLANK(b.quizId) ? ["Choisissez ou créez un quiz."] : [];
    case "exercise":
      return [...(BLANK(b.instructions) ? ["L'énoncé est vide."] : []), ...(b.language !== "html" && BLANK(b.tests) ? ["Aucun test : l'exercice ne sera pas auto-corrigé."] : [])];
    case "flashcards":
      return b.cards.some((c) => BLANK(c.front) || BLANK(c.back)) ? ["Une carte a un recto ou un verso vide."] : [];
    case "mermaid":
      return BLANK(b.code) ? ["Le diagramme est vide."] : [];
    case "embed":
      return BLANK(b.url) ? ["Renseignez l'adresse du contenu intégré."] : [];
    case "file":
      return [...(BLANK(b.url) ? ["Renseignez l'adresse du fichier."] : []), ...(BLANK(b.name) ? ["Donnez un nom au fichier."] : [])];
    case "accordion":
      return b.items.some((i) => BLANK(i.title) || BLANK(i.md)) ? ["Une section a un titre ou un contenu vide."] : [];
    case "parsons":
      return b.lines.filter((l) => !BLANK(l)).length < 2 ? ["Il faut au moins 2 lignes de code."] : [];
    case "match":
      return b.pairs.some((p) => BLANK(p[0]) || BLANK(p[1])) ? ["Une paire est incomplète."] : [];
    case "fill":
      return !/\{\{.+?\}\}/.test(b.text) ? ["Aucun trou : entourez les réponses de {{ }}."] : [];
    default:
      return [];
  }
}
