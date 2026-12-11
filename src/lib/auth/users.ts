/** Accès aux comptes utilisateurs partagés par les actions d'authentification et le flux OAuth. */
import { and, count, eq, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { authTokens, users, type User } from "@/db/schema";
import { absoluteUrl } from "./app-url";
import { generateToken, hashToken, isWellFormedToken } from "./tokens";

export async function findUserByEmail(email: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase())).limit(1);
  return user ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

/** Vrai si une erreur SQLite correspond à une violation de contrainte d'unicité. */
export function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current; depth += 1) {
    const candidate = current as { code?: unknown; message?: unknown; cause?: unknown };
    const text = `${typeof candidate.code === "string" ? candidate.code : ""} ${typeof candidate.message === "string" ? candidate.message : ""}`;
    if (/SQLITE_CONSTRAINT|UNIQUE constraint failed/i.test(text)) return true;
    current = candidate.cause;
  }
  return false;
}

/** Nombre d'administrateurs actifs autres que `userId` (pour ne jamais supprimer le dernier). */
export async function countOtherActiveAdmins(userId: string): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(users)
    .where(and(eq(users.role, "admin"), ne(users.id, userId), isNull(users.disabledAt)));
  return row?.value ?? 0;
}

/* ------------------------------------------------------------------ */
/* Jetons à usage unique (réinitialisation, vérification d'e-mail)     */
/* ------------------------------------------------------------------ */

export type AuthTokenType = "password_reset" | "email_verify";

export const PASSWORD_RESET_TTL_MINUTES = 60;
const EMAIL_VERIFY_TTL_MINUTES = 48 * 60;

/**
 * Émet un jeton à usage unique et retourne sa valeur en clair (à placer dans un lien e-mail).
 * Les jetons précédents du même type sont révoqués : seul le dernier lien envoyé fonctionne.
 */
export async function issueAuthToken(userId: string, type: AuthTokenType): Promise<string> {
  const token = generateToken();
  const minutes = type === "password_reset" ? PASSWORD_RESET_TTL_MINUTES : EMAIL_VERIFY_TTL_MINUTES;
  await db.batch([
    db.delete(authTokens).where(and(eq(authTokens.userId, userId), eq(authTokens.type, type))),
    db.insert(authTokens).values({ id: hashToken(token), userId, type, expiresAt: new Date(Date.now() + minutes * 60_000) }),
  ]);
  return token;
}

/** Vérifie un jeton **sans** le consommer (affichage du formulaire). */
export async function peekAuthToken(token: unknown, type: AuthTokenType): Promise<{ userId: string } | null> {
  if (!isWellFormedToken(token)) return null;
  const [row] = await db
    .select()
    .from(authTokens)
    .where(and(eq(authTokens.id, hashToken(token)), eq(authTokens.type, type)))
    .limit(1);
  if (!row || row.expiresAt.getTime() <= Date.now()) return null;
  return { userId: row.userId };
}

/**
 * Consomme un jeton : la suppression et la lecture se font dans la même requête SQL, de sorte que deux
 * soumissions simultanées du même lien ne peuvent pas réussir toutes les deux.
 */
export async function consumeAuthToken(token: unknown, type: AuthTokenType): Promise<{ userId: string } | null> {
  if (!isWellFormedToken(token)) return null;
  const [row] = await db
    .delete(authTokens)
    .where(and(eq(authTokens.id, hashToken(token)), eq(authTokens.type, type)))
    .returning();
  if (!row || row.expiresAt.getTime() <= Date.now()) return null;
  return { userId: row.userId };
}

export function passwordResetUrl(token: string): string {
  return absoluteUrl(`/reinitialiser/${token}`);
}

export function emailVerificationUrl(token: string): string {
  return absoluteUrl(`/api/auth/verification/${token}`);
}
