"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

function Submit({ children, ...props }: ButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} {...props}>
      {children}
    </Button>
  );
}

export interface EnrollButtonProps extends Omit<ButtonProps, "onClick"> {
  /** Server Action déjà liée (`action.bind(null, id)`), appelée à la soumission du formulaire. */
  action: () => Promise<void>;
}

/** Bouton d'inscription : formulaire POST vers une Server Action, état d'attente intégré. */
export function EnrollButton({ action, children, ...props }: EnrollButtonProps) {
  return (
    <form action={action}>
      <Submit {...props}>{children}</Submit>
    </form>
  );
}
