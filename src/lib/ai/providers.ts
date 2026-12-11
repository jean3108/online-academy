/**
 * Fournisseurs de modèles de langage. Serveur uniquement : les clés ne quittent jamais ce module.
 *
 * - Anthropic (défaut dès que ANTHROPIC_API_KEY est défini ; modèle AI_MODEL ou `claude-opus-5-5`) ;
 * - compatible OpenAI (AI_BASE_URL + AI_MODEL, AI_API_KEY facultative) par simple `fetch` ;
 * - hors-ligne (aucune clé) : pas de modèle, voir `offline.ts`.
 * AI_PROVIDER=offline|anthropic|openai force le choix.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import { parseWithSchema } from "./json";
import { AiError, type ChatMessage, type GenerateObjectResult, type ProviderInfo, type TokenUsage } from "./types";

export const DEFAULT_ANTHROPIC_MODEL = "claude-opus-5-5";
const REQUEST_TIMEOUT_MS = 90_000;

export function getProviderInfo(env: NodeJS.ProcessEnv = process.env): ProviderInfo {
  const forced = env.AI_PROVIDER?.trim().toLowerCase();
  if (forced === "offline") return { id: "offline", label: "Mode démonstration (sans IA)", model: null, real: false };
  const hasAnthropic = Boolean(env.ANTHROPIC_API_KEY?.trim());
  const hasCompat = Boolean(env.AI_BASE_URL?.trim() && env.AI_MODEL?.trim());
  if ((forced === "anthropic" || !forced || forced === "") && hasAnthropic) {
    const model = env.AI_MODEL?.trim() || DEFAULT_ANTHROPIC_MODEL;
    return { id: "anthropic", label: "Claude (Anthropic)", model, real: true };
  }
  if ((forced === "openai" || forced === "openai-compatible" || !forced) && hasCompat) {
    return { id: "openai-compatible", label: "IA (API compatible OpenAI)", model: env.AI_MODEL!.trim(), real: true };
  }
  if (!forced && hasAnthropic) return { id: "anthropic", label: "Claude (Anthropic)", model: DEFAULT_ANTHROPIC_MODEL, real: true };
  return { id: "offline", label: "Mode démonstration (sans IA)", model: null, real: false };
}

export function isRealAiAvailable(): boolean {
  return getProviderInfo().real;
}

interface RawCompletion {
  text: string;
  usage: TokenUsage;
}

let anthropicClient: Anthropic | null = null;
function anthropic(): Anthropic {
  anthropicClient ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: REQUEST_TIMEOUT_MS, maxRetries: 2 });
  return anthropicClient;
}

function compatEndpoint(): { url: string; headers: Record<string, string> } {
  const base = process.env.AI_BASE_URL!.trim().replace(/\/+$/, "");
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (process.env.AI_API_KEY?.trim()) headers.authorization = `Bearer ${process.env.AI_API_KEY.trim()}`;
  return { url: `${base}/chat/completions`, headers };
}

/** Message d'erreur présentable (sans fuite de clé ni de détail interne). */
function toAiError(e: unknown): AiError {
  if (e instanceof AiError) return e;
  if (e instanceof Anthropic.RateLimitError) return new AiError("Le service d'IA est momentanément saturé. Réessayez dans une minute.");
  if (e instanceof Anthropic.AuthenticationError) return new AiError("La clé du fournisseur d'IA est refusée. Contactez l'administrateur du site.");
  if (e instanceof Anthropic.APIError) return new AiError(`Le fournisseur d'IA a répondu par une erreur (${e.status ?? "réseau"}). Réessayez plus tard.`);
  if (e instanceof Error && e.name === "TimeoutError") return new AiError("Le fournisseur d'IA a mis trop de temps à répondre. Réessayez.");
  return new AiError("Impossible de joindre le fournisseur d'IA. Réessayez plus tard.");
}

async function completeAnthropic(system: string, messages: ChatMessage[], maxTokens: number, model: string): Promise<RawCompletion> {
  try {
    const res = await anthropic().messages.create({
      model,
      max_tokens: maxTokens,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      output_config: { effort: "low" },
    });
    if (res.stop_reason === "refusal") throw new AiError("Le modèle a refusé de répondre à cette demande. Reformulez-la.");
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    return { text, usage: { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens } };
  } catch (e) {
    throw toAiError(e);
  }
}

async function completeCompat(system: string, messages: ChatMessage[], maxTokens: number, model: string): Promise<RawCompletion> {
  const { url, headers } = compatEndpoint();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: "system", content: system }, ...messages] }),
    });
    if (!res.ok) throw new AiError(`Le fournisseur d'IA a répondu par une erreur (${res.status}).`);
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    return {
      text: json.choices?.[0]?.message?.content ?? "",
      usage: { inputTokens: json.usage?.prompt_tokens ?? 0, outputTokens: json.usage?.completion_tokens ?? 0 },
    };
  } catch (e) {
    throw toAiError(e);
  }
}

