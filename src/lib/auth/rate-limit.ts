/**
 * Limitation de débit persistée en base (table `rate_limits`) : fonctionne en serverless, où aucune mémoire
 * n'est partagée entre invocations. Fenêtre fixe : un compteur par clé, remis à zéro à l'expiration.
 */
import { eq, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

export interface RateLimitRule {
  /** Nombre maximal d'événements par fenêtre. */
  limit: number;
  /** Durée de la fenêtre, en secondes. */
  windowSeconds: number;
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;

/**
 * Règles. Les limites par IP restent larges : une salle de classe entière partage souvent la même adresse publique.
 * Les limites fines portent sur le couple (compte, IP).
 */
export const RATE_LIMITS = {
  /** Échecs de connexion pour un couple (e-mail, IP). */
  loginEmailIp: { limit: 8, windowSeconds: 15 * MINUTE },
  /** Échecs de connexion visant un même compte, toutes IP confondues (force brute distribuée). */
  loginEmail: { limit: 40, windowSeconds: HOUR },
  /** Échecs de connexion depuis une même IP, tous comptes confondus (bourrage d'identifiants). */
  loginIp: { limit: 60, windowSeconds: 15 * MINUTE },
  /** Créations de compte depuis une même IP. */
  registerIp: { limit: 40, windowSeconds: HOUR },
  /** Demandes de réinitialisation depuis une même IP. */
  resetRequestIp: { limit: 15, windowSeconds: HOUR },
  /** E-mails de réinitialisation envoyés à une même adresse. */
  resetRequestEmail: { limit: 3, windowSeconds: HOUR },
  /** Soumissions du formulaire de nouveau mot de passe depuis une même IP. */
  resetSubmitIp: { limit: 20, windowSeconds: HOUR },
  /** Saisies erronées du mot de passe actuel (changement de mot de passe, suppression de compte). */
  passwordCheckUser: { limit: 8, windowSeconds: 15 * MINUTE },
  /** Renvois de l'e-mail de vérification. */
  verifyEmailUser: { limit: 3, windowSeconds: HOUR },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitName = keyof typeof RATE_LIMITS;

export interface RateLimitResult {
  /** Vrai tant que la limite n'est pas dépassée. */
  allowed: boolean;
  /** Secondes restantes avant la remise à zéro du compteur. */
  retryAfterSeconds: number;
}

function keyFor(name: RateLimitName, subject: string): string {
  return `${name}:${subject.toLowerCase().slice(0, 200)}`;
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Enregistre un événement et indique si la limite est dépassée. Incrément atomique (une seule requête SQL),
 * donc sûr face à des requêtes concurrentes.
 */
export async function hitRateLimit(name: RateLimitName, subject: string): Promise<RateLimitResult> {
  const rule: RateLimitRule = RATE_LIMITS[name];
  const now = nowSeconds();
  const resetAt = now + rule.windowSeconds;
  const [row] = await db
    .insert(rateLimits)
    .values({ key: keyFor(name, subject), count: 1, resetAt: new Date(resetAt * 1000) })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} <= ${now} then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} <= ${now} then ${resetAt} else ${rateLimits.resetAt} end`,
      },
    })
    .returning();

  // Ménage opportuniste des compteurs expirés (pas de tâche planifiée en serverless).
  if (Math.random() < 0.02) {
    await db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date(now * 1000))).catch(() => undefined);
  }

  const count = row?.count ?? 1;
  const reset = row ? Math.floor(row.resetAt.getTime() / 1000) : resetAt;
  return { allowed: count <= rule.limit, retryAfterSeconds: Math.max(1, reset - now) };
}

/** Indique si la limite est déjà atteinte, **sans** enregistrer d'événement. */
export async function peekRateLimit(name: RateLimitName, subject: string): Promise<RateLimitResult> {
  const rule: RateLimitRule = RATE_LIMITS[name];
  const now = nowSeconds();
  const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, keyFor(name, subject))).limit(1);
  if (!row) return { allowed: true, retryAfterSeconds: 0 };
  const reset = Math.floor(row.resetAt.getTime() / 1000);
  if (reset <= now) return { allowed: true, retryAfterSeconds: 0 };
  return { allowed: row.count < rule.limit, retryAfterSeconds: Math.max(1, reset - now) };
}

/** Remet un compteur à zéro (ex. après une connexion réussie). */
export async function clearRateLimit(name: RateLimitName, subject: string): Promise<void> {
  await db.delete(rateLimits).where(eq(rateLimits.key, keyFor(name, subject)));
}

/** « dans 3 minutes », « dans 1 heure »… pour les messages d'erreur. */
export function formatRetryAfter(seconds: number): string {
  if (seconds < 90) return "dans une minute";
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `dans ${minutes} minutes`;
  const hours = Math.ceil(minutes / 60);
  return hours <= 1 ? "dans une heure" : `dans ${hours} heures`;
}
