"use client";

import { useActionState } from "react";
import { INITIAL_FORM_STATE } from "@/lib/auth/form-state";
import { changePasswordAction, deleteAccountAction, unlinkOAuthAction, updateProfileAction } from "@/lib/auth/actions";
import { DELETE_CONFIRMATION } from "@/lib/auth/validation";
import { Alert, Field, SubmitButton, inputClass } from "../../../(auth)/_components/fields";

export function ProfileForm({ user }: { user: { name: string; headline: string | null; bio: string | null; avatarUrl: string | null } }) {
  const [state, action] = useActionState(updateProfileAction, INITIAL_FORM_STATE);
  const v = state.values;
  return (
    <form action={action} className="grid gap-4">
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <Field label="Nom" name="name" autoComplete="name" defaultValue={v?.name ?? user.name} error={state.fieldErrors?.name} maxLength={80} />
      <Field label="Accroche" name="headline" required={false} defaultValue={v?.headline ?? user.headline ?? ""} error={state.fieldErrors?.headline} maxLength={120} hint="Une phrase qui vous présente (ex. « Développeuse web en reconversion »)." />
      <div>
        <label htmlFor="champ-bio" className="mb-1 block text-sm font-medium text-fg">
          Présentation <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <textarea
          id="champ-bio"
          name="bio"
          rows={4}
          maxLength={1000}
          defaultValue={v?.bio ?? user.bio ?? ""}
          aria-invalid={state.fieldErrors?.bio ? true : undefined}
          className={inputClass}
        />
        {state.fieldErrors?.bio ? <p className="mt-1 text-sm text-danger">{state.fieldErrors.bio}</p> : null}
      </div>
      <Field label="Adresse de votre photo" name="avatarUrl" type="url" required={false} defaultValue={v?.avatarUrl ?? user.avatarUrl ?? ""} error={state.fieldErrors?.avatarUrl} maxLength={500} hint="L'adresse complète d'une image, commençant par https://" />
      <div>
        <SubmitButton pendingLabel="Enregistrement…">Enregistrer le profil</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action] = useActionState(changePasswordAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-4" key={state.ok ? "ok" : "form"}>
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      {hasPassword ? <Field label="Mot de passe actuel" name="currentPassword" type="password" autoComplete="current-password" error={state.fieldErrors?.currentPassword} /> : null}
      <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" minLength={8} hint="Au moins 8 caractères." error={state.fieldErrors?.password} />
      <Field label="Confirmer le nouveau mot de passe" name="confirm" type="password" autoComplete="new-password" error={state.fieldErrors?.confirm} />
      <div>
        <SubmitButton pendingLabel="Enregistrement…">{hasPassword ? "Changer le mot de passe" : "Définir un mot de passe"}</SubmitButton>
      </div>
    </form>
  );
}

export function UnlinkForm({ provider, label }: { provider: string; label: string }) {
  const [state, action] = useActionState(unlinkOAuthAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="provider" value={provider} />
      {state.message ? <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert> : null}
      <div>
        <SubmitButton variant="secondary" pendingLabel="Un instant…">
          Délier <span className="sr-only">{label}</span>
        </SubmitButton>
      </div>
    </form>
  );
}

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action] = useActionState(deleteAccountAction, INITIAL_FORM_STATE);
  return (
    <form action={action} className="grid gap-4">
      {state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <Field label={`Saisissez « ${DELETE_CONFIRMATION} » pour confirmer`} name="confirmation" autoComplete="off" error={state.fieldErrors?.confirmation} />
      {hasPassword ? <Field label="Votre mot de passe" name="password" type="password" autoComplete="current-password" error={state.fieldErrors?.password} /> : null}
      <div>
        <SubmitButton variant="danger" pendingLabel="Suppression…">
          Supprimer définitivement mon compte
        </SubmitButton>
      </div>
    </form>
  );
}
