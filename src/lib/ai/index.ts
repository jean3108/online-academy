/**
 * Couche IA (serveur uniquement). Point d'entrée pour les autres chantiers.
 *
 * - `getProviderInfo()` / `isRealAiAvailable()` : fournisseur actif (Anthropic, compatible OpenAI, ou mode démonstration).
 * - `generateObject({ system, messages, schema, maxTokens })` : sortie JSON validée par zod (avec relance de réparation).
 * - `streamText({ system, messages })` : flux de texte.
 * - `generateQuestions(...)` / `refineQuestion(...)` : questions de quiz validées (IA ou hors-ligne).
 * - `assertQuota(user, provider)` / `getQuota(user)` / `logGeneration(...)` : quotas quotidiens et journal `ai_generations`.
 */
export { getProviderInfo, isRealAiAvailable, generateObject, streamText, DEFAULT_ANTHROPIC_MODEL } from "./providers";
export { generateQuestions, refineQuestion, REFINE_LABELS } from "./quiz-gen";
export { generateOfflineQuestions } from "./offline";
export { assertQuota, getQuota, getAiSettings, logGeneration, DEFAULT_DAILY_LIMITS } from "./usage";
export { checkQuestion, normalizeQuestion } from "./validate";
export { extractJson, parseWithSchema } from "./json";
export { blocksToText, lessonsToPrompt, loadSourceLessons } from "./context";
export { AiError, LEVEL_LABELS } from "./types";
export type { ChatMessage, ProviderInfo, QuestionGenParams, SourceSpec, SourceLesson, TokenUsage } from "./types";
