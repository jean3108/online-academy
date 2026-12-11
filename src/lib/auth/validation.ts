/** Schémas zod des formulaires d'authentification. Module pur. */
import { z } from "zod";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./password";

/** Forme canonique d'une adresse e-mail (clé d'unicité des comptes). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const emailSchema = z
  .string({ error: "Indiquez votre adresse e-mail." })
  .trim()
  .toLowerCase()
  .min(1, "Indiquez votre adresse e-mail.")
  .max(254, "Cette adresse e-mail est trop longue.")
  .pipe(z.email("Cette adresse e-mail ne semble pas valide."));

export const newPasswordSchema = z
  .string({ error: "Choisissez un mot de passe." })
  .min(MIN_PASSWORD_LENGTH, `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`)
  .max(MAX_PASSWORD_LENGTH, `Le mot de passe ne peut pas dépasser ${MAX_PASSWORD_LENGTH} caractères.`);

export const nameSchema = z
  .string({ error: "Indiquez votre nom." })
  .trim()
  .min(2, "Votre nom doit contenir au moins 2 caractères.")
  .max(80, "Votre nom ne peut pas dépasser 80 caractères.")
  .regex(/^[^\u0000-\u001f\u007f<>]*$/, "Votre nom contient des caractères non autorisés.");

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  terms: z.literal("on", { error: "Vous devez accepter les conditions générales d'utilisation pour créer un compte." }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "Saisissez votre mot de passe." })
    .min(1, "Saisissez votre mot de passe.")
    .max(MAX_PASSWORD_LENGTH, "Mot de passe trop long."),
});

export const requestResetSchema = z.object({ email: emailSchema });

const confirmedPassword = {
  password: newPasswordSchema,
  confirm: z.string({ error: "Confirmez votre mot de passe." }),
};

export const resetPasswordSchema = z
  .object({ token: z.string().min(1).max(200), ...confirmedPassword })
  .refine((data) => data.password === data.confirm, { path: ["confirm"], error: "Les deux mots de passe ne correspondent pas." });

export const changePasswordSchema = z
  .object({ currentPassword: z.string().max(MAX_PASSWORD_LENGTH).optional(), ...confirmedPassword })
  .refine((data) => data.password === data.confirm, { path: ["confirm"], error: "Les deux mots de passe ne correspondent pas." });

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value.length === 0 ? null : value))
    .nullable()
    .optional()
    .transform((value) => value ?? null);

export const profileSchema = z.object({
  name: nameSchema,
  headline: optionalText(120, "L'accroche ne peut pas dépasser 120 caractères."),
  bio: optionalText(1000, "La présentation ne peut pas dépasser 1000 caractères."),
  avatarUrl: z
    .string()
    .trim()
    .max(500, "Cette adresse est trop longue.")
    .refine((value) => value.length === 0 || isHttpsImageUrl(value), "Indiquez l'adresse complète d'une image, commençant par https://")
    .transform((value) => (value.length === 0 ? null : value))
    .nullable()
    .optional()
    .transform((value) => value ?? null),
});

/** N'accepte que des URL https bien formées (pas de `javascript:`, `data:`…). */
export function isHttpsImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".") && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Texte à saisir pour confirmer la suppression du compte. */
export const DELETE_CONFIRMATION = "SUPPRIMER";

/** Convertit une erreur zod en `{ champ: premier message }`. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = typeof issue.path[0] === "string" ? issue.path[0] : "_";
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
