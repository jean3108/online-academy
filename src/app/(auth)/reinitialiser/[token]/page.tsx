import type { Metadata } from "next";
import Link from "next/link";
import { peekAuthToken } from "@/lib/auth/users";
import { AuthCard } from "../../_components/card";
import { Alert } from "../../_components/fields";
import { ResetPasswordForm } from "../../_components/auth-forms";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false }, referrer: "no-referrer" };

export default async function ReinitialiserPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = await peekAuthToken(token, "password_reset");
  if (!valid) {
    return (
      <AuthCard title="Lien invalide">
        <div className="grid gap-4">
          <Alert tone="danger">Ce lien n&rsquo;est plus valide ou a déjà été utilisé. Les liens de réinitialisation expirent au bout d&rsquo;une heure.</Alert>
          <Link href="/mot-de-passe-oublie" className="font-medium text-primary underline-offset-2 hover:underline">
            Demander un nouveau lien
          </Link>
        </div>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Nouveau mot de passe" intro="Choisissez un mot de passe d'au moins 8 caractères. Vous serez déconnecté·e de vos autres appareils.">
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
