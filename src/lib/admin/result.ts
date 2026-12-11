/** Résultat standard des Server Actions d'administration. */
export type ActionResult =
  | { ok: true; message?: string; redirectTo?: string; detail?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const ok = (message?: string, extra: { redirectTo?: string; detail?: string } = {}): ActionResult => ({ ok: true, message, ...extra });
export const fail = (error: string, fieldErrors?: Record<string, string>): ActionResult => ({ ok: false, error, fieldErrors });

/** Lit une chaîne dans un FormData (`""` si absente ou si c'est un fichier). */
export function str(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function bool(form: FormData, key: string): boolean {
  const v = form.get(key);
  return v === "on" || v === "true" || v === "1";
}
