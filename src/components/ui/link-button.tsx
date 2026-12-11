import * as React from "react";
import Link from "next/link";
import { buttonVariants, type ButtonSize, type ButtonVariant } from "./button";

export interface LinkButtonProps extends Omit<React.ComponentProps<typeof Link>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Lien de navigation (next/link) ayant l'apparence d'un bouton. */
export function LinkButton({ variant = "primary", size = "md", className, ...props }: LinkButtonProps) {
  return <Link className={buttonVariants({ variant, size, className })} {...props} />;
}
