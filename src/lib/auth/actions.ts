"use server";

/**
 * Server Actions d'authentification et de gestion de compte.
 * Chaque action : (1) authentifie quand c'est nécessaire, (2) limite le débit, (3) valide avec zod, (4) revalide.
 * Les messages d'erreur sont volontairement génériques (pas d'énumération de comptes).
 */
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { oauthAccounts, sessions, users } from "@/db/schema";
import { newId } from "@/lib/ids";
import { passwordResetEmail, sendEmail, welcomeEmail } from "@/lib/email";
import { absoluteUrl } from "./app-url";
import type { FormState } from "./form-state";
import { hashPassword, needsRehash, verifyPassword, verifyPasswordDummy } from "./password";
import { clearRateLimit, formatRetryAfter, hitRateLimit, peekRateLimit, type RateLimitName } from "./rate-limit";
import { isOAuthProvider } from "./providers";
import { postLoginRedirect, safeNextPath } from "./redirect";
import { getClientIp } from "./request";
import {
  createSession,
  getCurrentSession,
  invalidateAllUserSessions,
  invalidateCurrentSession,
  invalidateSession,
} from "./session";
import {
  consumeAuthToken,
  countOtherActiveAdmins,
  emailVerificationUrl,
  findUserByEmail,
  isUniqueViolation,
  issueAuthToken,
  PASSWORD_RESET_TTL_MINUTES,
  peekAuthToken,
} from "./users";
import {
  DELETE_CONFIRMATION,
  changePasswordSchema,
  fieldErrorsOf,
  loginSchema,
  profileSchema,
  registerSchema,
  requestResetSchema,
  resetPasswordSchema,
} from "./validation";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function tooMany(retryAfterSeconds: number): FormState {
  return {
    ok: false,
    message: `Trop de tentatives. Réessayez ${formatRetryAfter(retryAfterSeconds)}.`,
  };
}

/* ------------------------------------------------------------------ */
/* Inscription                                                         */
/* ------------------------------------------------------------------ */

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const next = safeNextPath(text(formData, "next"));
  const raw = { name: text(formData, "name"), email: text(formData, "email"), password: text(formData, "password"), terms: text(formData, "terms") };
  const values = { name: raw.name, email: raw.email };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error), values };

  const ip = await getClientIp();
  const limit = await hitRateLimit("registerIp", ip);
  if (!limit.allowed) return { ...tooMany(limit.retryAfterSeconds), values };

  const { name, email, password } = parsed.data;
  // Le hachage a lieu dans tous les cas : le temps de réponse ne révèle pas si l'adresse est déjà utilisée.
  const passwordHash = await hashPassword(password);
  const id = newId();
  try {
    await db.insert(users).values({ id, email, passwordHash, name, role: "student" });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        message:
          "Impossible de créer le compte avec ces informations. Si vous avez déjà un compte, connectez-vous ou réinitialisez votre mot de passe.",
        values,
      };
    }
    throw error;
  }

  await invalidateCurrentSession();
  await createSession(id);

  const verifyToken = await issueAuthToken(id, "email_verify");
  const mail = welcomeEmail({ name, dashboardUrl: absoluteUrl("/tableau-de-bord"), verifyUrl: emailVerificationUrl(verifyToken) });
  await sendEmail({ to: email, ...mail });

  redirect(postLoginRedirect("student", next));
}

/* ------------------------------------------------------------------ */
/* Connexion / déconnexion                                             */
/* ------------------------------------------------------------------ */

