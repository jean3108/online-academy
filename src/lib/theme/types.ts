/**
 * Tokens de design. Le site entier consomme ces variables CSS (définies dans src/app/globals.css) ;
 * une école peut en surcharger un sous-ensemble (colonne JSON `schools.theme`) pour obtenir son branding.
 */
export const COLOR_TOKENS = [
  "bg", "bg-subtle", "surface", "surface-2", "border", "border-strong",
  "text", "text-muted", "text-subtle",
  "primary", "primary-hover", "primary-fg", "primary-soft",
  "accent", "accent-fg", "accent-soft",
  "success", "success-soft", "warning", "warning-soft", "danger", "danger-soft", "info", "info-soft",
  "ring",
] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

export const SHAPE_TOKENS = ["radius-sm", "radius", "radius-lg", "radius-full", "shadow-sm", "shadow", "shadow-lg"] as const;
export type ShapeToken = (typeof SHAPE_TOKENS)[number];

export const FONT_TOKENS = ["font-display", "font-body", "font-mono"] as const;
export type FontToken = (typeof FONT_TOKENS)[number];

export type TokenMap = Partial<Record<ColorToken | ShapeToken | FontToken, string>>;

export interface ThemeTokens {
  /** Surcharges appliquées en mode clair (et héritées en sombre si `dark` ne les redéfinit pas). */
  light?: TokenMap;
  /** Surcharges spécifiques au mode sombre. */
  dark?: TokenMap;
  /** Familles Google Fonts à charger (ex. ["Inter:wght@400;600;700"]). */
  googleFonts?: string[];
  /** Nom d'un préréglage de src/lib/theme/presets.ts servant de base. */
  preset?: string;
}
