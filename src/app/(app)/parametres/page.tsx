import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { oauthAccounts, sessions } from "@/db/schema";
import { getEnabledProviders, oauthStartPath, PROVIDER_LABELS, requireUser } from "@/lib/auth";
import { getCurrentSession } from "@/lib/auth/session";
import { logoutOtherSessionsAction, revokeSessionAction } from "@/lib/auth/actions";
import { authErrorMessage, authNoticeMessage } from "@/lib/auth/messages";
import { describeUserAgent } from "@/lib/auth/request";
import { Alert } from "../../(auth)/_components/fields";
import { DeleteAccountForm, PasswordForm, ProfileForm, UnlinkForm } from "./_components/settings-forms";

export const metadata: Metadata = { title: "Paramètres" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });

function Section({ id, title, description, children, tone }: { id: string; title: string; description?: string; children: React.ReactNode; tone?: "danger" }) {
  return (
    <section aria-labelledby={id} className={`rounded-lg border bg-surface p-6 shadow-sm ${tone === "danger" ? "border-danger" : "border-border"}`}>
      <h2 id={id} className="font-display text-xl font-semibold text-fg">
        {title}
      </h2>
      {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function ParametresPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/parametres");
  const params = await searchParams;
  const current = await getCurrentSession();
  const error = authErrorMessage(first(params.erreur));
  const notice = authNoticeMessage(first(params.message));

  const [linked, userSessions] = await Promise.all([
    db.select().from(oauthAccounts).where(eq(oauthAccounts.userId, user.id)),
    db.select().from(sessions).where(eq(sessions.userId, user.id)).orderBy(asc(sessions.createdAt)),
  ]);
  const enabled = getEnabledProviders();
  const linkedIds = new Set(linked.map((account) => account.provider));
  // Les comptes déjà liés restent visibles même si le fournisseur a été désactivé depuis (pour pouvoir les délier).
  const providerIds = [...new Set([...enabled.map((p) => p.id), ...linked.map((a) => a.provider)])];

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-fg">Paramètres</h1>
        <p className="mt-1 text-muted">{user.email}</p>
      </div>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {user.emailVerifiedAt ? null : (
        <Alert tone="info">Votre adresse e-mail n&rsquo;est pas encore confirmée : cliquez sur le lien du message de bienvenue qui vous a été envoyé.</Alert>
      )}

      <Section id="profil" title="Profil" description="Ces informations sont visibles par vos enseignants et dans le classement.">
        <ProfileForm user={{ name: user.name, headline: user.headline, bio: user.bio, avatarUrl: user.avatarUrl }} />
      </Section>

      <Section id="mot-de-passe" title={user.passwordHash ? "Mot de passe" : "Définir un mot de passe"} description={user.passwordHash ? "Changer votre mot de passe vous déconnecte de vos autres appareils." : "Votre compte a été créé avec un fournisseur externe : ajoutez un mot de passe pour pouvoir aussi vous connecter avec votre e-mail."}>
        <PasswordForm hasPassword={Boolean(user.passwordHash)} />
      </Section>

      <Section id="comptes-lies" title="Comptes liés" description="Connectez-vous plus vite avec l'un de ces comptes.">
        {providerIds.length === 0 ? (
          <p className="text-muted">Aucun fournisseur de connexion n&rsquo;est activé pour le moment.</p>
        ) : (
          <ul className="divide-y divide-border">
            {providerIds.map((id) => {
              const account = linked.find((a) => a.provider === id);
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium text-fg">{PROVIDER_LABELS[id]}</p>
                    <p className="text-sm text-muted">{account ? (account.email ? `Lié (${account.email})` : "Lié") : "Non lié"}</p>
                  </div>
                  {account ? (
                    <UnlinkForm provider={id} label={PROVIDER_LABELS[id]} />
                  ) : (
                    !linkedIds.has(id) && (
                      <a
                        href={oauthStartPath(id, { link: true })}
                        className="inline-flex items-center justify-center rounded-md border border-border-strong bg-surface px-4 py-2.5 font-medium text-fg shadow-sm hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Lier <span className="sr-only">{PROVIDER_LABELS[id]}</span>
                      </a>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section id="sessions" title="Sessions actives" description="Les appareils actuellement connectés à votre compte.">
        <ul className="divide-y divide-border">
          {userSessions.map((session) => {
            const ua = describeUserAgent(session.userAgent);
            const isCurrent = session.id === current?.session.id;
            return (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="font-medium text-fg">
                    {ua.browser} sur {ua.os}
                    {isCurrent ? <span className="ml-2 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-fg">Cet appareil</span> : null}
                  </p>
                  <p className="text-sm text-muted">Connecté le {dateFormat.format(session.createdAt)}</p>
                </div>
                {isCurrent ? null : (
                  <form action={revokeSessionAction}>
                    <input type="hidden" name="sessionId" value={session.id} />
                    <button type="submit" className="rounded-md border border-border-strong bg-surface px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      Déconnecter
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        {userSessions.length > 1 ? (
          <form action={logoutOtherSessionsAction} className="mt-4">
            <button type="submit" className="rounded-md bg-primary px-4 py-2.5 font-medium text-primary-fg shadow-sm hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Déconnecter les autres appareils
            </button>
          </form>
        ) : null}
      </Section>

      <Section id="suppression" title="Supprimer mon compte" description="Cette action est définitive : votre progression, vos notes, vos questions et vos certificats seront effacés." tone="danger">
        <DeleteAccountForm hasPassword={Boolean(user.passwordHash)} />
      </Section>
    </div>
  );
}
