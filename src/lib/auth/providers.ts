/**
 * Fournisseurs de connexion sociale et leur activation par variables d'environnement.
 * Ce module ne dépend ni d'arctic ni de la base : il peut être importé par n'importe quelle page
 * pour savoir quels boutons afficher.
 */
import type { OAuthProvider } from "@/db/schema";

export type { OAuthProvider };

export const OAUTH_PROVIDERS = ["google", "linkedin", "facebook", "apple", "dev"] as const satisfies readonly OAuthProvider[];

export const PROVIDER_LABELS: Record<OAuthProvider, string> = {
  google: "Google",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  apple: "Apple",
  dev: "Compte de test (dev)",
};

export interface EnabledProvider {
  id: OAuthProvider;
  /** Nom affichable (« Google », « LinkedIn »…). */
  label: string;
  /** URL de départ du flux (ajouter `?next=/chemin` et/ou `&link=1`). */
  startPath: string;
}

function has(...names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]?.trim()));
}

export function isOAuthProvider(value: unknown): value is OAuthProvider {
  return typeof value === "string" && (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

/**
 * Le fournisseur factice n'existe que hors production ET si OAUTH_DEV_MOCK=1 :
 * il permet de se connecter avec n'importe quelle adresse, il ne doit donc jamais être exposé en production.
 */
export function isDevProviderEnabled(): boolean {
  return process.env.OAUTH_DEV_MOCK === "1" && process.env.NODE_ENV !== "production";
}

/** Un fournisseur est « activé » seulement si toutes ses variables d'environnement sont renseignées. */
export function isProviderEnabled(provider: OAuthProvider): boolean {
  switch (provider) {
    case "google":
      return has("GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET");
    case "linkedin":
      return has("LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET");
    case "facebook":
      return has("FACEBOOK_CLIENT_ID", "FACEBOOK_CLIENT_SECRET");
    case "apple":
      return has("APPLE_CLIENT_ID", "APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_PRIVATE_KEY");
    case "dev":
      return isDevProviderEnabled();
    default:
      return false;
  }
}

/** Fournisseurs utilisables, dans l'ordre d'affichage : l'interface n'affiche que ces boutons. */
export function getEnabledProviders(): EnabledProvider[] {
  return OAUTH_PROVIDERS.filter(isProviderEnabled).map((id) => ({
    id,
    label: PROVIDER_LABELS[id],
    startPath: `/api/auth/${id}`,
  }));
}

/** Chemin de départ d'un flux OAuth, avec destination finale et intention de liaison éventuelles. */
export function oauthStartPath(provider: OAuthProvider, options: { next?: string | null; link?: boolean } = {}): string {
  const params = new URLSearchParams();
  if (options.next) params.set("next", options.next);
  if (options.link) params.set("link", "1");
  const query = params.toString();
  return `/api/auth/${provider}${query ? `?${query}` : ""}`;
}
