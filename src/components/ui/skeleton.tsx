import * as React from "react";
import { cn } from "@/lib/utils";

/** Zone de chargement. Décoratif (aria-hidden) : annoncez le chargement par ailleurs si nécessaire. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative overflow-hidden rounded-md bg-subtle before:absolute before:inset-0 before:-translate-x-full before:animate-[oa-shimmer_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-surface/60 before:to-transparent", className)}
      {...props}
    />
  );
}
