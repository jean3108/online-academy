import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { markAllReadAction, markNotificationReadAction } from "@/lib/notifications/actions";
import { cn, formatRelative, safeInternalPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireUser("/notifications");
  const rows = await db.select().from(s.notifications).where(eq(s.notifications.userId, user.id)).orderBy(desc(s.notifications.createdAt)).limit(100);
  const unread = rows.filter((r) => !r.readAt).length;
  return (
    <>
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} non lue${unread > 1 ? "s" : ""}` : "Vous êtes à jour."}
        actions={
          unread ? (
            <form action={markAllReadAction}>
              <Button type="submit" variant="outline">
                Tout marquer comme lu
              </Button>
            </form>
          ) : null
        }
      />
      {rows.length === 0 ? (
        <EmptyState icon={<Bell />} title="Aucune notification" description="Vous serez prévenu ici des réponses à vos questions, de vos badges et de vos certificats." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {rows.map((n) => {
            const href = n.url ? safeInternalPath(n.url, "") : "";
            const markRead = markNotificationReadAction.bind(null, n.id);
            return (
              <li key={n.id} className={cn("flex items-start gap-3 p-4", !n.readAt && "bg-primary-soft/40")}>
                <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-accent")} />
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm", !n.readAt && "font-semibold")}>
                    {!n.readAt ? <span className="sr-only">Non lue : </span> : null}
                    {href ? (
                      <Link href={href} className="hover:underline">
                        {n.title}
                      </Link>
                    ) : (
                      n.title
                    )}
                  </p>
                  {n.body ? <p className="text-sm text-muted">{n.body}</p> : null}
                  <p className="text-xs text-faint">{formatRelative(n.createdAt)}</p>
                </div>
                {!n.readAt ? (
                  <form action={markRead}>
                    <Button type="submit" variant="ghost" size="sm">
                      Marquer comme lue
                    </Button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
