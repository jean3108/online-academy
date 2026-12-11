/**
 * Thème par défaut « Atelier clair » — valeurs de référence des tokens.
 * ⚠️ Doit rester synchronisé avec `src/app/globals.css` (un test unitaire le vérifie).
 */
import type { TokenMap } from "./types";

export const DEFAULT_FONT_DISPLAY =
  'var(--font-oa-display), "Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
export const DEFAULT_FONT_BODY =
  'var(--font-oa-body), "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const DEFAULT_FONT_MONO =
  'var(--font-oa-mono), "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const DEFAULT_LIGHT: Required<TokenMap> = {
  bg: "#faf8f4",
  "bg-subtle": "#f3f0e9",
  surface: "#ffffff",
  "surface-2": "#f7f4ee",
  border: "#e5e0d6",
  "border-strong": "#8f887b",
  text: "#1d1929",
  "text-muted": "#575264",
  "text-subtle": "#6d6879",
  primary: "#5443d6",
  "primary-hover": "#4534bd",
  "primary-fg": "#ffffff",
  "primary-soft": "#ece9fd",
  accent: "#c2410c",
  "accent-fg": "#ffffff",
  "accent-soft": "#fce9dd",
  success: "#17754b",
  "success-soft": "#e1f3e8",
  warning: "#8a5000",
  "warning-soft": "#fbefd3",
  danger: "#bd261d",
  "danger-soft": "#fbe4e1",
  info: "#1a5fb0",
  "info-soft": "#e1edfa",
  ring: "#5443d6",
  "radius-sm": "6px",
  radius: "10px",
  "radius-lg": "16px",
  "radius-full": "999px",
  "shadow-sm": "0 1px 2px rgb(29 25 41 / 0.06)",
  shadow: "0 2px 8px rgb(29 25 41 / 0.08), 0 1px 2px rgb(29 25 41 / 0.05)",
  "shadow-lg": "0 16px 40px rgb(29 25 41 / 0.14), 0 3px 8px rgb(29 25 41 / 0.06)",
  "font-display": DEFAULT_FONT_DISPLAY,
  "font-body": DEFAULT_FONT_BODY,
  "font-mono": DEFAULT_FONT_MONO,
};

export const DEFAULT_DARK: Required<TokenMap> = {
  ...DEFAULT_LIGHT,
  bg: "#100f16",
  "bg-subtle": "#15141c",
  surface: "#1a1922",
  "surface-2": "#22212c",
  border: "#2f2d3b",
  "border-strong": "#716d80",
  text: "#f2f0f7",
  "text-muted": "#b8b4c6",
  "text-subtle": "#9692a5",
  primary: "#a59aff",
  "primary-hover": "#b9b0ff",
  "primary-fg": "#15103b",
  "primary-soft": "#2a2552",
  accent: "#ff9a62",
  "accent-fg": "#2d1200",
  "accent-soft": "#40251a",
  success: "#4fc98f",
  "success-soft": "#143122",
  warning: "#f0b54e",
  "warning-soft": "#35280f",
  danger: "#f47c73",
  "danger-soft": "#3d1a18",
  info: "#70b5f5",
  "info-soft": "#142b42",
  ring: "#a59aff",
  "shadow-sm": "0 1px 2px rgb(0 0 0 / 0.4)",
  shadow: "0 2px 8px rgb(0 0 0 / 0.45), 0 1px 2px rgb(0 0 0 / 0.3)",
  "shadow-lg": "0 16px 40px rgb(0 0 0 / 0.6), 0 3px 8px rgb(0 0 0 / 0.35)",
};
