/**
 * Construction du thème d'une école à partir d'un petit formulaire de branding (module pur, utilisable côté
 * client pour l'aperçu en direct ET côté serveur pour l'enregistrement : le serveur recalcule toujours le thème).
 */
import { auditTokens, deriveBrandTokens, deriveTheme, getPreset, resolveTheme } from "@/lib/theme";
import { DEFAULT_DARK, DEFAULT_LIGHT } from "@/lib/theme/default-theme";
import { isHexColor, normalizeHex } from "@/lib/theme/color";
import { fontStack, googleFontSpec } from "@/lib/theme/fonts";
import type { ThemeTokens, TokenMap } from "@/lib/theme/types";

export interface BrandForm {
  /** Identifiant d'un préréglage ou `""` pour partir du thème par défaut. */
  preset: string;
  primary: string;
  accent: string;
  /** Rayon de base en pixels (0 à 28). */
  radius: number;
  fontDisplay: string;
  fontBody: string;
}

const FAMILY_RE = /^[A-Za-z0-9][A-Za-z0-9 ]{0,48}$/;
type Neutrals = Pick<Required<TokenMap>, "bg" | "bg-subtle" | "surface" | "surface-2">;

function clampRadius(radius: number): number {
  return Math.min(28, Math.max(0, Math.round(Number.isFinite(radius) ? radius : 10)));
}

export function buildSchoolTheme(form: BrandForm): ThemeTokens {
  const primary = isHexColor(form.primary) ? normalizeHex(form.primary) : DEFAULT_LIGHT.primary;
  const accent = isHexColor(form.accent) ? normalizeHex(form.accent) : DEFAULT_LIGHT.accent;
  const radius = clampRadius(form.radius);
  const fontDisplay = FAMILY_RE.test(form.fontDisplay.trim()) ? form.fontDisplay.trim() : "";
  const fontBody = FAMILY_RE.test(form.fontBody.trim()) ? form.fontBody.trim() : "";
  const preset = getPreset(form.preset);

  if (!preset) {
    return deriveTheme({ primary, accent, radius, fontDisplay: fontDisplay || undefined, fontBody: fontBody || undefined });
  }

  const base = preset.theme;
  const light: TokenMap = { ...(base.light ?? {}) };
  const dark: TokenMap = { ...(base.dark ?? {}) };
  Object.assign(light, deriveBrandTokens("light", { primary, accent }, { ...DEFAULT_LIGHT, ...(base.light ?? {}) } as Neutrals));
  Object.assign(dark, deriveBrandTokens("dark", { primary, accent }, { ...DEFAULT_DARK, ...(base.dark ?? {}) } as Neutrals));
  Object.assign(light, {
    "radius-sm": `${Math.round(radius * 0.6)}px`,
    radius: `${radius}px`,
    "radius-lg": `${Math.min(32, Math.round(radius * 1.6))}px`,
  });
  const googleFonts = [...(base.googleFonts ?? [])];
  if (fontDisplay) {
    light["font-display"] = fontStack(fontDisplay, "sans");
    googleFonts.push(googleFontSpec(fontDisplay));
  }
  if (fontBody) {
    light["font-body"] = fontStack(fontBody, "sans");
    googleFonts.push(googleFontSpec(fontBody));
  }
  return { preset: preset.id, light, dark, googleFonts: Array.from(new Set(googleFonts)) };
}

function firstFamily(stack: string | undefined): string {
  const match = stack?.match(/"([^"]{1,49})"/);
  return match?.[1] ?? "";
}

/** Reconstitue les valeurs du formulaire depuis un thème enregistré. */
export function formFromTheme(theme: ThemeTokens | null | undefined): BrandForm {
  const resolved = resolveTheme(theme);
  const radius = Number.parseFloat(resolved.light.radius ?? "");
  return {
    preset: theme?.preset && getPreset(theme.preset) ? theme.preset : "",
    primary: resolved.light.primary ?? DEFAULT_LIGHT.primary,
    accent: resolved.light.accent ?? DEFAULT_LIGHT.accent,
    radius: Number.isFinite(radius) ? clampRadius(radius) : 10,
    fontDisplay: firstFamily(resolved.light["font-display"]),
    fontBody: firstFamily(resolved.light["font-body"]),
  };
}

/** Jeu complet de variables CSS (sans le préfixe `--`) pour un mode, prêt à poser en `style` sur un conteneur d'aperçu. */
export function previewVariables(theme: ThemeTokens | null | undefined, mode: "light" | "dark"): Record<string, string> {
  const resolved = resolveTheme(theme);
  const structural = Object.fromEntries(Object.entries(resolved.light).filter(([k]) => k.startsWith("radius") || k.startsWith("font-")));
  const base = mode === "light" ? DEFAULT_LIGHT : DEFAULT_DARK;
  const merged = { ...base, ...(mode === "dark" ? { ...structural, ...resolved.dark } : resolved.light) };
  return Object.fromEntries(Object.entries(merged).map(([k, v]) => [`--${k}`, String(v)]));
}

export interface ContrastWarning {
  mode: "light" | "dark";
  message: string;
  ratio: number;
  min: number;
  level: "required" | "recommended";
}

/** Avertissements de contraste (AA) pour les deux modes. */
export function contrastWarnings(theme: ThemeTokens | null | undefined): ContrastWarning[] {
  const resolved = resolveTheme(theme);
  const out: ContrastWarning[] = [];
  for (const mode of ["light", "dark"] as const) {
    const tokens = { ...(mode === "light" ? DEFAULT_LIGHT : DEFAULT_DARK), ...(mode === "light" ? resolved.light : resolved.dark) };
    for (const issue of auditTokens(tokens, { includeRecommended: true })) {
      out.push({
        mode,
        message: `${issue.fg} sur ${issue.bg}`,
        ratio: Math.round(issue.ratio * 100) / 100,
        min: issue.min,
        level: issue.level,
      });
    }
  }
  return out;
}
