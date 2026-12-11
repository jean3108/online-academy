import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "./card";

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** Variation (ex. « +12 % cette semaine »). */
  trend?: { value: string; direction: "up" | "down" | "flat" };
  hint?: React.ReactNode;
  className?: string;
}

export function StatCard({ label, value, icon, trend, hint, className }: StatCardProps) {
  return (
    <Card className={cn("flex flex-col gap-2 p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon ? (
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-md bg-primary-soft text-primary [&_svg]:size-5">
            {icon}
          </span>
        ) : null}
      </div>
      <p className="font-display text-3xl font-bold tabular-nums tracking-tight">{value}</p>
      {trend || hint ? (
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
          {trend ? (
            <span className={cn("inline-flex items-center gap-1 font-medium", trend.direction === "up" && "text-success", trend.direction === "down" && "text-danger")}>
              {trend.direction === "up" ? <TrendingUp aria-hidden="true" className="size-3.5" /> : trend.direction === "down" ? <TrendingDown aria-hidden="true" className="size-3.5" /> : null}
              {trend.value}
            </span>
          ) : null}
          {hint}
        </p>
      ) : null}
    </Card>
  );
}
