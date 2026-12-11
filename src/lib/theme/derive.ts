/**
 * Dérivation d'un thème d'école à partir de deux couleurs de marque.
 * Garantit le contraste AA (4,5:1) du texte posé sur `primary`/`accent` et de `text-primary` sur les fonds du site.
 */
import { contrastRatio, ensureContrast, mix, normalizeHex, readableTextOn, shiftLightness, toOklch, withLightness } from "./color";
import { DEFAULT_DARK, DEFAULT_LIGHT } from "./default-theme";
import { fontStack, googleFontSpec } from "./fonts";
import type { ThemeTokens, TokenMap } from "./types";

export interface DeriveThemeInput {
  /** Couleur principale de la marque (hex). */
  primary: string;
  /** Couleur d'accent (hex). Par défaut : l'accent du thème de base. */
  accent?: string;
  /** Rayon de base en pixels (0 = angles vifs, 10 = défaut, 16+ = très arrondi). */
  radius?: number;
  /** Famille de titrage (nom Google Fonts, ex. "Fraunces"). */
  fontDisplay?: string;
  /** Famille de texte (nom Google Fonts, ex. "Inter"). */
  fontBody?: string;
  /**
   * Conserver exactement la couleur principale comme aplat en mode clair, même si elle est trop claire pour servir
   * de couleur de texte (liens). Le texte posé SUR l'aplat reste garanti AA. Défaut : `false` (la couleur est assombrie au besoin).
   */
  keepExactPrimary?: boolean;
}

type Neutrals = Pick<Required<TokenMap>, "bg" | "bg-subtle" | "surface" | "surface-2">;
const INK = "#16131f";

function darkestOf(colors: string[]): string {
  return colors.reduce((a, b) => (contrastRatio(a, "#ffffff") >= contrastRatio(b, "#ffffff") ? a : b));
}
function lightestOf(colors: string[]): string {
  return colors.reduce((a, b) => (contrastRatio(a, "#000000") >= contrastRatio(b, "#000000") ? a : b));
}

/** Teinte douce de `color` sur `surface`, assez éloignée pour que `color` y reste lisible (4,5:1) ainsi que `text`. */
function softTint(color: string, surface: string, start: number): string {
  let soft = mix(color, surface, start);
  for (let t = start; t <= 0.985 && contrastRatio(color, soft) < 4.5; t += 0.015) soft = mix(color, surface, t);
  return soft;
}

function fillWithText(color: string, mode: "light" | "dark"): { fill: string; fg: string } {
  let fill = normalizeHex(color);
  let fg = readableTextOn(fill, 4.5, "#ffffff", INK);
  if (contrastRatio(fg, fill) < 4.5) {
    // Couleur « moyenne » : ni le blanc ni l'encre ne suffisent → on pousse l'aplat dans le sens naturel du mode.
    fg = mode === "light" ? "#ffffff" : INK;
    fill = ensureContrast(fill, fg, 4.5, mode === "light" ? "darker" : "lighter");
  }
  return { fill, fg };
}

/** Tokens de marque (primary*, accent*, ring) pour un mode, calculés face aux fonds neutres fournis. */
export function deriveBrandTokens(
  mode: "light" | "dark",
  input: { primary: string; accent?: string; keepExactPrimary?: boolean },
  neutrals: Neutrals = mode === "light" ? DEFAULT_LIGHT : DEFAULT_DARK,
): TokenMap {
  const surfaces = [neutrals.bg, neutrals["bg-subtle"], neutrals.surface, neutrals["surface-2"]];
  const tokens: TokenMap = {};

  // --- primary -------------------------------------------------------------------------------
  let primary = normalizeHex(input.primary);
  if (mode === "light") {
    if (!input.keepExactPrimary) primary = ensureContrast(primary, darkestOf(surfaces), 4.5, "darker");
  } else {
    // En sombre, on éclaircit la couleur de marque pour qu'elle reste lisible comme texte et comme aplat.
    if (toOklch(primary).l < 0.72) primary = withLightness(primary, 0.74);
    primary = ensureContrast(primary, lightestOf(surfaces), 4.5, "lighter");
  }
  const p = fillWithText(primary, mode);
  primary = p.fill;
  const whiteText = p.fg === "#ffffff";
  let hover = shiftLightness(primary, whiteText ? -0.06 : 0.06);
  if (contrastRatio(p.fg, hover) < 4.5) hover = ensureContrast(hover, p.fg, 4.5, whiteText ? "darker" : "lighter");
  const strict = mode === "dark" || !input.keepExactPrimary;
  tokens.primary = primary;
  tokens["primary-hover"] = hover;
  tokens["primary-fg"] = p.fg;
  tokens["primary-soft"] = strict
    ? softTint(primary, neutrals.surface, mode === "light" ? 0.88 : 0.8)
    : mix(primary, neutrals.surface, 0.88);
  tokens.ring = ensureContrast(primary, mode === "light" ? darkestOf([neutrals.bg, neutrals.surface]) : lightestOf([neutrals.bg, neutrals.surface]), 3);

  // --- accent --------------------------------------------------------------------------------
  if (input.accent) {
    let accent = normalizeHex(input.accent);
    if (mode === "dark" && toOklch(accent).l < 0.7) accent = withLightness(accent, 0.74);
    const a = fillWithText(accent, mode);
    tokens.accent = a.fill;
    tokens["accent-fg"] = a.fg;
    tokens["accent-soft"] = mix(a.fill, neutrals.surface, mode === "light" ? 0.86 : 0.8);
  }
  return tokens;
}

function radiusTokens(radius: number): TokenMap {
  const r = Math.min(28, Math.max(0, Math.round(radius)));
  return {
    "radius-sm": `${Math.round(r * 0.6)}px`,
    radius: `${r}px`,
    "radius-lg": `${Math.min(32, Math.round(r * 1.6))}px`,
  };
}

/**
 * Construit un thème d'école complet (clair + sombre) à partir de 2 couleurs, d'un rayon et de 2 polices.
 * Le résultat se stocke tel quel dans `schools.theme` et se convertit en CSS avec `themeToCss`.
 */
export function deriveTheme(input: DeriveThemeInput): ThemeTokens {
  const light: TokenMap = deriveBrandTokens("light", input);
  const dark: TokenMap = deriveBrandTokens("dark", input);
  const googleFonts: string[] = [];

  if (typeof input.radius === "number" && Number.isFinite(input.radius)) Object.assign(light, radiusTokens(input.radius));
  if (input.fontDisplay) {
    light["font-display"] = fontStack(input.fontDisplay, "sans");
    googleFonts.push(googleFontSpec(input.fontDisplay));
  }
  if (input.fontBody) {
    light["font-body"] = fontStack(input.fontBody, "sans");
    const spec = googleFontSpec(input.fontBody);
    if (!googleFonts.includes(spec)) googleFonts.push(spec);
  }
  return { light, dark, ...(googleFonts.length > 0 ? { googleFonts } : {}) };
}
