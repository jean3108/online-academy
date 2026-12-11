import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, postLoginRedirect, safeNextPath } from "@/lib/auth";
import { authErrorMessage } from "@/lib/auth/messages";
import { AuthCard } from "../_components/card";
import { Alert } from "../_components/fields";
import { RegisterForm } from "../_components/auth-forms";
import { SocialButtons } from "../_components/social-buttons";

export const metadata: Metadata = { title: "Inscription" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function InscriptionPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeNextPath(first(params.next));
  const user = await getCurrentUser();
  if (user) redirect(postLoginRedirect(user.role, next));
  const error = authErrorMessage(first(params.erreur));

  return (
    <AuthCard title="Créer un compte" intro="Gratuit, en moins d'une minute. Parcours, cours interactifs et quiz vous attendent.">
      <div className="grid gap-4">
        {error ? <Alert tone="danger">{error}</Alert> : null}
        <SocialButtons next={next} />
        <RegisterForm next={next} />
      </div>
    </AuthCard>
  );
}
