import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogoProps {
  /** `mark` : pictogramme seul ; `full` : pictogramme + logotype. */
  variant?: "full" | "mark";
  className?: string;
  /** Taille du pictogramme en px. */
  size?: number;
}

/** Pictogramme original : un « O » ouvert dont l'arc se prolonge en trait ascendant (progression), orné d'un point d'étincelle. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn("shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M22.5 10.2A8 8 0 1 0 24 16" className="stroke-primary-fg" strokeWidth="3" strokeLinecap="round" />
      <path d="M17 17.5 24.5 8" className="stroke-primary-fg" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24.5" cy="8" r="2.4" className="fill-accent" />
    </svg>
  );
}

export function Logo({ variant = "full", size = 32, className }: LogoProps) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex", className)} role="img" aria-label="Online Academy">
        <LogoMark size={size} />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      <span className="font-display text-lg font-bold leading-none tracking-tight">
        Online <span className="text-primary">Academy</span>
      </span>
    </span>
  );
}
