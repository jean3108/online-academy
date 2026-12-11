import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertVariant = "info" | "success" | "warning" | "danger";

const styles: Record<AlertVariant, { box: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; label: string }> = {
  info: { box: "bg-info-soft border-info/40 [&_svg]:text-info", icon: Info, label: "Information" },
  success: { box: "bg-success-soft border-success/40 [&_svg]:text-success", icon: CheckCircle2, label: "Succès" },
  warning: { box: "bg-warning-soft border-warning/40 [&_svg]:text-warning", icon: AlertTriangle, label: "Attention" },
  danger: { box: "bg-danger-soft border-danger/40 [&_svg]:text-danger", icon: OctagonAlert, label: "Erreur" },
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  title?: React.ReactNode;
}

export function Alert({ variant = "info", title, className, children, ...props }: AlertProps) {
  const { box, icon: Icon, label } = styles[variant];
  return (
    <div role={variant === "danger" || variant === "warning" ? "alert" : "status"} className={cn("flex gap-3 rounded-md border p-4 text-sm text-fg", box, className)} {...props}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="sr-only">{label} : </span>
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-1", "text-fg/90")}>{children}</div> : null}
      </div>
    </div>
  );
}
