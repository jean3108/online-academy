import * as React from "react";
import { cn } from "@/lib/utils";

const clamp = (v: number) => Math.min(100, Math.max(0, Number.isFinite(v) ? v : 0));

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0 à 100. */
  value: number;
  /** Nom accessible de la barre (obligatoire en l'absence de label visible). */
  label?: string;
  tone?: "primary" | "success" | "accent";
  size?: "sm" | "md";
}

const tones = { primary: "bg-primary", success: "bg-success", accent: "bg-accent" };

export function Progress({ value, label = "Progression", tone = "primary", size = "md", className, ...props }: ProgressProps) {
  const v = clamp(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-valuetext={`${Math.round(v)} %`}
      className={cn("w-full overflow-hidden rounded-full bg-subtle ring-1 ring-inset ring-border", size === "sm" ? "h-1.5" : "h-2.5", className)}
      {...props}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", tones[tone])} style={{ width: `${v}%` }} />
    </div>
  );
}

export interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  tone?: "primary" | "success" | "accent";
  /** Contenu central (par défaut le pourcentage). */
  children?: React.ReactNode;
  className?: string;
}

const ringTones = { primary: "stroke-primary", success: "stroke-success", accent: "stroke-accent" };

export function ProgressRing({ value, size = 64, strokeWidth = 6, label = "Progression", tone = "primary", children, className }: ProgressRingProps) {
  const v = clamp(value);
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-valuetext={`${Math.round(v)} %`}
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={strokeWidth} className="stroke-border" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          className={cn("transition-[stroke-dashoffset] duration-500", ringTones[tone])}
        />
      </svg>
      <span className="absolute text-xs font-semibold tabular-nums text-fg">{children ?? `${Math.round(v)} %`}</span>
    </div>
  );
}
