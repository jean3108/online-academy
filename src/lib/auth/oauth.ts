/**
 * Connexion sociale (arctic v3) : démarrage du flux, validation du retour et rattachement au compte.
 *
 * Cookie `oa_oauth` (httpOnly, 10 min) : { provider, state, verifier, next, linkSession }.
 *  - `state` protège contre la CSRF de connexion ; `verifier` est le secret PKCE (Google).
 *  - `linkSession` est l'identifiant (hash) de la session qui a lancé une **liaison** : il est relu en base au retour,
 *    ce qui évite de faire confiance à un identifiant d'utilisateur placé dans un cookie et fonctionne aussi pour Apple
 *    (retour en POST inter-sites, où le cookie de session SameSite=Lax n'est pas envoyé).
 *  - Apple : SameSite=None; Secure (le retour est un POST venu d'appleid.apple.com).
 */
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { Apple, Facebook, Google, LinkedIn, decodeIdToken, generateCodeVerifier, generateState } from "arctic";
import { db } from "@/db";
import { oauthAccounts, sessions, users, type OAuthProvider, type User } from "@/db/schema";
import { newId } from "@/lib/ids";
import { sendEmail, welcomeEmail } from "@/lib/email";
import { absoluteUrl } from "./app-url";
import { constantTimeEqual } from "./tokens";
import { isOAuthProvider, isProviderEnabled } from "./providers";
import { postLoginRedirect, safeNextPath } from "./redirect";
import { createSession, getCurrentSession, invalidateAllUserSessions, invalidateCurrentSession } from "./session";
import { findUserByEmail, isUniqueViolation } from "./users";
import type { AuthErrorCode } from "./messages";

export const OAUTH_COOKIE = "oa_oauth";
const OAUTH_COOKIE_MAX_AGE = 10 * 60;

interface OAuthCookie {
  provider: OAuthProvider;
  state: string;
  verifier: string;
  next: string | null;
  linkSession: string | null;
}

/** Identité renvoyée par un fournisseur, normalisée. */
export interface OAuthProfile {
  providerUserId: string;
  email: string | null;
  /** Vrai seulement si le fournisseur certifie que l'adresse a été vérifiée. */
  emailVerified: boolean;
  name: string | null;
  avatarUrl: string | null;
}

export type OAuthOutcome = { redirectTo: string } | { error: AuthErrorCode };

/* ------------------------------------------------------------------ */
/* Clients arctic                                                      */
/* ------------------------------------------------------------------ */

function redirectUri(provider: OAuthProvider): string {
  return absoluteUrl(`/api/auth/${provider}/callback`);
}

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

function applePrivateKey(): Uint8Array {
  const pem = env("APPLE_PRIVATE_KEY").replace(/\\n/g, "\n");
  const base64 = pem.replace(/-----(BEGIN|END) [A-Z ]+-----/g, "").replace(/\s+/g, "");
  return new Uint8Array(Buffer.from(base64, "base64"));
}

function googleClient() {
  return new Google(env("GOOGLE_CLIENT_ID"), env("GOOGLE_CLIENT_SECRET"), redirectUri("google"));
}
function linkedinClient() {
  return new LinkedIn(env("LINKEDIN_CLIENT_ID"), env("LINKEDIN_CLIENT_SECRET"), redirectUri("linkedin"));
}
function facebookClient() {
  return new Facebook(env("FACEBOOK_CLIENT_ID"), env("FACEBOOK_CLIENT_SECRET"), redirectUri("facebook"));
}
function appleClient() {
  return new Apple(env("APPLE_CLIENT_ID"), env("APPLE_TEAM_ID"), env("APPLE_KEY_ID"), applePrivateKey(), redirectUri("apple"));
}

/* ------------------------------------------------------------------ */
/* Cookie d'état                                                       */
/* ------------------------------------------------------------------ */

function cookieFlags(provider: OAuthProvider) {
  const production = process.env.NODE_ENV === "production";
  if (provider === "apple") return { httpOnly: true, sameSite: "none" as const, secure: true, path: "/", maxAge: OAUTH_COOKIE_MAX_AGE };
  return { httpOnly: true, sameSite: "lax" as const, secure: production, path: "/", maxAge: OAUTH_COOKIE_MAX_AGE };
}

