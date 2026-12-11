/** Types partagés de la couche IA (importable côté serveur uniquement pour la plupart des modules). */
import type { Block } from "@/lib/blocks/types";
import type { QuestionType, QuizQuestion } from "@/lib/quiz/types";

export type ChatRole = "user" | "assistant";
export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export type ProviderId = "anthropic" | "openai-compatible" | "offline";

export interface ProviderInfo {
  id: ProviderId;
  /** Libellé affichable (sans secret). */
  label: string;
  model: string | null;
  /** Vrai si un vrai modèle de langage répond (faux pour le mode démonstration). */
  real: boolean;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface GenerateObjectResult<T> {
  object: T;
  usage: TokenUsage;
  provider: ProviderInfo;
}

export type Level = "memorisation" | "comprehension" | "application";
export const LEVEL_LABELS: Record<Level, string> = {
  memorisation: "Mémorisation",
  comprehension: "Compréhension",
  application: "Application",
};

export interface DifficultyMix {
  facile: number;
  moyen: number;
  difficile: number;
}

/** Paramètres de génération de questions (assistant enseignant et quiz à la volée). */
export interface QuestionGenParams {
  count: number;
  types: QuestionType[];
  mix: DifficultyMix;
  level: Level;
  /** Consigne libre de l'enseignant (ou itération globale). */
  instruction?: string;
}

export type SourceSpec =
  | { kind: "course" }
  | { kind: "module"; moduleId: string }
  | { kind: "lessons"; lessonIds: string[] }
  | { kind: "text"; text: string };

/** Une proposition de l'IA : une question + métadonnées d'affichage. */
export interface Proposal {
  /** Identifiant stable de la proposition côté interface. */
  pid: string;
  question: QuizQuestion;
  status: "pending" | "accepted" | "rejected";
}

export class AiError extends Error {
  constructor(
    message: string,
    public readonly code: "quota" | "provider" | "invalid" | "forbidden" | "unsupported" | "empty" = "provider",
  ) {
    super(message);
    this.name = "AiError";
  }
}

/** Leçon fournie comme matière à la génération. */
export interface SourceLesson {
  id: string;
  title: string;
  moduleTitle?: string;
  blocks: Block[];
}
