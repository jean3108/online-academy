import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

export interface FieldProps {
  label: string;
  /** Doit correspondre à l'`id` du champ. Généré automatiquement si omis (utiliser alors la fonction enfant). */
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: string | null;
  required?: boolean;
  className?: string;
  /** Soit un élément (reçoit id/aria-*), soit une fonction recevant les props à poser sur le champ. */
  children: React.ReactElement<Record<string, unknown>> | ((props: FieldControlProps) => React.ReactNode);
}

export interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
}

/** Label + champ + aide + message d'erreur correctement reliés (aria-describedby, aria-invalid). */
export function Field({ label, htmlFor, hint, error, required, className, children }: FieldProps) {
  const autoId = React.useId();
  const id = htmlFor ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control: FieldControlProps = { id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined, required };
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {typeof children === "function" ? children(control) : React.cloneElement(children, { ...control, ...(children.props as object) })}
      {hint ? (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
