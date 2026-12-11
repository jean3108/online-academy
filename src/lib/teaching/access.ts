/**
 * Garde-fous communs aux Server Actions et pages de l'espace enseignant.
 * Chaque action : authentifie → autorise (propriété de la ressource) → valide (zod) → écrit.
 */
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import type { BatchItem } from "drizzle-orm/batch";
import { db } from "@/db";
import { courses, type Course, type User } from "@/db/schema";
import { canManageCourse, getCurrentUser, isTeacher, requireRole } from "@/lib/auth";

/** Erreur « métier » : son message est affiché tel quel à l'utilisateur. */
export class ActionError extends Error {}

export type ActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; error: string };

/** Exécute une action en convertissant les erreurs métier / de validation en `{ ok: false, error }`. */
export async function run<T extends object = object>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    if (e instanceof ActionError) return { ok: false, error: e.message };
    if (e instanceof ZodError) return { ok: false, error: e.issues[0]?.message ?? "Données invalides." };
    if (e && typeof e === "object" && "digest" in e && String((e as { digest?: unknown }).digest).startsWith("NEXT_")) throw e; // redirect / notFound
    console.error("[teaching]", e);
    return { ok: false, error: "Une erreur est survenue. Veuillez réessayer." };
  }
}

/** Enseignant (ou admin) connecté, sinon erreur. */
export async function teacherOrThrow(): Promise<User> {
  const user = await getCurrentUser();
  if (!user || user.disabledAt || !isTeacher(user)) throw new ActionError("Accès refusé : réservé aux enseignants.");
  return user;
}

/** Charge le cours et vérifie que l'utilisateur peut le gérer (admin, auteur ou co-enseignant). */
export async function courseOrThrow(courseId: string): Promise<{ user: User; course: Course }> {
  const user = await teacherOrThrow();
  if (typeof courseId !== "string" || !courseId) throw new ActionError("Cours introuvable.");
  const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course || !(await canManageCourse(user, courseId))) throw new ActionError("Cours introuvable ou accès refusé.");
  return { user, course };
}

/** Pour les pages : 404 si le cours n'existe pas OU si l'utilisateur ne peut pas le gérer (pas de fuite d'existence). */
export async function getManagedCourse(courseId: string): Promise<{ user: User; course: Course }> {
  const user = await requireRole("teacher");
  const [course] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
  if (!course || !(await canManageCourse(user, courseId))) notFound();
  return { user, course };
}

/** Marque le cours comme modifié ; pour un cours importé depuis des fichiers, renseigne `appEditedAt`. */
export async function touchCourse(course: Pick<Course, "id" | "source">): Promise<void> {
  const now = new Date();
  await db
    .update(courses)
    .set(course.source === "file" ? { updatedAt: now, appEditedAt: now } : { updatedAt: now })
    .where(eq(courses.id, course.id));
}

/** Même chose, sous forme d'instruction utilisable dans `db.batch`. */
export function touchCourseStmt(course: Pick<Course, "id" | "source">) {
  const now = new Date();
  return db
    .update(courses)
    .set(course.source === "file" ? { updatedAt: now, appEditedAt: now } : { updatedAt: now })
    .where(eq(courses.id, course.id));
}

export async function audit(actorId: string, action: string, entity: string, entityId: string, meta?: Record<string, unknown>) {
  const { auditLog } = await import("@/db/schema");
  const { newId } = await import("@/lib/ids");
  await db.insert(auditLog).values({ id: newId(), actorId, action, entity, entityId, meta: meta ?? null }).catch(() => undefined);
}


/** `db.batch` (une transaction, un aller-retour) accepte une liste ; ne fait rien si elle est vide. */
export async function batch(stmts: BatchItem<"sqlite">[]): Promise<void> {
  if (stmts.length === 0) return;
  await db.batch(stmts as [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]]);
}
