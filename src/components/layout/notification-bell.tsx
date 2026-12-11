"use client";
import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatRelative } from "@/lib/utils";
import { markAllNotificationsReadAction } from "./actions";

export interface NotificationSummary {
  id: string;
  title: string;
  body: string | null;
  /** Chemin interne vérifié côté serveur, ou null. */
  url: string | null;
  read: boolean;
  /** Horodatage ISO. */
  createdAt: string;
}

/** Cloche de notifications : compteur de non-lues (lu en base) + liste des plus récentes. */
export function NotificationBell({ unreadCount, items }: { unreadCount: number; items: NotificationSummary[] }) {
  const [pending, startTransition] = React.useTransition();
  const label = unreadCount > 0 ? `Notifications : ${unreadCount} non lue${unreadCount > 1 ? "s" : ""}` : "Notifications";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className="relative">
          <Bell aria-hidden="true" className="size-5" />
          {unreadCount > 0 ? (
            <span aria-hidden="true" className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-accent-fg">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-display text-base font-semibold">Notifications</h2>
          {unreadCount > 0 ? (
            <Button variant="link" size="sm" loading={pending} onClick={() => startTransition(() => markAllNotificationsReadAction())}>
              Tout marquer comme lu
            </Button>
          ) : null}
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">Aucune notification pour le moment.</p>
        ) : (
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {items.map((n) => {
              const content = (
                <>
                  <span className="flex items-start gap-2">
                    {n.read ? null : <span aria-label="Non lue" role="img" className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />}
                    <span className="min-w-0">
                      <span className={cn("block text-sm", n.read ? "text-fg" : "font-semibold")}>{n.title}</span>
                      {n.body ? <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{n.body}</span> : null}
                      <span className="mt-1 block text-xs text-faint">{formatRelative(n.createdAt)}</span>
                    </span>
                  </span>
                </>
              );
              return (
                <li key={n.id}>
                  {n.url ? (
                    <Link href={n.url} className="block px-4 py-3 hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                      {content}
                    </Link>
                  ) : (
                    <div className="px-4 py-3">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
