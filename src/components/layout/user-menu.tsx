"use client";
import * as React from "react";
import Link from "next/link";
import { LogOut, Settings, User as UserIcon } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/lib/auth/actions";
import { SPACE_HOME, SPACE_ICONS, SPACE_LABELS, type Space } from "./nav";

export interface UserSummary {
  name: string;
  email: string;
  avatarUrl: string | null;
}

export interface UserMenuProps {
  user: UserSummary;
  /** Espaces accessibles (hors espace courant) pour basculer. */
  otherSpaces: Space[];
}

/** Menu utilisateur : profil, paramètres, changement d'espace, déconnexion. */
export function UserMenu({ user, otherSpaces }: UserMenuProps) {
  const formId = React.useId();
  return (
    <>
      <form id={formId} action={logoutAction} className="hidden" />
      <DropdownMenu>
        <DropdownMenuTrigger
          className="inline-flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={`Menu de ${user.name}`}
        >
          <Avatar name={user.name} src={user.avatarUrl} size="md" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profil">
              <UserIcon aria-hidden="true" /> Mon profil
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/parametres">
              <Settings aria-hidden="true" /> Paramètres
            </Link>
          </DropdownMenuItem>
          {otherSpaces.length > 0 ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Changer d&apos;espace</DropdownMenuLabel>
              {otherSpaces.map((space) => {
                const Icon = SPACE_ICONS[space];
                return (
                  <DropdownMenuItem key={space} asChild>
                    <Link href={SPACE_HOME[space]}>
                      <Icon aria-hidden="true" /> {SPACE_LABELS[space]}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild danger>
            <button type="submit" form={formId} className="w-full">
              <LogOut aria-hidden="true" /> Se déconnecter
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
