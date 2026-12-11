"use client";
import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.ComponentProps<typeof LabelPrimitive.Root> {
  /** Ajoute un astérisque (masqué aux lecteurs d'écran : utilisez aussi `required` sur le champ). */
  required?: boolean;
}

export function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root className={cn("text-sm font-medium leading-none text-fg peer-disabled:opacity-60", className)} {...props}>
      {children}
      {required ? (
        <span aria-hidden="true" className="ml-0.5 text-danger">
          *
        </span>
      ) : null}
    </LabelPrimitive.Root>
  );
}
