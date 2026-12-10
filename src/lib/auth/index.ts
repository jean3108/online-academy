/**
 * CONTRAT d'authentification utilisé par toute l'application.
 * (Implémentation provisoire : remplacée par le module d'auth complet.)
 */
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role, User } from "@/db/schema";

/** Utilisateur de la requête courante (ou `null`). Mémoïsé par requête. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  return null;
});

/** Exige un utilisateur connecté, sinon redirige vers /connexion?next=... */
export async function requireUser(next?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return user;
}

/** Exige l'un des rôles donnés (un admin passe toujours). */
export async function requireRole(...roles: Role[]): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin" && !roles.includes(user.role)) redirect("/tableau-de-bord");
  return user;
}

export function isAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "admin";
}

export function isTeacher(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "teacher" || user?.role === "admin";
}

/** Vrai si l'utilisateur peut administrer ce cours (admin, auteur ou co-enseignant). */
export async function canManageCourse(user: User | null, courseId: string): Promise<boolean> {
  void courseId;
  return isAdmin(user);
}