async function complete(system: string, messages: ChatMessage[], maxTokens: number, provider: ProviderInfo): Promise<RawCompletion> {
  if (provider.id === "anthropic") return completeAnthropic(system, messages, maxTokens, provider.model!);
  if (provider.id === "openai-compatible") return completeCompat(system, messages, maxTokens, provider.model!);
  throw new AiError("Aucun fournisseur d'IA n'est configuré.", "unsupported");
}

const JSON_RULES =
  "\n\nFORMAT DE SORTIE : réponds UNIQUEMENT par un objet JSON valide (aucun texte avant ou après, pas de Markdown autour du JSON).";

/**
 * Génère un objet validé par un schéma zod. En cas de JSON invalide ou non conforme, relance le modèle
 * (jusqu'à `maxRepairs` fois) en lui renvoyant l'erreur précise.
 */
export async function generateObject<T>(opts: {
  system: string;
  messages: ChatMessage[];
  schema: z.ZodType<T>;
  maxTokens?: number;
  maxRepairs?: number;
  provider?: ProviderInfo;
}): Promise<GenerateObjectResult<T>> {
  const provider = opts.provider ?? getProviderInfo();
  const maxTokens = opts.maxTokens ?? 8000;
  const repairs = opts.maxRepairs ?? 2;
  const system = opts.system + JSON_RULES;
  const convo: ChatMessage[] = [...opts.messages];
  const usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };
  let lastError = "";
  for (let attempt = 0; attempt <= repairs; attempt++) {
    const raw = await complete(system, convo, maxTokens, provider);
    usage.inputTokens += raw.usage.inputTokens;
    usage.outputTokens += raw.usage.outputTokens;
    const parsed = parseWithSchema(raw.text, opts.schema);
    if (parsed.ok) return { object: parsed.value, usage, provider };
    lastError = parsed.error;
    convo.push({ role: "assistant", content: raw.text.slice(0, 6000) || "(réponse vide)" });
    convo.push({ role: "user", content: `Ta réponse est invalide : ${parsed.error}\nRenvoie l'objet JSON complet et corrigé, rien d'autre.` });
  }
  throw new AiError(`Le modèle n'a pas produit de réponse exploitable. ${lastError}`, "invalid");
}

/** Flux de texte (tuteur). Appelle `onUsage` en fin de flux. */
export async function* streamText(opts: {
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  signal?: AbortSignal;
  onUsage?: (u: TokenUsage) => void;
  provider?: ProviderInfo;
}): AsyncGenerator<string, void, void> {
  const provider = opts.provider ?? getProviderInfo();
  const maxTokens = opts.maxTokens ?? 1500;
  if (provider.id === "anthropic") {
    try {
      const stream = anthropic().messages.stream(
        {
          model: provider.model!,
          max_tokens: maxTokens,
          system: opts.system,
          messages: opts.messages.map((m) => ({ role: m.role, content: m.content })),
          output_config: { effort: "low" },
        },
        { signal: opts.signal },
      );
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") yield ev.delta.text;
      }
      const final = await stream.finalMessage();
      opts.onUsage?.({ inputTokens: final.usage.input_tokens, outputTokens: final.usage.output_tokens });
    } catch (e) {
      throw toAiError(e);
    }
    return;
  }
  if (provider.id === "openai-compatible") {
    const { url, headers } = compatEndpoint();
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers,
        signal: opts.signal,
        body: JSON.stringify({
          model: provider.model,
          max_tokens: maxTokens,
          stream: true,
          stream_options: { include_usage: true },
          messages: [{ role: "system", content: opts.system }, ...opts.messages],
        }),
      });
    } catch (e) {
      throw toAiError(e);
    }
    if (!res.ok || !res.body) throw new AiError(`Le fournisseur d'IA a répondu par une erreur (${res.status}).`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    const usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const json = JSON.parse(data) as {
            choices?: { delta?: { content?: string } }[];
            usage?: { prompt_tokens?: number; completion_tokens?: number } | null;
          };
          const piece = json.choices?.[0]?.delta?.content;
          if (piece) yield piece;
          if (json.usage) {
            usage.inputTokens = json.usage.prompt_tokens ?? usage.inputTokens;
            usage.outputTokens = json.usage.completion_tokens ?? usage.outputTokens;
          }
        } catch {
          /* ligne SSE partielle ou non JSON : ignorée */
        }
      }
    }
    opts.onUsage?.(usage);
    return;
  }
  throw new AiError("Aucun fournisseur d'IA n'est configuré.", "unsupported");
}
