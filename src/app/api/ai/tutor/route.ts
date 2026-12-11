/**
 * POST /api/ai/tutor — réponses du tuteur IA en streaming (texte brut UTF-8).
 * Corps : { courseId, lessonId, messages: [{ role: "user" | "assistant", content }] } (le dernier message est celui de l'étudiant).
 * Sécurité : connexion obligatoire, accès à la leçon vérifié, quota quotidien, aucune clé exposée.
 */
import { z } from "zod";
import { getProviderInfo, streamText } from "@/lib/ai/providers";
import { resolveTutorAccess } from "@/lib/ai/tutor";
import { AiError } from "@/lib/ai/types";
import { assertQuota, getAiSettings, logGeneration } from "@/lib/ai/usage";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const bodySchema = z.object({
  courseId: z.string().min(1).max(100),
  lessonId: z.string().min(1).max(100),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(20),
});

const json = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return json(401, "Connectez-vous pour utiliser le tuteur.");
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json(400, "Requête invalide.");
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") return json(400, "Requête invalide.");
  const { courseId, lessonId, messages } = parsed.data;

  const provider = getProviderInfo();
  if (!provider.real) return json(503, "Le tuteur IA n'est pas disponible : aucun fournisseur d'IA n'est configuré.");
  if (!(await getAiSettings()).tutorEnabled) return json(503, "Le tuteur IA est désactivé.");
  const access = await resolveTutorAccess(user, courseId, lessonId);
  if (!access.ok) return json(access.status, access.error);
  try {
    await assertQuota(user, provider);
  } catch (e) {
    return json(429, e instanceof AiError ? e.message : "Quota atteint.");
  }

  const encoder = new TextEncoder();
  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort());
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = "";
      let usage = { inputTokens: 0, outputTokens: 0 };
      try {
        for await (const piece of streamText({ system: access.system, messages, signal: abort.signal, onUsage: (u) => (usage = u), provider })) {
          answer += piece;
          controller.enqueue(encoder.encode(piece));
        }
      } catch (e) {
        if (!abort.signal.aborted) {
          const msg = e instanceof AiError ? e.message : "La réponse a été interrompue.";
          controller.enqueue(encoder.encode(`\n\n*(${msg})*`));
        }
      } finally {
        try {
          await logGeneration({
            userId: user.id,
            courseId,
            lessonId,
            kind: "tutor",
            provider,
            messages: [...messages.slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 1500) })), { role: "assistant", content: answer.slice(0, 6000) }],
            usage,
          });
        } catch (e) {
          console.error("[ai/tutor] journalisation impossible", e instanceof Error ? e.message : e);
        }
        controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
