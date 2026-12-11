"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button, type ButtonProps } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, type FieldControlProps } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/admin/result";
import { cn } from "@/lib/utils";

const ErrorsContext = React.createContext<Record<string, string>>({});

export interface ActionFormProps {
  action: (prev: ActionResult | null, form: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  submitLabel?: string;
  submitVariant?: ButtonProps["variant"];
  /** Réinitialise le formulaire après un succès (création). */
  resetOnSuccess?: boolean;
  className?: string;
  /** Contenu supplémentaire à côté du bouton d'envoi. */
  extraActions?: React.ReactNode;
  /** Masque le bouton d'envoi (le formulaire fournit le sien). */
  hideSubmit?: boolean;
}

/** Formulaire branché sur une Server Action : erreurs par champ, notification, redirection éventuelle. */
export function ActionForm({ action, children, submitLabel = "Enregistrer", submitVariant = "primary", resetOnSuccess, className, extraActions, hideSubmit }: ActionFormProps) {
  const router = useRouter();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [result, formAction, pending] = React.useActionState<ActionResult | null, FormData>(action, null);
  const handled = React.useRef<ActionResult | null>(null);

  React.useEffect(() => {
    if (!result || handled.current === result) return;
    handled.current = result;
    if (result.ok) {
      if (result.message) toast.success(result.message);
      if (resetOnSuccess) formRef.current?.reset();
      if (result.redirectTo) router.push(result.redirectTo);
    } else {
      toast.error(result.error);
    }
  }, [result, resetOnSuccess, router]);

  const errors = result && !result.ok ? (result.fieldErrors ?? {}) : {};
  return (
    <ErrorsContext.Provider value={errors}>
      <form ref={formRef} action={formAction} className={cn("space-y-4", className)} noValidate>
        {result && !result.ok ? (
          <Alert variant="danger" role="alert">
            {result.error}
          </Alert>
        ) : null}
        {result && result.ok && result.detail ? (
          <Alert variant="success" title={result.message}>
            <span className="font-mono text-sm select-all">{result.detail}</span>
            <span className="mt-1 block text-xs">Notez-le maintenant : il ne sera plus affiché.</span>
          </Alert>
        ) : null}
        {children}
        {hideSubmit ? null : (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" variant={submitVariant} loading={pending}>
              {submitLabel}
            </Button>
            {extraActions}
          </div>
        )}
      </form>
    </ErrorsContext.Provider>
  );
}


/**
 * Champ de formulaire relié aux erreurs renvoyées par l'action (par nom de champ).
 * Enfant : un élément (utilisable depuis un Server Component ; reçoit `name`, `id` et les attributs aria)
 * ou une fonction (uniquement depuis un composant client).
 */
export function AField({ name, label, hint, required, className, children }: { name: string; label: string; hint?: React.ReactNode; required?: boolean; className?: string; children: React.ReactElement<Record<string, unknown>> | ((props: FieldControlProps & { name: string }) => React.ReactNode) }) {
  const errors = React.useContext(ErrorsContext);
  return (
    <Field label={label} hint={hint} error={errors[name]} required={required} className={className}>
      {(props) => (typeof children === "function" ? children({ ...props, name }) : React.cloneElement(children, { ...props, name, ...children.props }))}
    </Field>
  );
}

export interface ActionButtonProps {
  action: () => Promise<ActionResult>;
  children: React.ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  "aria-label"?: string;
  disabled?: boolean;
  confirm?: { title: string; description?: React.ReactNode; confirmLabel?: string; tone?: "primary" | "danger" };
}

/** Bouton déclenchant une Server Action (avec confirmation optionnelle). */
export function ActionButton({ action, children, variant = "outline", size = "sm", className, confirm, disabled, ...rest }: ActionButtonProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  async function run() {
    const result = await action();
    if (result.ok) {
      if (result.message) toast.success(result.message);
      if (result.redirectTo) router.push(result.redirectTo);
    } else {
      toast.error(result.error);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        loading={pending}
        disabled={disabled}
        aria-label={rest["aria-label"]}
        onClick={() => (confirm ? setOpen(true) : startTransition(run))}
      >
        {children}
      </Button>
      {confirm ? (
        <ConfirmDialog open={open} onOpenChange={setOpen} title={confirm.title} description={confirm.description} confirmLabel={confirm.confirmLabel} tone={confirm.tone ?? "danger"} onConfirm={run} />
      ) : null}
    </>
  );
}

/** Liste déroulante qui exécute une action dès qu'on change la valeur (rôle, statut, auteur…). */
export function ActionSelect({ value, options, action, label, disabled, className }: { value: string; options: { value: string; label: string }[]; action: (value: string) => Promise<ActionResult>; label: string; disabled?: boolean; className?: string }) {
  const [current, setCurrent] = React.useState(value);
  const [seen, setSeen] = React.useState(value);
  const [pending, startTransition] = React.useTransition();
  // La valeur serveur fait foi : on la reprend quand elle change (après revalidation).
  if (seen !== value) {
    setSeen(value);
    setCurrent(value);
  }
  return (
    <select
      aria-label={label}
      value={current}
      disabled={disabled || pending}
      className={cn("h-9 max-w-full rounded-md border border-border-strong bg-surface px-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60", className)}
      onChange={(event) => {
        const next = event.target.value;
        const previous = current;
        setCurrent(next);
        startTransition(async () => {
          const result = await action(next);
          if (result.ok) {
            if (result.message) toast.success(result.message);
          } else {
            toast.error(result.error);
            setCurrent(previous);
          }
        });
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
