"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Menu, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, LogoMark } from "@/components/ui/logo";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { isActive, SPACE_HOME, SPACE_ICONS, SPACE_LABELS, SPACE_NAV, type Space } from "./nav";
import { NotificationBell, type NotificationSummary } from "./notification-bell";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu, type UserSummary } from "./user-menu";

export interface AppShellFrameProps {
  space: Space;
  user: UserSummary;
  /** Espaces accessibles à l'utilisateur (dont l'espace courant). */
  spaces: Space[];
  unreadCount: number;
  notifications: NotificationSummary[];
  children: React.ReactNode;
}

const COLLAPSE_KEY = "oa_sidebar_collapsed";

function SidebarNav({ space, spaces, collapsed, onNavigate }: { space: Space; spaces: Space[]; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const sections = SPACE_NAV[space];
  return (
    <nav aria-label={SPACE_LABELS[space]} className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {sections.map((section, i) => (
        <div key={section.title ?? i} className="flex flex-col gap-1">
          {section.title && !collapsed ? <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-faint">{section.title}</p> : null}
          {section.items.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? item.label : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  collapsed && "justify-center px-0",
                  active ? "bg-primary-soft text-fg" : "text-muted hover:bg-subtle hover:text-fg",
                )}
              >
                {Icon ? <Icon aria-hidden="true" className={cn("size-[18px] shrink-0", active && "text-primary")} /> : null}
                {collapsed ? null : <span className="truncate">{item.label}</span>}
              </Link>
            );
            return collapsed ? (
              <Tooltip key={item.href} content={item.label} side="right">
                {link}
              </Tooltip>
            ) : (
              <React.Fragment key={item.href}>{link}</React.Fragment>
            );
          })}
        </div>
      ))}
      {spaces.length > 1 ? (
        <div className="mt-auto flex flex-col gap-1 border-t border-border pt-4">
          {!collapsed ? <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-faint">Changer d&apos;espace</p> : null}
          {spaces
            .filter((s) => s !== space)
            .map((s) => {
              const Icon = SPACE_ICONS[s];
              const link = (
                <Link
                  href={SPACE_HOME[s]}
                  onClick={onNavigate}
                  aria-label={collapsed ? SPACE_LABELS[s] : undefined}
                  className={cn("flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring", collapsed && "justify-center px-0")}
                >
                  <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                  {collapsed ? null : <span className="truncate">{SPACE_LABELS[s]}</span>}
                </Link>
              );
              return collapsed ? (
                <Tooltip key={s} content={SPACE_LABELS[s]} side="right">
                  {link}
                </Tooltip>
              ) : (
                <React.Fragment key={s}>{link}</React.Fragment>
              );
            })}
        </div>
      ) : null}
    </nav>
  );
}

export function AppShellFrame({ space, user, spaces, unreadCount, notifications, children }: AppShellFrameProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  // Le menu mobile se referme de lui-même à chaque navigation.
  const [mobileOpenPath, setMobileOpenPath] = React.useState<string | null>(null);
  const mobileOpen = mobileOpenPath === pathname;
  const setMobileOpen = (value: boolean) => setMobileOpenPath(value ? pathname : null);

  React.useEffect(() => {
    try {
      // Lecture de la préférence après hydratation (localStorage indisponible côté serveur).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* ignoré */
    }
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        /* ignoré */
      }
      return !c;
    });
  };

  return (
    <div className="flex min-h-screen bg-bg">
      <a href="#contenu" className="sr-only-focusable fixed left-3 top-3 z-[60] rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-fg focus:not-sr-only">
        Aller au contenu
      </a>
      {/* Barre latérale (≥ lg) */}
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:flex", collapsed ? "w-[72px]" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-border px-4", collapsed && "justify-center px-0")}>
          <Link href={SPACE_HOME[space]} aria-label="Online Academy — accueil de l'espace" className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            {collapsed ? <LogoMark size={32} /> : <Logo />}
          </Link>
        </div>
        <SidebarNav space={space} spaces={spaces} collapsed={collapsed} />
        <div className="border-t border-border p-3">
          <Button variant="ghost" size="sm" onClick={toggle} aria-pressed={collapsed} aria-label={collapsed ? "Déplier la barre latérale" : "Replier la barre latérale"} className={cn("w-full", collapsed ? "px-0" : "justify-start")}>
            {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-[18px]" /> : <PanelLeftClose aria-hidden="true" className="size-[18px]" />}
            {collapsed ? null : "Replier"}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-bg/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-bg/75 sm:gap-3 sm:px-6">
          <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogPrimitive.Trigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir la navigation">
                <Menu aria-hidden="true" className="size-5" />
              </Button>
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="oa-fade-in fixed inset-0 z-50 bg-fg/50" />
              <DialogPrimitive.Content className="oa-slide-up fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] flex-col border-r border-border bg-surface shadow-lg focus:outline-none">
                <div className="flex h-16 items-center justify-between border-b border-border px-4">
                  <DialogPrimitive.Title asChild>
                    <span className="font-display text-lg font-semibold">{SPACE_LABELS[space]}</span>
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close className="inline-flex size-10 items-center justify-center rounded-md hover:bg-subtle focus-visible:outline-2 focus-visible:outline-ring" aria-label="Fermer la navigation">
                    <X aria-hidden="true" className="size-5" />
                  </DialogPrimitive.Close>
                </div>
                <DialogPrimitive.Description className="sr-only">Menu de navigation de l&apos;espace</DialogPrimitive.Description>
                <SidebarNav space={space} spaces={spaces} collapsed={false} onNavigate={() => setMobileOpen(false)} />
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>

          <Link href={SPACE_HOME[space]} className="lg:hidden" aria-label="Accueil de l'espace">
            <LogoMark size={30} />
          </Link>

          <form action="/cours" method="get" role="search" className="relative ml-auto hidden max-w-md flex-1 sm:ml-2 sm:block">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              aria-label="Rechercher un cours"
              placeholder="Rechercher un cours…"
              className="h-10 w-full rounded-md border border-border bg-subtle pl-9 pr-3 text-sm text-fg placeholder:text-faint hover:border-border-strong focus-visible:border-ring focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-ring"
            />
          </form>

          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            <Button asChild variant="ghost" size="icon" className="sm:hidden">
              <Link href="/cours" aria-label="Rechercher un cours">
                <Search aria-hidden="true" className="size-5" />
              </Link>
            </Button>
            <ThemeToggle />
            <NotificationBell unreadCount={unreadCount} items={notifications} />
            <UserMenu user={user} otherSpaces={spaces.filter((s) => s !== space)} />
          </div>
        </header>
        <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 focus:outline-none sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
