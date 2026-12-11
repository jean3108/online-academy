/**
 * URL publique du site (sans « / » final) : sert aux URI de redirection OAuth et aux liens des e-mails.
 * Ordre : APP_URL → domaine de production Vercel → URL de déploiement Vercel → localhost.
 */
export function getAppUrl(): string {
  const explicit = process.env.APP_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

/** Construit une URL absolue du site à partir d'un chemin interne. */
export function absoluteUrl(path: string): string {
  return `${getAppUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
