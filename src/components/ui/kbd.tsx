import * as React from "react";
import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <kbd className={cn("inline-flex min-w-6 items-center justify-center rounded-sm border border-border-strong border-b-2 bg-surface-2 px-1.5 py-0.5 font-mono text-xs font-medium text-fg", className)} {...props} />;
}
