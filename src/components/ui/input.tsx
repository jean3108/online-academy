import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldBase =
  "w-full rounded-md border border-border-strong bg-surface text-fg placeholder:text-faint transition-colors " +
  "hover:border-fg/40 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring " +
  "disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:outline-danger";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Marque le champ en erreur (aria-invalid + bordure). */
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ className, invalid, type = "text", ...props }, ref) {
  return <input ref={ref} type={type} aria-invalid={invalid || props["aria-invalid"]} className={cn(fieldBase, "h-10 px-3 text-sm", className)} {...props} />;
});