const LOGIN_FAILURE = "Adresse e-mail ou mot de passe incorrect.";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const next = safeNextPath(text(formData, "next"));
  const parsed = loginSchema.safeParse({ email: text(formData, "email"), password: text(formData, "password") });
  const values = { email: text(formData, "email") };
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error), values };

  const { email, password } = parsed.data;
  const ip = await getClientIp();
  const pairKey = `${email}|${ip}`;

  const checks: Array<[RateLimitName, string]> = [
    ["loginEmailIp", pairKey],
    ["loginEmail", email],
    ["loginIp", ip],
  ];
  for (const [name, subject] of checks) {
    const state = await peekRateLimit(name, subject);
    if (!state.allowed) return { ...tooMany(state.retryAfterSeconds), values };
  }

  const user = await findUserByEmail(email);
  const valid = user?.passwordHash && !user.disabledAt ? await verifyPassword(password, user.passwordHash) : await verifyPasswordDummy(password);

  if (!user || !valid) {
    for (const [name, subject] of checks) await hitRateLimit(name, subject);
    return { ok: false, message: LOGIN_FAILURE, values };
  }

  await clearRateLimit("loginEmailIp", pairKey);
  if (user.passwordHash && needsRehash(user.passwordHash)) {
    await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, user.id));
  }

  // Nouvelle session à chaque connexion (anti-fixation) ; l'éventuelle session précédente de ce navigateur est supprimée.
  await invalidateCurrentSession();
  await createSession(user.id);
  redirect(postLoginRedirect(user.role, next));
}

/** Déconnexion : utilisée comme `action` d'un `<form>` par le menu utilisateur. */
export async function logoutAction(): Promise<void> {
  await invalidateCurrentSession();
  redirect("/connexion?message=deconnexion");
}

/* ------------------------------------------------------------------ */
/* Mot de passe oublié / réinitialisation                              */
/* ------------------------------------------------------------------ */

const RESET_REQUESTED =
  "Si un compte correspond à cette adresse, un e-mail contenant un lien de réinitialisation vient de vous être envoyé. Pensez à vérifier vos courriers indésirables.";

export async function requestPasswordResetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = requestResetSchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error), values: { email: text(formData, "email") } };
  const { email } = parsed.data;

  const ip = await getClientIp();
  const ipLimit = await hitRateLimit("resetRequestIp", ip);
  if (!ipLimit.allowed) return { ...tooMany(ipLimit.retryAfterSeconds), values: { email } };

  // Au-delà de la limite par adresse, on répond pareil sans rien envoyer (ni confirmation, ni refus).
  const emailLimit = await hitRateLimit("resetRequestEmail", email);
  if (emailLimit.allowed) {
    const user = await findUserByEmail(email);
    if (user && !user.disabledAt) {
      const token = await issueAuthToken(user.id, "password_reset");
      const mail = passwordResetEmail({
        name: user.name,
        url: absoluteUrl(`/reinitialiser/${token}`),
        expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
      });
      await sendEmail({ to: user.email, ...mail });
    }
  }
  return { ok: true, message: RESET_REQUESTED };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    token: text(formData, "token"),
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };

  const ip = await getClientIp();
  const limit = await hitRateLimit("resetSubmitIp", ip);
  if (!limit.allowed) return tooMany(limit.retryAfterSeconds);

  const { token, password } = parsed.data;
  // Valide d'abord : une faute de saisie ne doit pas consommer le lien.
  if (!(await peekAuthToken(token, "password_reset"))) {
    return { ok: false, message: "Ce lien n'est plus valide ou a déjà été utilisé. Demandez-en un nouveau." };
  }
  const passwordHash = await hashPassword(password);
  const consumed = await consumeAuthToken(token, "password_reset");
  if (!consumed) return { ok: false, message: "Ce lien n'est plus valide ou a déjà été utilisé. Demandez-en un nouveau." };

  const now = new Date();
  const [user] = await db
    .update(users)
    .set({ passwordHash, emailVerifiedAt: now, updatedAt: now })
    .where(eq(users.id, consumed.userId))
    .returning({ id: users.id });
  if (user) await invalidateAllUserSessions(user.id);

  await invalidateCurrentSession();
  redirect("/connexion?message=mot_de_passe_modifie");
}

/* ------------------------------------------------------------------ */
/* Compte connecté                                                     */
/* ------------------------------------------------------------------ */

