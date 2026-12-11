import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { generateObject, getProviderInfo, streamText } from "@/lib/ai/providers";
import { generateQuestions } from "@/lib/ai/quiz-gen";
import { AiError } from "@/lib/ai/types";

const compat = { id: "openai-compatible", label: "x", model: "m", real: true } as const;

function chatResponse(content: string) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), { status: 200 });
}

describe("choix du fournisseur", () => {
  it("hors-ligne sans clé, Anthropic avec clé, compatible OpenAI avec URL + modèle", () => {
    expect(getProviderInfo({} as NodeJS.ProcessEnv)).toMatchObject({ id: "offline", real: false });
    expect(getProviderInfo({ ANTHROPIC_API_KEY: "k" } as unknown as NodeJS.ProcessEnv)).toMatchObject({ id: "anthropic", model: "claude-opus-5-5" });
    expect(getProviderInfo({ ANTHROPIC_API_KEY: "k", AI_MODEL: "claude-sonnet-5-5" } as unknown as NodeJS.ProcessEnv).model).toBe("claude-sonnet-5-5");
    expect(getProviderInfo({ AI_BASE_URL: "https://x/v1", AI_MODEL: "mistral" } as unknown as NodeJS.ProcessEnv)).toMatchObject({ id: "openai-compatible" });
    expect(getProviderInfo({ ANTHROPIC_API_KEY: "k", AI_PROVIDER: "offline" } as unknown as NodeJS.ProcessEnv).real).toBe(false);
  });
});

describe("fournisseur compatible OpenAI (fetch simulé)", () => {
  beforeEach(() => {
    process.env.AI_BASE_URL = "https://api.example.test/v1/";
    process.env.AI_API_KEY = "secret";
  });
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.AI_BASE_URL;
    delete process.env.AI_API_KEY;
  });

  it("relance le modèle avec l'erreur quand le JSON est invalide, puis renvoie l'objet validé", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(chatResponse("désolé, pas de JSON")).mockResolvedValueOnce(chatResponse('```json\n{"n": 4}\n```'));
    const res = await generateObject({ system: "s", messages: [{ role: "user", content: "u" }], schema: z.object({ n: z.number() }), provider: compat });
    expect(res.object).toEqual({ n: 4 });
    expect(res.usage).toEqual({ inputTokens: 20, outputTokens: 10 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const second = JSON.parse((fetchMock.mock.calls[1]![1] as RequestInit).body as string) as { messages: { content: string }[] };
    expect(second.messages.at(-1)!.content).toContain("invalide");
    expect(((fetchMock.mock.calls[0]![1] as RequestInit).headers as Record<string, string>).authorization).toBe("Bearer secret");
    expect(fetchMock.mock.calls[0]![0]).toBe("https://api.example.test/v1/chat/completions");
  });

  it("abandonne proprement après les réparations", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => chatResponse("rien"));
    await expect(generateObject({ system: "s", messages: [{ role: "user", content: "u" }], schema: z.object({ n: z.number() }), provider: compat, maxRepairs: 1 })).rejects.toBeInstanceOf(AiError);
  });

  it("n'expose jamais la clé dans les erreurs", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope secret", { status: 401 }));
    await expect(generateObject({ system: "s", messages: [], schema: z.object({}), provider: compat })).rejects.toThrow(/erreur \(401\)/);
  });

  it("lit un flux SSE", async () => {
    const sse = ['data: {"choices":[{"delta":{"content":"Bon"}}]}', 'data: {"choices":[{"delta":{"content":"jour"}}]}', 'data: {"choices":[],"usage":{"prompt_tokens":3,"completion_tokens":2}}', "data: [DONE]", ""].join("\n\n");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(sse, { status: 200 }));
    let usage = { inputTokens: 0, outputTokens: 0 };
    let out = "";
    for await (const p of streamText({ system: "s", messages: [{ role: "user", content: "u" }], provider: compat, onUsage: (u) => (usage = u) })) out += p;
    expect(out).toBe("Bonjour");
    expect(usage).toEqual({ inputTokens: 3, outputTokens: 2 });
  });

  it("generateQuestions écarte les questions invalides et les doublons de l'énoncé à éviter", async () => {
    const good = { type: "single", prompt: "Q1 ?", choices: [{ text: "a", correct: true }, { text: "b" }] };
    const twoCorrect = { type: "single", prompt: "Q2 ?", choices: [{ text: "a", correct: true }, { text: "b", correct: true }] };
    const dup = { type: "truefalse", prompt: "Déjà vue", answer: true };
    vi.spyOn(globalThis, "fetch").mockResolvedValue(chatResponse(JSON.stringify({ questions: [good, twoCorrect, dup] })));
    const r = await generateQuestions({
      lessons: [{ id: "l", title: "L", blocks: [{ id: "1", type: "markdown", md: "Du contenu." }] }],
      params: { count: 3, types: ["single"], mix: { facile: 1, moyen: 1, difficile: 1 }, level: "comprehension" },
      avoid: ["déjà vue"],
      seed: "s",
      provider: compat,
    });
    expect(r.questions).toHaveLength(1);
    expect(r.questions[0]!.prompt).toBe("Q1 ?");
    expect(r.notes.join(" ")).toContain("invalide");
  });
});