async function writeStateCookie(value: OAuthCookie): Promise<void> {
  const store = await cookies();
  store.set(OAUTH_COOKIE, JSON.stringify(value), cookieFlags(value.provider));
}

async function readStateCookie(provider: OAuthProvider): Promise<OAuthCookie | null> {
  const store = await cookies();
  const raw = store.get(OAUTH_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<OAuthCookie>;
    if (
      parsed.provider !== provider ||
      typeof parsed.state !== "string" ||
      typeof parsed.verifier !== "string" ||
      (parsed.next !== null && typeof parsed.next !== "string") ||
      (parsed.linkSession !== null && typeof parsed.linkSession !== "string")
    ) {
      return null;
    }
    return { provider, state: parsed.state, verifier: parsed.verifier, next: safeNextPath(parsed.next), linkSession: parsed.linkSession };
  } catch {
    return null;
  }
}

async function clearStateCookie(provider: OAuthProvider): Promise<void> {
  const store = await cookies();
  store.set(OAUTH_COOKIE, "", { ...cookieFlags(provider), maxAge: 0 });
}

/* ------------------------------------------------------------------ */
/* Démarrage                                                           */
/* ------------------------------------------------------------------ */

/**
 * Prépare le flux : dépose le cookie d'état et retourne l'URL de redirection vers le fournisseur
 * (pour `dev`, l'URL du mini-formulaire interne).
 */
export async function startOAuthFlow(
  provider: OAuthProvider,
  options: { next?: string | null; link?: boolean },
): Promise<{ redirectTo: string } | { error: AuthErrorCode }> {
  if (!isProviderEnabled(provider)) return { error: "fournisseur_indisponible" };

  let linkSession: string | null = null;
  if (options.link) {
    const current = await getCurrentSession();
    if (!current) return { error: "session_expiree" };
    linkSession = current.session.id;
  }

  const state = generateState();
  const verifier = generateCodeVerifier();
  await writeStateCookie({ provider, state, verifier, next: safeNextPath(options.next), linkSession });

  switch (provider) {
    case "google":
      return { redirectTo: googleClient().createAuthorizationURL(state, verifier, ["openid", "profile", "email"]).toString() };
    case "linkedin":
      return { redirectTo: linkedinClient().createAuthorizationURL(state, ["openid", "profile", "email"]).toString() };
    case "facebook":
      return { redirectTo: facebookClient().createAuthorizationURL(state, ["email", "public_profile"]).toString() };
    case "apple": {
      const url = appleClient().createAuthorizationURL(state, ["name", "email"]);
      url.searchParams.set("response_mode", "form_post");
      return { redirectTo: url.toString() };
    }
    case "dev":
      return { redirectTo: `/api/auth/dev?formulaire=1` };
  }
}

/** Jeton d'état à afficher dans le formulaire du fournisseur factice (relu et comparé au cookie au retour). */
export async function peekDevState(): Promise<string | null> {
  const cookie = await readStateCookie("dev");
  return cookie?.state ?? null;
}

/* ------------------------------------------------------------------ */
/* Retour du fournisseur                                               */
/* ------------------------------------------------------------------ */

