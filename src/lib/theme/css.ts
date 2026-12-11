/**
 * Génération du CSS de branding à partir d'un thème (`ThemeTokens`).
 *
 * ⚠️ SÉCURITÉ : les thèmes d'école viennent de la base (donc potentiellement de saisies utilisateur) et sont
 * injectés dans une balise <style>. Chaque valeur est validée par une liste blanche stricte selon son type
 * (couleur, rayon, ombre, police) ; toute valeur douteuse est ignorée. Aucun caractère `; { } < > \ " @ :`
 * ne peut passer dans une valeur de couleur/rayon/ombre, et les polices sont reconstruites à partir d'éléments validés.
 */
import { COLOR_TOKENS, FONT_TOKENS, SHAPE_TOKENS, type ThemeTokens, type TokenMap } from "./types";
import { getPreset } from "./presets";
import { isValidGoogleFontSpec } from "./fonts";

const COLOR_SET = new Set<string>(COLOR_TOKENS);
const FONT_SET = new Set<string>(FONT_TOKENS);
const RADIUS_SET = new Set<string>(["radius-sm", "radius", "radius-lg", "radius-full"]);
const SHADOW_SET = new Set<string>(["shadow-sm", "shadow", "shadow-lg"]);

const COLOR_RE = /^(?:#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})|(?:rgb|rgba|hsl|hsla|oklch|oklab)\([0-9a-z.,%/\s+-]{1,60}\))$/i;
const RADIUS_RE = /^(?:0|\d{1,3}(?:\.\d{1,2})?(?:px|rem))$/;
const SHADOW_CHARS_RE = /^[0-9a-z#.,%()/\s-]{1,240}$/i;
const ALLOWED_FUNCTIONS = new Set(["rgb", "rgba", "hsl", "hsla", "oklch", "oklab"]);
const FONT_ITEM_RE = /^(?:"[A-Za-z0-9][A-Za-z0-9 ]{0,48}"|-?[A-Za-z][A-Za-z-]{0,30}|var\(--font-oa-(?:display|body|mono)\))$/;

function isSafeShadow(value: string): boolean {
  if (value === "none") return true;
  if (!SHADOW_CHARS_RE.test(value)) return false;
  for (const m of value.matchAll(/([a-z-]*)\(/gi)) {
    if (!ALLOWED_FUNCTIONS.has(m[1].toLowerCase())) return false;
  }
  return (value.match(/\(/g) ?? []).length === (value.match(/\)/g) ?? []).length;
}

/** Découpe une pile de polices en éléments, sans couper aux virgules situées dans des guillemets ou parenthèses. */
function splitFontStack(value: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quoted = false;
  let current = "";
  for (const ch of value) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === "(") depth++;
    else if (!quoted && ch === ")") depth--;
    if (ch === "," && !quoted && depth === 0) {
      out.push(current.trim());
      current = "";
    } else current += ch;
  }
  out.push(current.trim());
  return out;
}

function isSafeFontStack(value: string): boolean {
  if (value.length > 400) return false;
  const items = splitFontStack(value);
  return items.length > 0 && items.length <= 12 && items.every((item) => FONT_ITEM_RE.test(item));
}

/** Renvoie la valeur nettoyée d'un token, ou `null` si elle n'est pas acceptable. */
export function sanitizeTokenValue(token: string, raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;
  if (COLOR_SET.has(token)) return COLOR_RE.test(value) ? value : null;
  if (RADIUS_SET.has(token)) return RADIUS_RE.test(value) ? value : null;
  if (SHADOW_SET.has(token)) return isSafeShadow(value) ? value : null;
  if (FONT_SET.has(token)) return isSafeFontStack(value) ? value : null;
  return null;
}

/** Ne garde que les tokens connus dont la valeur est sûre. */
export function sanitizeTokenMap(map: unknown): TokenMap {
  const out: TokenMap = {};
  if (!map || typeof map !== "object" || Array.isArray(map)) return out;
  const known = new Set<string>([...COLOR_TOKENS, ...SHAPE_TOKENS, ...FONT_TOKENS]);
  for (const [token, raw] of Object.entries(map as Record<string, unknown>)) {
    if (!known.has(token)) continue;
    const clean = sanitizeTokenValue(token, raw);
    if (clean) (out as Record<string, string>)[token] = clean;
  }
  return out;
}

/** Thème « résolu » : préréglage de base + surcharges, entièrement assaini. */
export interface ResolvedTheme {
  light: TokenMap;
  dark: TokenMap;
  googleFonts: string[];
}

export function resolveTheme(theme: ThemeTokens | null | undefined): ResolvedTheme {
  const safe = theme && typeof theme === "object" ? theme : {};
  const base = typeof safe.preset === "string" ? getPreset(safe.preset)?.theme : undefined;
  const fonts = [...(base?.googleFonts ?? []), ...(Array.isArray(safe.googleFonts) ? safe.googleFonts : [])].filter(isValidGoogleFontSpec);
  return {
    light: { ...sanitizeTokenMap(base?.light), ...sanitizeTokenMap(safe.light) },
    dark: { ...sanitizeTokenMap(base?.dark), ...sanitizeTokenMap(safe.dark) },
    googleFonts: Array.from(new Set(fonts)),
  };
}

const isStructural = (token: string) => RADIUS_SET.has(token) || FONT_SET.has(token);
const isModal = (token: string) => COLOR_SET.has(token) || SHADOW_SET.has(token);

function declarations(map: TokenMap, filter: (token: string) => boolean): string {
  return Object.entries(map)
    .filter(([token]) => filter(token))
    .map(([token, value]) => `--${token}:${value};`)
    .join("");
}

/**
 * CSS de surcharge d'un thème d'école. Spécificité volontairement supérieure à celle de globals.css :
 * - rayons et polices : `:root:root` (communs aux deux modes, surchargés en sombre si `dark` les définit) ;
 * - couleurs et ombres : une règle par mode (`:not([data-theme="dark"])` / `[data-theme="dark"]`).
 * Renvoie une chaîne vide si le thème ne contient rien d'applicable.
 */
export function themeToCss(theme: ThemeTokens | null | undefined): string {
  const { light, dark } = resolveTheme(theme);
  const parts: string[] = [];
  const shared = declarations(light, isStructural);
  if (shared) parts.push(`:root:root{${shared}}`);
  const lightModal = declarations(light, isModal);
  if (lightModal) parts.push(`:root:not([data-theme="dark"]){${lightModal}}`);
  const darkAll = declarations(dark, () => true);
  if (darkAll) parts.push(`:root[data-theme="dark"]{${darkAll}}`);
  return parts.join("\n");
}
