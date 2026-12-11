import { db } from "@/db";
import { notifications } from "@/db/schema";
import { newId } from "@/lib/ids";

/** Crée une notification (jamais bloquant : une erreur ne doit pas casser l'action métier). */
export async function notify(userId: string, input: { type: string; title: string; body?: string | null; url?: string | null }): Promise<void> {
  try {
    await db.insert(notifications).values({
      id: newId(),
      userId,
      type: input.type.slice(0, 40),
      title: input.title.slice(0, 200),
      body: input.body ? input.body.slice(0, 500) : null,
      url: input.url && input.url.startsWith("/") && !input.url.startsWith("//") ? input.url : null,
    });
  } catch (error) {
    console.error("[notifications] échec de création", error);
  }
}
