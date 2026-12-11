/**
 * Catalogue de polices Google proposées pour le branding des écoles.
 * `spec` est la valeur `family=` de l'API css2 de Google Fonts (axes/graisses réellement disponibles).
 */
export type FontCategory = "sans" | "serif" | "mono" | "display";

export interface FontOption {
  /** Nom de famille CSS. */
  family: string;
  /** Spécification Google Fonts (ex. "Inter:wght@400..700"). */
  spec: string;
  category: FontCategory;
  /** Usage conseillé. */
  usage: "display" | "body" | "both";
}

export const FONT_CATALOG: FontOption[] = [
  { family: "Bricolage Grotesque", spec: "Bricolage Grotesque:opsz,wght@12..96,400..800", category: "display", usage: "display" },
  { family: "Inter", spec: "Inter:wght@400..700", category: "sans", usage: "both" },
  { family: "Geist", spec: "Geist:wght@400..700", category: "sans", usage: "both" },
  { family: "DM Sans", spec: "DM Sans:opsz,wght@9..40,400..700", category: "sans", usage: "both" },
  { family: "Plus Jakarta Sans", spec: "Plus Jakarta Sans:wght@400..800", category: "sans", usage: "both" },
  { family: "Manrope", spec: "Manrope:wght@400..800", category: "sans", usage: "both" },
  { family: "Source Sans 3", spec: "Source Sans 3:wght@400..700", category: "sans", usage: "both" },
  { family: "IBM Plex Sans", spec: "IBM Plex Sans:wght@400;500;600;700", category: "sans", usage: "both" },
  { family: "Nunito", spec: "Nunito:wght@400..900", category: "sans", usage: "both" },
  { family: "Poppins", spec: "Poppins:wght@400;500;600;700", category: "sans", usage: "both" },
  { family: "Space Grotesk", spec: "Space Grotesk:wght@400..700", category: "display", usage: "display" },
  { family: "Sora", spec: "Sora:wght@400..800", category: "display", usage: "display" },
  { family: "Outfit", spec: "Outfit:wght@400..800", category: "display", usage: "display" },
  { family: "Fraunces", spec: "Fraunces:opsz,wght@9..144,400..700", category: "serif", usage: "display" },
  { family: "Instrument Serif", spec: "Instrument Serif:ital@0;1", category: "serif", usage: "display" },
  { family: "Playfair Display", spec: "Playfair Display:wght@400..800", category: "serif", usage: "display" },
  { family: "Lora", spec: "Lora:wght@400..700", category: "serif", usage: "both" },
  { family: "Source Serif 4", spec: "Source Serif 4:opsz,wght@8..60,400..700", category: "serif", usage: "both" },
  { family: "Space Mono", spec: "Space Mono:wght@400;700", category: "mono", usage: "display" },
  { family: "JetBrains Mono", spec: "JetBrains Mono:wght@400..700", category: "mono", usage: "display" },
  { family: "IBM Plex Mono", spec: "IBM Plex Mono:wght@400;500;600", category: "mono", usage: "display" },
];

const FALLBACKS: Record<FontCategory, string> = {
  sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  display: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

const FAMILY_RE = /^[A-Za-z0-9][A-Za-z0-9 ]{0,48}$/;

export function findFont(family: string): FontOption | undefined {
  const wanted = family.trim().toLowerCase();
  return FONT_CATALOG.find((f) => f.family.toLowerCase() === wanted);
}

/** Pile de polices CSS pour une famille (du catalogue ou libre) : `"Nunito", ui-sans-serif, …`. */
export function fontStack(family: string, fallback: FontCategory = "sans"): string {
  const name = family.trim();
  if (!FAMILY_RE.test(name)) throw new Error(`Nom de police invalide : « ${family} »`);
  const known = findFont(name);
  return `"${known?.family ?? name}", ${FALLBACKS[known?.category ?? fallback]}`;
}

/** Spécification Google Fonts d'une famille : celle du catalogue, sinon la famille seule (graisse 400). */
export function googleFontSpec(family: string): string {
  const name = family.trim();
  if (!FAMILY_RE.test(name)) throw new Error(`Nom de police invalide : « ${family} »`);
  return findFont(name)?.spec ?? name;
}

const SPEC_RE = /^[A-Za-z0-9][A-Za-z0-9 ]{0,48}(?::[a-z]{2,8}(?:,[a-z]{2,8}){0,3}@[0-9.,;]{1,80})?$/;

/** Vrai si `spec` est une valeur `family=` acceptable (aucun caractère permettant de sortir de l'URL). */
export function isValidGoogleFontSpec(spec: unknown): spec is string {
  return typeof spec === "string" && SPEC_RE.test(spec);
}

/** URL de la feuille de style Google Fonts pour une liste de spécifications (les entrées invalides sont ignorées). */
export function googleFontsHref(specs: readonly string[] | undefined | null): string | null {
  const valid = Array.from(new Set((specs ?? []).filter(isValidGoogleFontSpec))).slice(0, 6);
  if (valid.length === 0) return null;
  const families = valid.map((s) => `family=${encodeURIComponent(s).replace(/%20/g, "+").replace(/%3A/gi, ":").replace(/%40/g, "@").replace(/%2C/gi, ",").replace(/%3B/gi, ";")}`);
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}
