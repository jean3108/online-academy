import type { Metadata } from "next";
import { AuthCard } from "../_components/card";
import { ForgotPasswordForm } from "../_components/auth-forms";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function MotDePasseOubliePage() {
  return (
    <AuthCard title="Mot de passe oublié" intro="Indiquez l'adresse e-mail de votre compte : nous vous envoyons un lien pour en choisir un nouveau.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
