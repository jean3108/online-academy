"use client";
import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn, initials } from "@/lib/utils";

const sizes = { xs: "size-6 text-[10px]", sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg", xl: "size-20 text-2xl" };

export interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}

/** Photo de profil, avec les initiales en repli (image absente ou en erreur). */
export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  return (
    <AvatarPrimitive.Root className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full bg-primary-soft align-middle", sizes[size], className)}>
      {src ? <AvatarPrimitive.Image src={src} alt={name ? `Photo de ${name}` : ""} className="size-full object-cover" referrerPolicy="no-referrer" /> : null}
      <AvatarPrimitive.Fallback delayMs={src ? 300 : 0} className="flex size-full items-center justify-center font-semibold text-fg" aria-label={name ?? undefined}>
        {initials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
