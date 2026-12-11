"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { syncContent } from "@/lib/content/sync";
import { logAudit } from "./audit";
import { fail, ok, str, bool, type ActionResult } from "./result";

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);

/** Lance l'import de content/ en base (tout, ou un seul cours), éventuellement en forçant l'écrasement. */
export async function runContentSync(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const scope = str(form, "course");
  const course = scope && scope !== "all" ? slugSchema.safeParse(scope) : null;
  if (course && !course.success) return fail("Identifiant de cours invalide.");
  const force = bool(form, "force");
  try {
    const summary = await syncContent({ force, course: course?.success ? course.data : undefined });
    const failed = summary.counts.error;
    await logAudit(admin.id, "content.sync", "content", course?.success ? course.data : "all", {
      force,
      counts: summary.counts,
      durationMs: summary.durationMs,
      missingFromFiles: summary.missingFromFiles,
      errors: summary.issues.filter((i) => i.level === "error").length,
      items: summary.items.filter((i) => i.status !== "unchanged").slice(0, 60).map((i) => ({ kind: i.kind, slug: i.slug, status: i.status, reason: i.reason ?? null })),
    });
    for (const path of ["/admin/contenu", "/admin/cours", "/admin/parcours", "/admin/ecoles", "/cours", "/parcours", "/ecoles", "/"]) revalidatePath(path);
    const c = summary.counts;
    const text = `Import terminé en ${Math.max(1, Math.round(summary.durationMs / 100) / 10)} s : ${c.created} créé(s), ${c.updated} mis à jour, ${c.unchanged} inchangé(s), ${c.skipped} ignoré(s), ${c.error} en erreur.`;
    return failed > 0 ? fail(text) : ok(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await logAudit(admin.id, "content.sync_failed", "content", scope || "all", { force, error: message.slice(0, 500) });
    return fail(`L'import a échoué : ${message}`);
  }
}
