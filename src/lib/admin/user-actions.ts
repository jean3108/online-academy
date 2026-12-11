"use server";

import { revalidatePath } from "next/cache";
import { randomInt } from "node:crypto";
import { and, count, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users, type Role } from "@/db/schema";
import { requireRole, hashPassword, invalidateAllUserSessions } from "@/lib/auth";
import { isUniqueViolation, countOtherActiveAdmins } from "@/lib/auth/users";
import { emailSchema, fieldErrorsOf, nameSchema, newPasswordSchema } from "@/lib/auth/validation";
import { sendEmail, escapeHtml } from "@/lib/email";
import { newId } from "@/lib/ids";
import { logAudit } from "./audit";
import { fail, ok, str, bool, type ActionResult } from "./result";

const roleSchema = z.enum(["student", "teacher", "admin"]);
const idSchema = z.string().min(1).max(64);
const ROLE_LABEL: Record<Role, string> = { student: "étudiant", teacher: "enseignant", admin: "administrateur" };

async function loadTarget(userId: string) {
  const parsed = idSchema.safeParse(userId);
  if (!parsed.success) return null;
  const [target] = await db.select().from(users).where(eq(users.id, parsed.data)).limit(1);
  return target ?? null;
}

export async function changeUserRole(userId: string, role: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = roleSchema.safeParse(role);
  if (!parsed.success) return fail("Rôle inconnu.");
  const target = await loadTarget(userId);
  if (!target) return fail("Utilisateur introuvable.");
  if (target.id === admin.id && parsed.data !== "admin") return fail("Vous ne pouvez pas modifier votre propre rôle : demandez à un autre administrateur.");
  if (target.role === "admin" && parsed.data !== "admin" && (await countOtherActiveAdmins(target.id)) === 0) {
    return fail("Impossible de rétrograder le dernier administrateur actif.");
  }
  if (target.role === parsed.data) return ok("Rôle inchangé.");
  await db.update(users).set({ role: parsed.data, updatedAt: new Date() }).where(eq(users.id, target.id));
  await logAudit(admin.id, "user.role_changed", "user", target.id, { from: target.role, to: parsed.data, email: target.email });
  revalidatePath("/admin/utilisateurs");
  revalidatePath(`/admin/utilisateurs/${target.id}`);
  return ok(`${target.name} est désormais ${ROLE_LABEL[parsed.data]}.`);
}

export async function setUserDisabled(userId: string, disabled: boolean): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const target = await loadTarget(userId);
  if (!target) return fail("Utilisateur introuvable.");
  if (disabled) {
    if (target.id === admin.id) return fail("Vous ne pouvez pas désactiver votre propre compte.");
    if (target.role === "admin" && !target.disabledAt && (await countOtherActiveAdmins(target.id)) === 0) {
      return fail("Impossible de désactiver le dernier administrateur actif.");
    }
    await db.update(users).set({ disabledAt: new Date(), updatedAt: new Date() }).where(eq(users.id, target.id));
    await invalidateAllUserSessions(target.id);
  } else {
    await db.update(users).set({ disabledAt: null, updatedAt: new Date() }).where(eq(users.id, target.id));
  }
  await logAudit(admin.id, disabled ? "user.disabled" : "user.enabled", "user", target.id, { email: target.email });
  revalidatePath("/admin/utilisateurs");
  revalidatePath(`/admin/utilisateurs/${target.id}`);
  return ok(disabled ? `Le compte de ${target.name} est désactivé.` : `Le compte de ${target.name} est réactivé.`);
}

export async function signOutUserEverywhere(userId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const target = await loadTarget(userId);
  if (!target) return fail("Utilisateur introuvable.");
  await invalidateAllUserSessions(target.id);
  await logAudit(admin.id, "user.sessions_revoked", "user", target.id, { email: target.email });
  revalidatePath(`/admin/utilisateurs/${target.id}`);
  return ok(`${target.name} a été déconnecté de tous ses appareils.`);
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const target = await loadTarget(userId);
  if (!target) return fail("Utilisateur introuvable.");
  if (target.id === admin.id) return fail("Vous ne pouvez pas supprimer votre propre compte depuis l'administration.");
  if (target.role === "admin" && !target.disabledAt && (await countOtherActiveAdmins(target.id)) === 0) {
    return fail("Impossible de supprimer le dernier administrateur actif.");
  }
  const [{ n: admins }] = await db.select({ n: count() }).from(users).where(and(eq(users.role, "admin"), isNull(users.disabledAt)));
  if (target.role === "admin" && admins <= 1 && !target.disabledAt) return fail("Impossible de supprimer le dernier administrateur.");
  await invalidateAllUserSessions(target.id);
  await db.delete(users).where(eq(users.id, target.id));
  await logAudit(admin.id, "user.deleted", "user", target.id, { email: target.email, role: target.role });
  revalidatePath("/admin/utilisateurs");
  return ok(`Le compte de ${target.name} a été supprimé.`, { redirectTo: "/admin/utilisateurs" });
}

const createSchema = z.object({ name: nameSchema, email: emailSchema, role: roleSchema, password: z.union([z.literal(""), newPasswordSchema]) });

/** Mot de passe provisoire lisible (sans caractères ambigus), tiré avec un générateur cryptographique. */
function provisionalPassword(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 14; i++) out += alphabet[randomInt(alphabet.length)];
  return out;
}

export async function createUser(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = createSchema.safeParse({ name: str(form, "name"), email: str(form, "email"), role: str(form, "role") || "student", password: str(form, "password") });
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrorsOf(parsed.error));
  const typed = parsed.data.password;
  const password = typed || provisionalPassword();
  const id = newId();
  try {
    await db.insert(users).values({
      id,
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role,
      passwordHash: await hashPassword(password),
      emailVerifiedAt: new Date(),
    });
  } catch (error) {
    if (isUniqueViolation(error)) return fail("Un compte existe déjà avec cette adresse e-mail.", { email: "Adresse déjà utilisée." });
    throw error;
  }
  await logAudit(admin.id, "user.created", "user", id, { email: parsed.data.email, role: parsed.data.role });
  if (bool(form, "invite")) {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL ?? "";
    await sendEmail({
      to: parsed.data.email,
      subject: "Votre compte Online Academy",
      html: `<p>Bonjour ${escapeHtml(parsed.data.name)},</p><p>Un compte ${ROLE_LABEL[parsed.data.role]} vient d'être créé pour vous sur Online Academy.</p><p>Identifiant : <strong>${escapeHtml(parsed.data.email)}</strong><br/>Mot de passe provisoire : <strong>${escapeHtml(password)}</strong></p><p>Connectez-vous puis changez votre mot de passe dans vos paramètres : <a href="${escapeHtml(base)}/connexion">${escapeHtml(base)}/connexion</a></p>`,
    });
  }
  revalidatePath("/admin/utilisateurs");
  return ok(`Compte créé pour ${parsed.data.name}.`, { detail: typed ? undefined : `Mot de passe provisoire : ${password}` });
}
