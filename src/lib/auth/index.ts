/**
 * CONTRAT d'authentification utilisé par toute l'application.
 *
 * - `getCurrentUser()` : utilisateur de la requête (mémoïsé), `null` si non connecté ou compte désactivé.
 * - `requireUser()` / `requireRole()` : gardes pour pages, layouts et Server Actions.
 * - `canManageCourse()` : autorisation d'administration d'un cours.
 * - Sessions : `createSession`, `invalidateSession`, `invalidateAllUserSessions`.
 * - `getEnabledProviders()` : fournisseurs de connexion sociale configurés.
 *
 * Les Server Actions (connexion, inscription, `logoutAction`…) sont dans `@/lib/auth/actions`.
 */
import { cache } from "react";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { courseTeachers, courses, type Role, type User } from "@/db/schema";
import { getCurrentSession } from "./session";
import { safeNextPath } from "./redirect";

export {
  SESSION_COOKIE,
  createSession,
  getCurrentSession,
  invalidateAllUserSessions,
  invalidateCurrentSession,
  invalidateSession,
  type Session,
} from "./session";
export { getEnabledProviders, isProviderEnabled, oauthStartPath, PROVIDER_LABELS, type EnabledProvider } from "./providers";
export { homeForRole, postLoginRedirect, safeNextPath } from "./redirect";
export { hashPassword, verifyPassword } from "./password";

/** Utilisateur de la requête courante (ou `null`). Mémoïsé par requête. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const current = await getCurrentSession();
  return current?.user ?? null;
});

/** Exige un utilisateur connecté, sinon redirige vers /connexion?next=... */
export async function requireUser(next?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    const safeNext = safeNextPath(next);
    redirect(`/connexion${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`);
  }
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

const isCourseAuthorOrCoTeacher = cache(async (userId: string, courseId: string): Promise<boolean> => {
  const [course] = await db.select({ authorId: courses.authorId }).from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course) return false;
  if (course.authorId === userId) return true;
  const [link] = await db
    .select({ userId: courseTeachers.userId })
    .from(courseTeachers)
    .where(and(eq(courseTeachers.courseId, courseId), eq(courseTeachers.userId, userId)))
    .limit(1);
  return Boolean(link);
});

/** Vrai si l'utilisateur peut administrer ce cours (admin, auteur ou co-enseignant). */
export async function canManageCourse(user: User | null, courseId: string): Promise<boolean> {
  if (!user || user.disabledAt) return false;
  if (isAdmin(user)) return true;
  // Un compte rétrogradé au rôle étudiant perd ses droits, même s'il figure encore parmi les co-enseignants.
  if (!isTeacher(user)) return false;
  if (typeof courseId !== "string" || courseId.length === 0) return false;
  return isCourseAuthorOrCoTeacher(user.id, courseId);
}
