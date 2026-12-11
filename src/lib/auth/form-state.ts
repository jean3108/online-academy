/** État renvoyé par les Server Actions de formulaire (à utiliser avec `useActionState`). */
export interface FormState {
  /** `true` après un succès, `false` après une erreur, `null` tant que le formulaire n'a pas été soumis. */
  ok: boolean | null;
  /** Message global (succès ou erreur). */
  message?: string;
  /** Erreurs par champ (clé = attribut `name`). */
  fieldErrors?: Record<string, string>;
  /** Valeurs saisies à réafficher après une erreur (jamais les mots de passe). */
  values?: Record<string, string>;
}

export const INITIAL_FORM_STATE: FormState = { ok: null };
