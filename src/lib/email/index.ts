/**
 * Envoi d'e-mails transactionnels.
 *
 * - Si RESEND_API_KEY est défini : envoi via l'API HTTP de Resend (simple `fetch`, aucune dépendance).
 * - Dans tous les cas : le message est journalisé dans la table `email_outbox`
 *   (statut `sent`, `failed` ou `logged` quand aucun fournisseur n'est configuré).
 * - Hors production : le premier lien du message est affiché dans la console du serveur, pour tester sans boîte mail.
 *
 * `sendEmail` ne lève jamais d'exception : un incident d'envoi ne doit pas faire échouer l'action de l'utilisateur.
 */
import { db } from "@/db";
import { emailOutbox } from "@/db/schema";
import { newId } from "@/lib/ids";

export * from "./templates";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  /** Identifiant de la ligne `email_outbox` (ou `null` si la journalisation a échoué). */
  id: string | null;
  status: "logged" | "sent" | "failed";
  error?: string;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Online Academy <onboarding@resend.dev>";

function firstLink(html: string): string | null {
  const match = /href="(https?:\/\/[^"]+)"/.exec(html);
  return match ? match[1].replace(/&amp;/g, "&") : null;
}

async function sendWithResend(apiKey: string, input: SendEmailInput): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM?.trim() || DEFAULT_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (response.ok) return { ok: true };
    const body = await response.text().catch(() => "");
    return { ok: false, error: `Resend a répondu ${response.status} : ${body.slice(0, 500)}` };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Erreur réseau inconnue" };
  }
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  let status: SendEmailResult["status"] = "logged";
  let error: string | undefined;

  if (apiKey) {
    const result = await sendWithResend(apiKey, input);
    status = result.ok ? "sent" : "failed";
    if (!result.ok) error = result.error;
  }

  let id: string | null = newId();
  try {
    await db.insert(emailOutbox).values({ id, to: input.to, subject: input.subject, html: input.html, status, error: error ?? null });
  } catch (dbError) {
    id = null;
    console.error("[email] journalisation impossible dans email_outbox :", dbError);
  }

  if (status === "failed") {
    console.error(`[email] échec de l'envoi à ${input.to} (« ${input.subject} ») : ${error}`);
  }
  if (process.env.NODE_ENV !== "production") {
    const link = firstLink(input.html);
    console.info(`[email:${status}] à ${input.to} — ${input.subject}${link ? `\n        lien : ${link}` : ""}`);
  }

  return { id, status, error };
}
