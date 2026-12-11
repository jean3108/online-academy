"use client";
import * as React from "react";
import { Popover as Primitive } from "radix-ui";
import { cn } from "@/lib/utils";

export const Popover = Primitive.Root;
export const PopoverTrigger = Primitive.Trigger;
export const PopoverClose = Primitive.Close;
export const PopoverAnchor = Primitive.Anchor;

export function PopoverContent({ className, sideOffset = 8, align = "center", ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        className={cn("oa-pop-in z-50 w-72 max-w-[calc(100vw-1rem)] rounded-lg border border-border bg-surface p-4 text-fg shadow-lg focus:outline-none", className)}
        {...props}
      />
    </Primitive.Portal>
  );
}
