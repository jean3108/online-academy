import { db } from "@/db";
import { auditLog } from "@/db/schema";
import { newId } from "@/lib/ids";

/**
 * Journalise une action d'administration dans `audit_log`.
 * Ne lève jamais d'exception : le journal ne doit pas faire échouer l'action elle-même.
 */
export async function logAudit(
  actorId: string | null,
  action: string,
  entity?: string | null,
  entityId?: string | null,
  meta?: Record<string, unknown>,
): Promise<void> {
  try {
    await db.insert(auditLog).values({ id: newId(), actorId, action, entity: entity ?? null, entityId: entityId ?? null, meta: meta ?? {} });
  } catch (error) {
    console.error("[audit] échec de journalisation", error);
  }
}
