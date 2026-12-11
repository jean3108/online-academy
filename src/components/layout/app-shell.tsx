import { count, desc, and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import type { User } from "@/db/schema";
import { safeInternalPath } from "@/lib/utils";
import { AppShellFrame } from "./app-shell-frame";
import { spacesForRole, type Space } from "./nav";

/**
 * Coquille des espaces connectés : barre latérale (selon l'espace), barre supérieure (recherche, notifications
 * lues en base, thème, menu utilisateur). Composant serveur : à utiliser dans les layouts d'espace.
 */
export async function AppShell({ space, user, children }: { space: Space; user: User; children: React.ReactNode }) {
  const [rows, [unread]] = await Promise.all([
    db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(8),
    db.select({ n: count() }).from(notifications).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt))),
  ]);

  return (
    <AppShellFrame
      space={space}
      spaces={spacesForRole(user.role)}
      user={{ name: user.name, email: user.email, avatarUrl: user.avatarUrl }}
      unreadCount={unread?.n ?? 0}
      notifications={rows.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        url: n.url && safeInternalPath(n.url, "") ? safeInternalPath(n.url, "") : null,
        read: n.readAt !== null,
        createdAt: n.createdAt.toISOString(),
      }))}
    >
      {children}
    </AppShellFrame>
  );
}