export interface CallbackParams {
  code?: string | null;
  state?: string | null;
  error?: string | null;
  /** Apple : JSON `{ name: { firstName, lastName }, email }` fourni à la première connexion seulement. */
  appleUser?: string | null;
  /** Fournisseur factice : identité saisie dans le formulaire. */
  devEmail?: string | null;
  devName?: string | null;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function httpsUrl(value: unknown): string | null {
  const text = str(value);
  if (!text || text.length > 500) return null;
  try {
    return new URL(text).protocol === "https:" ? text : null;
  } catch {
    return null;
  }
}

async function fetchJson(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Réponse ${response.status} de ${new URL(url).host}`);
  return asRecord(await response.json());
}

async function fetchProfile(provider: OAuthProvider, params: CallbackParams, verifier: string): Promise<OAuthProfile> {
  const code = params.code ?? "";
  switch (provider) {
    case "google": {
      const tokens = await googleClient().validateAuthorizationCode(code, verifier);
      const claims = asRecord(decodeIdToken(tokens.idToken()));
      return {
        providerUserId: String(claims.sub ?? ""),
        email: str(claims.email)?.toLowerCase() ?? null,
        emailVerified: claims.email_verified === true || claims.email_verified === "true",
        name: str(claims.name),
        avatarUrl: httpsUrl(claims.picture),
      };
    }
    case "linkedin": {
      const tokens = await linkedinClient().validateAuthorizationCode(code);
      const info = await fetchJson("https://api.linkedin.com/v2/userinfo", { headers: { Authorization: `Bearer ${tokens.accessToken()}` } });
      return {
        providerUserId: String(info.sub ?? ""),
        email: str(info.email)?.toLowerCase() ?? null,
        emailVerified: info.email_verified === true || info.email_verified === "true",
        name: str(info.name),
        avatarUrl: httpsUrl(info.picture),
      };
    }
    case "facebook": {
      const tokens = await facebookClient().validateAuthorizationCode(code);
      const url = new URL("https://graph.facebook.com/me");
      url.searchParams.set("fields", "id,name,email,picture.type(large)");
      url.searchParams.set("access_token", tokens.accessToken());
      const info = await fetchJson(url.toString(), {});
      const picture = asRecord(asRecord(info.picture).data);
      return {
        providerUserId: String(info.id ?? ""),
        email: str(info.email)?.toLowerCase() ?? null,
        // L'API Graph ne certifie pas la vérification de l'e-mail : jamais de liaison automatique à un compte existant.
        emailVerified: false,
        name: str(info.name),
        avatarUrl: httpsUrl(picture.url),
      };
    }
    case "apple": {
      const tokens = await appleClient().validateAuthorizationCode(code);
      const claims = asRecord(decodeIdToken(tokens.idToken()));
      let name: string | null = null;
      if (params.appleUser) {
        try {
          const user = asRecord(JSON.parse(params.appleUser));
          const parts = asRecord(user.name);
          name = [str(parts.firstName), str(parts.lastName)].filter(Boolean).join(" ") || null;
        } catch {
          name = null;
        }
      }
      return {
        providerUserId: String(claims.sub ?? ""),
        email: str(claims.email)?.toLowerCase() ?? null,
        emailVerified: claims.email_verified === true || claims.email_verified === "true",
        name,
        avatarUrl: null,
      };
    }
    case "dev": {
      const email = str(params.devEmail)?.toLowerCase() ?? null;
      return {
        providerUserId: email ? `dev:${email}` : "",
        email,
        emailVerified: true,
        name: str(params.devName),
        avatarUrl: null,
      };
    }
  }
}

/**
 * Traite le retour d'un fournisseur (GET ou POST) et retourne la destination.
 * Les causes d'échec sont des codes (`AuthErrorCode`) : jamais de texte libre dans l'URL.
 */
export async function handleOAuthCallback(providerName: string, params: CallbackParams): Promise<OAuthOutcome> {
  if (!isOAuthProvider(providerName) || !isProviderEnabled(providerName)) return { error: "fournisseur_indisponible" };
  const provider = providerName;

  const cookie = await readStateCookie(provider);
  await clearStateCookie(provider);

  if (params.error) return { error: params.error === "access_denied" || params.error === "user_cancelled_authorize" ? "annule" : "echec" };
  if (!cookie || !params.state || !constantTimeEqual(params.state, cookie.state)) return { error: "etat_invalide" };
  if (provider !== "dev" && !params.code) return { error: "echec" };

  let profile: OAuthProfile;
  try {
    profile = await fetchProfile(provider, params, cookie.verifier);
  } catch (error) {
    console.error(`[auth] échec du retour OAuth ${provider} :`, error instanceof Error ? error.message : error);
    return { error: "echec" };
  }
  if (!profile.providerUserId || profile.providerUserId.length > 255) return { error: "echec" };
  if (profile.email && (profile.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))) profile = { ...profile, email: null, emailVerified: false };

  // (b) Liaison demandée depuis /parametres : la session d'origine doit exister encore.
  if (cookie.linkSession) return linkToSessionUser(provider, profile, cookie.linkSession);

  return signInWithProfile(provider, profile, cookie.next);
}

async function linkToSessionUser(provider: OAuthProvider, profile: OAuthProfile, sessionId: string): Promise<OAuthOutcome> {
  const [row] = await db
    .select({ expiresAt: sessions.expiresAt, user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, sessionId))
    .limit(1);
  if (!row || row.expiresAt.getTime() <= Date.now() || row.user.disabledAt) return { error: "session_expiree" };
  const user = row.user;

  const [existing] = await db
    .select()
    .from(oauthAccounts)
    .where(and(eq(oauthAccounts.provider, provider), eq(oauthAccounts.providerUserId, profile.providerUserId)))
    .limit(1);
  if (existing) return existing.userId === user.id ? { redirectTo: "/parametres?message=compte_lie" } : { error: "deja_lie" };

  const [sameProvider] = await db
    .select()
    .from(oauthAccounts)
    .where(and(eq(oauthAccounts.provider, provider), eq(oauthAccounts.userId, user.id)))
    .limit(1);
  if (sameProvider) return { error: "fournisseur_deja_lie" };

  try {
    await db.insert(oauthAccounts).values({ provider, providerUserId: profile.providerUserId, userId: user.id, email: profile.email });
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "deja_lie" };
    throw error;
  }
  return { redirectTo: "/parametres?message=compte_lie" };
}

async function signInWithProfile(provider: OAuthProvider, profile: OAuthProfile, next: string | null): Promise<OAuthOutcome> {
  // (a) Compte externe déjà connu.
  const [linked] = await db
    .select({ user: users })
    .from(oauthAccounts)
    .innerJoin(users, eq(oauthAccounts.userId, users.id))
    .where(and(eq(oauthAccounts.provider, provider), eq(oauthAccounts.providerUserId, profile.providerUserId)))
    .limit(1);
  if (linked) {
    if (linked.user.disabledAt) return { error: "compte_desactive" };
    return startSessionFor(linked.user, next);
  }

  if (!profile.email) return { error: "email_manquant" };

  // (c) Un compte porte déjà cette adresse.
  const existing = await findUserByEmail(profile.email);
  if (existing) {
    // Sans garantie du fournisseur sur l'adresse, lier automatiquement permettrait de prendre un compte par simple saisie d'e-mail.
    if (!profile.emailVerified) return { error: "compte_existant" };
    if (existing.disabledAt) return { error: "compte_desactive" };
    if (!existing.emailVerifiedAt) {
      // L'adresse du compte n'avait jamais été confirmée : quelqu'un d'autre a pu l'ouvrir avec un mot de passe
      // (pré-détournement). On neutralise ce mot de passe et ces sessions ; la personne qui vient de prouver
      // la possession de l'adresse en reprend le contrôle.
      await db.update(users).set({ passwordHash: null, emailVerifiedAt: new Date(), updatedAt: new Date() }).where(eq(users.id, existing.id));
      await invalidateAllUserSessions(existing.id);
    }
    try {
      await db.insert(oauthAccounts).values({ provider, providerUserId: profile.providerUserId, userId: existing.id, email: profile.email });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
    return startSessionFor(existing, next);
  }

  // (d) Nouveau compte étudiant.
  const id = newId();
  const name = (profile.name ?? profile.email.split("@")[0]).slice(0, 80);
  try {
    await db.insert(users).values({
      id,
      email: profile.email,
      emailVerifiedAt: profile.emailVerified ? new Date() : null,
      name: name.length >= 2 ? name : `${name} `.padEnd(2, "_"),
      avatarUrl: profile.avatarUrl,
      role: "student",
    });
    await db.insert(oauthAccounts).values({ provider, providerUserId: profile.providerUserId, userId: id, email: profile.email });
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "compte_existant" };
    throw error;
  }
  const [created] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!created) return { error: "echec" };

  const welcome = welcomeEmail({ name: created.name, dashboardUrl: absoluteUrl("/tableau-de-bord") });
  await sendEmail({ to: created.email, ...welcome });
  return startSessionFor(created, next);
}

async function startSessionFor(user: User, next: string | null): Promise<OAuthOutcome> {
  // Nouvelle session à chaque connexion (pas de réutilisation d'un identifiant de session préexistant).
  await invalidateCurrentSession();
  await createSession(user.id);
  return { redirectTo: postLoginRedirect(user.role, next) };
}
