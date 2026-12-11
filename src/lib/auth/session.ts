/**
 * Sessions en base + cookie httpOnly.
 *
 * - Le cookie `oa_session` contient un jeton aléatoire de 32 octets (base64url).
 * - La table `sessions` a pour clé primaire le SHA-256 de ce jeton : une fuite de la base ne permet pas
 *   de voler une session.
 * - Durée de vie : 30 jours, glissante (prolongée quand il reste moins de 15 jours).
 */
import { cache } from "react";
import { cookies } from "next/headers";
import { and, eq, lt, ne } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { getUserAgent } from "./request";
import { generateToken, hashToken, isWellFormedToken } from "./tokens";

export const SESSION_COOKIE = "oa_session";

const DAY_MS = 24 * 60 * 60 * 1000;
export const SESSION_TTL_MS = 30 * DAY_MS;
/** En dessous de cette durée restante, la session est prolongée de 30 jours. */
const SESSION_RENEW_BELOW_MS = 15 * DAY_MS;
/** `lastSeenAt` est rafraîchi au plus une fois par heure (évite une écriture à chaque requête). */
const LAST_SEEN_INTERVAL_MS = 60 * 60 * 1000;

export type Session = typeof sessions.$inferSelect;

function cookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

/**
 * Crée une session pour l'utilisateur et dépose le cookie.
 * À appeler depuis une Server Action ou un Route Handler (seuls contextes où un cookie peut être écrit).
 */
export async function createSession(userId: string): Promise<Session> {
  const token = generateToken();
  const now = Date.now();
  const expiresAt = new Date(now + SESSION_TTL_MS);
  const userAgent = await getUserAgent();

  const [session] = await db
    .insert(sessions)
    .values({ id: hashToken(token), userId, expiresAt, userAgent })
    .returning();

  // Ménage : les sessions expirées de ce compte ne servent plus à rien.
  await db
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), lt(sessions.expiresAt, new Date(now))))
    .catch(() => undefined);

  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions(expiresAt));
  return session;
}

/** Supprime le cookie de session du navigateur (Server Action ou Route Handler uniquement). */
export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}

/** Invalide une session par son identifiant (SHA-256 du jeton). */
export async function invalidateSession(sessionId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

/** Invalide la session du navigateur courant et supprime son cookie (déconnexion). */
export async function invalidateCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (isWellFormedToken(token)) await invalidateSession(hashToken(token));
  await clearSessionCookie();
}

/**
 * Invalide toutes les sessions d'un utilisateur (changement/réinitialisation de mot de passe, compte désactivé…).
 * `exceptSessionId` permet de conserver la session courante (« déconnecter les autres appareils »).
 */
export async function invalidateAllUserSessions(userId: string, options: { exceptSessionId?: string } = {}): Promise<void> {
  const condition = options.exceptSessionId
    ? and(eq(sessions.userId, userId), ne(sessions.id, options.exceptSessionId))
    : eq(sessions.userId, userId);
  await db.delete(sessions).where(condition);
}

/**
 * Session et utilisateur de la requête courante (ou `null`). Mémoïsé par requête.
 * Rejette les sessions expirées et les comptes désactivés ; applique le renouvellement glissant.
 */
export const getCurrentSession = cache(async (): Promise<{ session: Session; user: User } | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!isWellFormedToken(token)) return null;

  const sessionId = hashToken(token);
  const [row] = await db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, sessionId))
    .limit(1);
  if (!row) return null;

  const now = Date.now();
  let { session, user } = row;

  if (session.expiresAt.getTime() <= now) {
    await invalidateSession(sessionId).catch(() => undefined);
    return null;
  }
  if (user.disabledAt) {
    await invalidateAllUserSessions(user.id).catch(() => undefined);
    return null;
  }

  // Renouvellement glissant. Le cookie ne peut être réécrit que dans une Server Action ou un Route Handler
  // (pendant le rendu d'un Server Component, Next l'interdit) : on ne prolonge la session en base que si le
  // cookie a pu suivre, pour que les deux échéances restent alignées.
  if (session.expiresAt.getTime() - now < SESSION_RENEW_BELOW_MS) {
    const expiresAt = new Date(now + SESSION_TTL_MS);
    let cookieRenewed = false;
    try {
      store.set(SESSION_COOKIE, token, cookieOptions(expiresAt));
      cookieRenewed = true;
    } catch {
      // Rendu d'un Server Component : cookies en lecture seule ; le renouvellement se fera à la prochaine action.
    }
    if (cookieRenewed) {
      try {
        await db.update(sessions).set({ expiresAt }).where(eq(sessions.id, sessionId));
        session = { ...session, expiresAt };
      } catch {
        // Sans gravité : la session reste valable jusqu'à son échéance actuelle.
      }
    }
  }

  if (!user.lastSeenAt || now - user.lastSeenAt.getTime() > LAST_SEEN_INTERVAL_MS) {
    const lastSeenAt = new Date(now);
    try {
      await db.update(users).set({ lastSeenAt }).where(eq(users.id, user.id));
      user = { ...user, lastSeenAt };
    } catch {
      // Sans gravité.
    }
  }

  return { session, user };
});
