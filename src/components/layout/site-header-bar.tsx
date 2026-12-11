"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isActive, type NavLink, type Space } from "./nav";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu, type UserSummary } from "./user-menu";

export interface SiteHeaderBarProps {
  /** Logo / co-branding, rendu côté serveur. */
  logo: React.ReactNode;
  links: NavLink[];
  user: UserSummary | null;
  /** Lien vers l'espace de l'utilisateur (tableau de bord…). */
  homeHref: string;
  otherSpaces: Space[];
  /** Lien « quitter le mode école » si l'école vient du cookie. */
  leaveBrandHref?: string;
  brandName?: string;
}

const linkClass = "rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-primary-soft aria-[current=page]:text-fg";

export function SiteHeaderBar({ logo, links, user, homeHref, otherSpaces, leaveBrandHref, brandName }: SiteHeaderBarProps) {
  const pathname = usePathname();
  // Le menu mobile se referme de lui-même à chaque navigation : il n'est « ouvert » que pour le chemin où on l'a ouvert.
  const [openPath, setOpenPath] = React.useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (value: boolean) => setOpenPath(value ? pathname : null);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur supports-[backdrop-filter]:bg-bg/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label="Accueil Online Academy">
          {logo}
        </Link>
        <nav aria-label="Navigation principale" className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass} aria-current={isActive(pathname, l) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          {leaveBrandHref ? (
            <a href={leaveBrandHref} className="mr-1 hidden rounded-md px-2 py-1 text-xs text-muted underline underline-offset-2 hover:text-fg lg:inline">
              Quitter {brandName ?? "le mode école"}
            </a>
          ) : null}
          <ThemeToggle />
          {user ? (
            <>
              <Link href={homeHref} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:inline-flex")}>
                Mon espace
              </Link>
              <UserMenu user={user} otherSpaces={otherSpaces} />
            </>
          ) : (
            <>
              <Link href="/connexion" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}>
                Connexion
              </Link>
              <Link href="/inscription" className={cn(buttonVariants({ variant: "primary", size: "sm" }), "hidden sm:inline-flex")}>
                Inscription
              </Link>
            </>
          )}
          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            <DialogPrimitive.Trigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Ouvrir le menu">
                <Menu aria-hidden="true" className="size-5" />
              </Button>
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="oa-fade-in fixed inset-0 z-50 bg-fg/50" />
              <DialogPrimitive.Content className="oa-slide-up fixed inset-y-0 right-0 z-50 flex w-[min(20rem,90vw)] flex-col gap-6 border-l border-border bg-surface p-5 shadow-lg focus:outline-none">
                <div className="flex items-center justify-between">
                  <DialogPrimitive.Title className="font-display text-lg font-semibold">Menu</DialogPrimitive.Title>
                  <DialogPrimitive.Close className="inline-flex size-10 items-center justify-center rounded-md hover:bg-subtle focus-visible:outline-2 focus-visible:outline-ring" aria-label="Fermer le menu">
                    <X aria-hidden="true" className="size-5" />
                  </DialogPrimitive.Close>
                </div>
                <DialogPrimitive.Description className="sr-only">Navigation principale du site</DialogPrimitive.Description>
                <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
                  {links.map((l) => (
                    <Link key={l.href} href={l.href} className={cn(linkClass, "text-base")} aria-current={isActive(pathname, l) ? "page" : undefined}>
                      {l.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-2">
                  {user ? (
                    <Link href={homeHref} className={buttonVariants({ variant: "primary" })}>
                      Mon espace
                    </Link>
                  ) : (
                    <>
                      <Link href="/inscription" className={buttonVariants({ variant: "primary" })}>
                        Inscription
                      </Link>
                      <Link href="/connexion" className={buttonVariants({ variant: "outline" })}>
                        Connexion
                      </Link>
                    </>
                  )}
                  {leaveBrandHref ? (
                    <a href={leaveBrandHref} className="text-center text-sm text-muted underline underline-offset-2">
                      Quitter {brandName ?? "le mode école"}
                    </a>
                  ) : null}
                </div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}
