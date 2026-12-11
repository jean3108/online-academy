/** Extraction et validation tolérantes de JSON produit par un modèle de langage. */
import type { z } from "zod";

/** Extrait le premier objet/tableau JSON d'un texte (gère les blocs ```json et le texte autour). */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidates: string[] = [];
  if (fence?.[1]) candidates.push(fence[1].trim());
  candidates.push(trimmed);
  for (const c of candidates) {
    const parsed = tryParse(c) ?? tryParse(sliceBalanced(c));
    if (parsed !== undefined) return parsed;
  }
  throw new Error("Aucun JSON valide trouvé dans la réponse du modèle.");
}

function tryParse(s: string | null): unknown {
  if (!s) return undefined;
  try {
    return JSON.parse(s);
  } catch {
    // Tolère les virgules finales.
    try {
      return JSON.parse(s.replace(/,\s*([}\]])/g, "$1"));
    } catch {
      return undefined;
    }
  }
}

/** Renvoie la sous-chaîne du premier `{` ou `[` jusqu'à son équivalent fermant (en ignorant les chaînes). */
function sliceBalanced(s: string): string | null {
  const start = s.search(/[[{]/);
  if (start < 0) return null;
  const open = s[start]!;
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let inStr = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i]!;
    if (inStr) {
      if (ch === "\\") i++;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === open) depth++;
    else if (ch === close && --depth === 0) return s.slice(start, i + 1);
  }
  return null;
}

export type ParseOutcome<T> = { ok: true; value: T } | { ok: false; error: string };

/** Extrait puis valide ; l'erreur est formulée pour être renvoyée au modèle (relance de réparation). */
export function parseWithSchema<T>(text: string, schema: z.ZodType<T>): ParseOutcome<T> {
  let raw: unknown;
  try {
    raw = extractJson(text);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "JSON invalide." };
  }
  const result = schema.safeParse(raw);
  if (result.success) return { ok: true, value: result.data };
  const issues = result.error.issues
    .slice(0, 8)
    .map((i) => `${i.path.join(".") || "(racine)"} : ${i.message}`)
    .join(" ; ");
  return { ok: false, error: `Le JSON ne respecte pas le schéma attendu — ${issues}` };
}
