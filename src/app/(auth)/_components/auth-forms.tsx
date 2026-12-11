"use client";

import Link from "next/link";
import { useActionState } from "react";
import { INITIAL_FORM_STATE } from "@/lib/auth/form-state";
import { loginAction, registerAction, requestPasswordResetAction, resetPasswordAction } from "@/lib/auth/actions";
import { Alert, Field, SubmitButton } from "./fields";

function nextQuery(next: string | null | undefined): string {
  return next ? `?next=${encodeURIComponent(next)}` : "";
}

export function LoginForm({ next }: { next: string | null }) {
  const [state, action] = useActionState(loginAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-4" noValidate={false}>
      <input type="hidden" name="next" value={next ?? ""} />
      {state.ok === false && state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" error={state.fieldErrors?.password} />
      <div className="text-right text-sm">
        <Link href="/mot-de-passe-oublie" className="text-primary underline-offset-2 hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>
      <SubmitButton pendingLabel="Connexion…">Se connecter</SubmitButton>
      <p className="text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href={`/inscription${nextQuery(next)}`} className="font-medium text-primary underline-offset-2 hover:underline">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string | null }) {
  const [state, action] = useActionState(registerAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      {state.ok === false && state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <Field label="Nom complet" name="name" autoComplete="name" defaultValue={state.values?.name} error={state.fieldErrors?.name} maxLength={80} />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <Field
        label="Mot de passe"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="Au moins 8 caractères."
        error={state.fieldErrors?.password}
      />
      <div>
        <div className="flex items-start gap-2">
          <input
            id="champ-terms"
            name="terms"
            type="checkbox"
            required
            aria-invalid={state.fieldErrors?.terms ? true : undefined}
            aria-describedby={state.fieldErrors?.terms ? "champ-terms-erreur" : undefined}
            className="mt-1 size-4 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <label htmlFor="champ-terms" className="text-sm text-fg">
            J&rsquo;accepte les{" "}
            <Link href="/cgu" className="text-primary underline" target="_blank">
              conditions générales d&rsquo;utilisation
            </Link>{" "}
            et la{" "}
            <Link href="/confidentialite" className="text-primary underline" target="_blank">
              politique de confidentialité
            </Link>
            .
          </label>
        </div>
        {state.fieldErrors?.terms ? (
          <p id="champ-terms-erreur" className="mt-1 text-sm text-danger">
            {state.fieldErrors.terms}
          </p>
        ) : null}
      </div>
      <SubmitButton pendingLabel="Création du compte…">Créer mon compte</SubmitButton>
      <p className="text-center text-sm text-muted">
        Déjà inscrit·e ?{" "}
        <Link href={`/connexion${nextQuery(next)}`} className="font-medium text-primary underline-offset-2 hover:underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordResetAction, INITIAL_FORM_STATE);
  if (state.ok) {
    return (
      <div className="grid gap-4">
        <Alert tone="success">{state.message}</Alert>
        <Link href="/connexion" className="text-sm font-medium text-primary underline-offset-2 hover:underline">
          Retour à la connexion
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-4">
      {state.ok === false && state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fieldErrors?.email} />
      <SubmitButton pendingLabel="Envoi…">Envoyer le lien</SubmitButton>
      <p className="text-center text-sm text-muted">
        <Link href="/connexion" className="font-medium text-primary underline-offset-2 hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      {state.ok === false && state.message ? (
        <Alert tone="danger">
          {state.message}{" "}
          <Link href="/mot-de-passe-oublie" className="font-medium underline">
            Demander un nouveau lien
          </Link>
        </Alert>
      ) : null}
      <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" minLength={8} hint="Au moins 8 caractères." error={state.fieldErrors?.password} />
      <Field label="Confirmer le mot de passe" name="confirm" type="password" autoComplete="new-password" error={state.fieldErrors?.confirm} />
      <SubmitButton pendingLabel="Enregistrement…">Changer mon mot de passe</SubmitButton>
    </form>
  );
}
