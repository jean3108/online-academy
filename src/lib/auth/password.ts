/**
 * Hachage des mots de passe avec scrypt (node:crypto).
 *
 * Format auto-descriptif : `scrypt$N=16384,r=8,p=1$<sel base64url>$<clé base64url>`
 * — les paramètres voyagent avec le hash, ce qui permet de les durcir plus tard sans casser les comptes existants
 * (voir `needsRehash`).
 *
 * Module pur (aucune dépendance à Next ni à la base) : utilisable dans les scripts et les tests.
 */
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

export const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;
const SALT_BYTES = 16;
const KEY_BYTES = 64;

/** Bornes acceptées à la vérification : un hash forgé ne doit pas pouvoir épuiser le processeur ou la mémoire. */
const MAX_N = 2 ** 17;
const MAX_R = 16;
const MAX_P = 4;

export const MIN_PASSWORD_LENGTH = 8;
/** Au-delà, le coût de hachage ne dépend plus de la saisie (protection anti-déni de service). */
export const MAX_PASSWORD_LENGTH = 256;

function derive(password: string, salt: Buffer, keyLength: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // NFKC : un même mot de passe saisi sur deux claviers/OS différents produit les mêmes octets.
    scrypt(password.normalize("NFKC"), salt, keyLength, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

function scryptOptions(N: number, r: number, p: number): ScryptOptions {
  // maxmem doit couvrir 128 * N * r octets (+ marge), sinon node refuse les paramètres.
  return { N, r, p, maxmem: 128 * N * r * 2 + 1024 * 1024 };
}

/** Retourne le hash auto-descriptif d'un mot de passe. */
export async function hashPassword(password: string): Promise<string> {
  const { N, r, p } = SCRYPT_PARAMS;
  const salt = randomBytes(SALT_BYTES);
  const key = await derive(password, salt, KEY_BYTES, scryptOptions(N, r, p));
  return `scrypt$N=${N},r=${r},p=${p}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

interface ParsedHash {
  N: number;
  r: number;
  p: number;
  salt: Buffer;
  key: Buffer;
}

function parseHash(stored: string): ParsedHash | null {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "scrypt") return null;
  const match = /^N=(\d{1,7}),r=(\d{1,3}),p=(\d{1,3})$/.exec(parts[1]);
  if (!match) return null;
  const N = Number(match[1]);
  const r = Number(match[2]);
  const p = Number(match[3]);
  const isPowerOfTwo = N > 1 && (N & (N - 1)) === 0;
  if (!isPowerOfTwo || N > MAX_N || r < 1 || r > MAX_R || p < 1 || p > MAX_P) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(parts[2]) || !/^[A-Za-z0-9_-]+$/.test(parts[3])) return null;
  const salt = Buffer.from(parts[2], "base64url");
  const key = Buffer.from(parts[3], "base64url");
  if (salt.length < 8 || salt.length > 64 || key.length < 32 || key.length > 128) return null;
  return { N, r, p, salt, key };
}

/**
 * Vérifie un mot de passe contre un hash stocké. Comparaison en temps constant.
 * Retourne `false` (sans lever d'exception) pour un hash absent ou mal formé.
 */
export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  if (typeof password !== "string" || password.length === 0 || password.length > MAX_PASSWORD_LENGTH) return false;
  if (!stored) return false;
  const parsed = parseHash(stored);
  if (!parsed) return false;
  try {
    const candidate = await derive(password, parsed.salt, parsed.key.length, scryptOptions(parsed.N, parsed.r, parsed.p));
    return candidate.length === parsed.key.length && timingSafeEqual(candidate, parsed.key);
  } catch {
    return false;
  }
}

/** Vrai si le hash a été produit avec des paramètres plus faibles que les paramètres courants. */
export function needsRehash(stored: string): boolean {
  const parsed = parseHash(stored);
  if (!parsed) return true;
  return (
    parsed.N !== SCRYPT_PARAMS.N ||
    parsed.r !== SCRYPT_PARAMS.r ||
    parsed.p !== SCRYPT_PARAMS.p ||
    parsed.salt.length !== SALT_BYTES ||
    parsed.key.length !== KEY_BYTES
  );
}

let dummyHash: Promise<string> | undefined;

/**
 * Effectue une vérification « à blanc » de même coût qu'une vraie : à appeler quand le compte n'existe pas
 * (ou n'a pas de mot de passe) pour que le temps de réponse ne révèle pas l'existence d'un compte.
 */
export async function verifyPasswordDummy(password: string): Promise<false> {
  dummyHash ??= hashPassword("mot-de-passe-factice-jamais-utilisé");
  await verifyPassword(password.slice(0, MAX_PASSWORD_LENGTH) || "x", await dummyHash);
  return false;
}
