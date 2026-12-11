import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, postLoginRedirect, safeNextPath } from "@/lib/auth";
import { authErrorMessage, authNoticeMessage } from "@/lib/auth/messages";
import { AuthCard } from "../_components/card";
import { Alert } from "../_components/fields";
import { LoginForm } from "../_components/auth-forms";
import { SocialButtons } from "../_components/social-buttons";

export const metadata: Metadata = { title: "Connexion" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ConnexionPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeNextPath(first(params.next));
  const user = await getCurrentUser();
  if (user) redirect(postLoginRedirect(user.role, next));

  const error = authErrorMessage(first(params.erreur));
  const notice = authNoticeMessage(first(params.message));

  return (
    <AuthCard title="Connexion" intro="Heureux de vous revoir. Reprenez là où vous vous êtes arrêté·e.">
      <div className="grid gap-4">
        {error ? <Alert tone="danger">{error}</Alert> : null}
        {notice ? <Alert tone="success">{notice}</Alert> : null}
        <SocialButtons next={next} />
        <LoginForm next={next} />
      </div>
    </AuthCard>
  );
}
