import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "neutral" | "primary" | "accent" | "success" | "warning" | "danger" | "info" | "outline";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-subtle text-fg border border-border",
  primary: "bg-primary-soft text-fg border border-transparent",
  accent: "bg-accent-soft text-fg border border-transparent",
  success: "bg-success-soft text-success border border-transparent",
  warning: "bg-warning-soft text-warning border border-transparent",
  danger: "bg-danger-soft text-danger border border-transparent",
  info: "bg-info-soft text-info border border-transparent",
  outline: "border border-border-strong text-muted bg-transparent",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "neutral", className, ...props }: BadgeProps) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap", variants[variant], className)} {...props} />;
}
