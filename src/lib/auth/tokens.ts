/**
 * Jetons opaques (sessions, réinitialisation de mot de passe, vérification d'e-mail, état OAuth).
 * Le jeton en clair n'existe que chez le client (cookie ou lien e-mail) ; la base ne stocke que son SHA-256 :
 * une fuite de la base ne permet donc pas de rejouer une session ou un lien.
 *
 * Module pur (aucune dépendance à Next ni à la base).
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const TOKEN_BYTES = 32;
/** 32 octets en base64url sans remplissage = 43 caractères. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/** Jeton aléatoire de 32 octets (256 bits d'entropie), encodé en base64url. */
export function generateToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

/** SHA-256 hexadécimal d'un jeton : c'est cette valeur qui sert de clé primaire en base. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** Vrai si la chaîne a la forme d'un jeton émis par `generateToken` (évite une requête en base inutile). */
export function isWellFormedToken(token: unknown): token is string {
  return typeof token === "string" && TOKEN_PATTERN.test(token);
}

/** Comparaison de deux chaînes en temps constant (indépendant de la position de la première différence). */
export function constantTimeEqual(a: string, b: string): boolean {
  const left = createHash("sha256").update(a, "utf8").digest();
  const right = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(left, right) && a.length === b.length;
}
