/**
 * Validation des redirections post-authentification (paramètre `next`).
 * Module pur (aucune dépendance à Next ni à la base).
 */
import type { Role } from "@/db/schema";

const INTERNAL_ORIGIN = "http://interne.invalid";
const MAX_NEXT_LENGTH = 1024;
/** Destinations internes qui n'ont pas de sens après une connexion (boucles, routes techniques). */
const FORBIDDEN_PREFIXES = ["/api/", "/_next/", "/connexion", "/inscription", "/mot-de-passe-oublie", "/reinitialiser"];

/**
 * Retourne `next` s'il désigne un chemin **relatif interne** sûr, sinon `null`.
 * Refuse tout ce qui pourrait sortir du site : URL absolue, `//hôte`, `/\hôte`, schémas, caractères de contrôle…
 * (jamais de redirection ouverte).
 */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string") return null;
  if (next.length === 0 || next.length > MAX_NEXT_LENGTH) return null;
  // Doit commencer par exactement un « / ».
  if (next[0] !== "/" || next[1] === "/" || next[1] === "\\") return null;
  // Les navigateurs traitent « \ » comme « / » et ignorent tabulations/retours à la ligne dans les URL.
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return null;

  let url: URL;
  try {
    url = new URL(next, INTERNAL_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== INTERNAL_ORIGIN || url.username || url.password) return null;

  const path = url.pathname;
  if (path.startsWith("//")) return null;
  for (const prefix of FORBIDDEN_PREFIXES) {
    const bare = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
    if (path === bare || path.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`)) return null;
  }
  return `${path}${url.search}${url.hash}`;
}

/** Page d'accueil de l'espace correspondant au rôle. */
export function homeForRole(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/enseignant";
  return "/tableau-de-bord";
}

/** Destination après connexion : `next` s'il est sûr, sinon l'espace du rôle. */
export function postLoginRedirect(role: Role, next: unknown): string {
  return safeNextPath(next) ?? homeForRole(role);
}