async function currentOrRedirect() {
  const current = await getCurrentSession();
  if (!current) redirect("/connexion?next=%2Fparametres");
  return current;
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { session, user } = await currentOrRedirect();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: text(formData, "currentPassword") || undefined,
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };

  if (user.passwordHash) {
    const state = await peekRateLimit("passwordCheckUser", user.id);
    if (!state.allowed) return tooMany(state.retryAfterSeconds);
    const current = parsed.data.currentPassword ?? "";
    if (!(await verifyPassword(current, user.passwordHash))) {
      await hitRateLimit("passwordCheckUser", user.id);
      return { ok: false, fieldErrors: { currentPassword: "Le mot de passe actuel est incorrect." } };
    }
    await clearRateLimit("passwordCheckUser", user.id);
  }

  await db.update(users).set({ passwordHash: await hashPassword(parsed.data.password), updatedAt: new Date() }).where(eq(users.id, user.id));
  // Les autres appareils doivent se reconnecter avec le nouveau mot de passe.
  await invalidateAllUserSessions(user.id, { exceptSessionId: session.id });
  revalidatePath("/parametres");
  return { ok: true, message: user.passwordHash ? "Votre mot de passe a été modifié." : "Votre mot de passe a été défini." };
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await currentOrRedirect();
  const raw = {
    name: text(formData, "name"),
    headline: text(formData, "headline"),
    bio: text(formData, "bio"),
    avatarUrl: text(formData, "avatarUrl"),
  };
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrorsOf(parsed.error), values: raw };

  await db.update(users).set({ ...parsed.data, updatedAt: new Date() }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  return { ok: true, message: "Votre profil a été mis à jour.", values: raw };
}

export async function unlinkOAuthAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await currentOrRedirect();
  const provider = text(formData, "provider");
  if (!isOAuthProvider(provider)) return { ok: false, message: "Fournisseur inconnu." };

  const accounts = await db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, user.id));
  const target = accounts.find((account) => account.provider === provider);
  if (!target) return { ok: false, message: "Ce compte n'est pas lié à votre profil." };

  const otherMethods = accounts.length - 1 + (user.passwordHash ? 1 : 0);
  if (otherMethods < 1) {
    return {
      ok: false,
      message: "C'est votre seul moyen de connexion. Définissez d'abord un mot de passe ou liez un autre compte, puis réessayez.",
    };
  }
  await db
    .delete(oauthAccounts)
    .where(and(eq(oauthAccounts.userId, user.id), eq(oauthAccounts.provider, target.provider), eq(oauthAccounts.providerUserId, target.providerUserId)));
  revalidatePath("/parametres");
  // Le bouton « Délier » disparaît avec la ligne : le message passe donc par l'URL.
  redirect("/parametres?message=compte_delie");
}

/** Révoque une session précise de l'utilisateur (bouton « Déconnecter » de la liste des sessions). */
export async function revokeSessionAction(formData: FormData): Promise<void> {
  const { session, user } = await currentOrRedirect();
  const id = text(formData, "sessionId");
  if (id && id !== session.id) {
    await db.delete(sessions).where(and(eq(sessions.id, id), eq(sessions.userId, user.id)));
  } else if (id === session.id) {
    await invalidateSession(id);
    redirect("/connexion?message=deconnexion");
  }
  revalidatePath("/parametres");
}

export async function logoutOtherSessionsAction(): Promise<void> {
  const { session, user } = await currentOrRedirect();
  await invalidateAllUserSessions(user.id, { exceptSessionId: session.id });
  revalidatePath("/parametres");
}

export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await currentOrRedirect();
  if (text(formData, "confirmation").trim() !== DELETE_CONFIRMATION) {
    return { ok: false, fieldErrors: { confirmation: `Saisissez « ${DELETE_CONFIRMATION} » pour confirmer.` } };
  }
  if (user.passwordHash) {
    const state = await peekRateLimit("passwordCheckUser", user.id);
    if (!state.allowed) return tooMany(state.retryAfterSeconds);
    if (!(await verifyPassword(text(formData, "password"), user.passwordHash))) {
      await hitRateLimit("passwordCheckUser", user.id);
      return { ok: false, fieldErrors: { password: "Le mot de passe est incorrect." } };
    }
  }
  if (user.role === "admin" && (await countOtherActiveAdmins(user.id)) === 0) {
    return { ok: false, message: "Vous êtes le dernier administrateur : désignez-en un autre avant de supprimer ce compte." };
  }

  await invalidateCurrentSession();
  await db.delete(users).where(eq(users.id, user.id));
  redirect("/connexion?message=compte_supprime");
}
