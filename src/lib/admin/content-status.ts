/** État de synchronisation de content/ (lecture seule : dry-run de `syncContent`) + journal du dernier import. */
import { desc, inArray } from "drizzle-orm";
import { db } from "@/db";
import { auditLog } from "@/db/schema";
import { loadAllContent } from "@/lib/content/load";
import { syncContent, type SyncItem } from "@/lib/content/sync";

export type ContentState = "new" | "modified" | "uptodate" | "app-edited" | "error";
export interface ContentRow {
  kind: SyncItem["kind"];
  slug: string;
  title: string;
  state: ContentState;
  reason?: string;
  lessons?: number;
}

export async function getContentStatus() {
  const content = loadAllContent();
  const summary = await syncContent({ dryRun: true });
  const titles = new Map<string, string>();
  const lessons = new Map<string, number>();
  for (const c of content.courses) {
    titles.set(`course:${c.slug}`, c.data?.title ?? c.slug);
    lessons.set(c.slug, c.modules.reduce((n, m) => n + m.lessons.length, 0));
  }
  for (const p of content.programs) titles.set(`program:${p.slug}`, p.data?.title ?? p.slug);
  for (const sc of content.schools) titles.set(`school:${sc.slug}`, sc.data?.name ?? sc.slug);

  const rows: ContentRow[] = summary.items.map((item) => {
    let state: ContentState;
    if (item.status === "created") state = "new";
    else if (item.status === "updated") state = "modified";
    else if (item.status === "unchanged") state = "uptodate";
    else if (item.status === "skipped") state = "app-edited";
    else state = "error";
    return { kind: item.kind, slug: item.slug, title: titles.get(`${item.kind}:${item.slug}`) ?? item.slug, state, reason: item.reason, lessons: item.kind === "course" ? lessons.get(item.slug) : undefined };
  });
  return { rows, issues: summary.issues, missingFromFiles: summary.missingFromFiles, counts: summary.counts };
}

export async function getLastSyncs(limit = 5) {
  return db
    .select()
    .from(auditLog)
    .where(inArray(auditLog.action, ["content.sync", "content.sync_failed"]))
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);
}
