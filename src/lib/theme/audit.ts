/**
 * Audit d'accessibilité d'un thème : vérifie les couples texte/fond réellement utilisés par le kit UI
 * (WCAG 2.1 AA : 4,5:1 pour le texte, 3:1 pour les éléments d'interface).
 */
import { contrastRatio, isHexColor } from "./color";
import type { ColorToken, TokenMap } from "./types";

export interface ContrastCheck {
  /** Token au premier plan (texte, bordure, anneau de focus). */
  fg: ColorToken;
  /** Token de fond. */
  bg: ColorToken;
  /** Ratio minimal exigé. */
  min: number;
  /** `required` : garanti par `deriveTheme` et tous les préréglages ; `recommended` : conseillé (texte coloré sur fond de page). */
  level: "required" | "recommended";
}

const SURFACES: ColorToken[] = ["bg", "bg-subtle", "surface", "surface-2"];
const each = (fgs: ColorToken[], bgs: ColorToken[], min: number, level: ContrastCheck["level"]): ContrastCheck[] =>
  fgs.flatMap((fg) => bgs.map((bg) => ({ fg, bg, min, level })));

export const CONTRAST_CHECKS: ContrastCheck[] = [
  ...each(["text", "text-muted", "text-subtle"], SURFACES, 4.5, "required"),
  ...each(["primary-fg"], ["primary", "primary-hover"], 4.5, "required"),
  ...each(["primary"], [...SURFACES, "primary-soft"], 4.5, "required"),
  ...each(["accent-fg"], ["accent"], 4.5, "required"),
  ...each(["text"], ["primary-soft", "accent-soft", "success-soft", "warning-soft", "danger-soft", "info-soft"], 4.5, "required"),
  ...each(["success"], [...SURFACES, "success-soft"], 4.5, "required"),
  ...each(["warning"], [...SURFACES, "warning-soft"], 4.5, "required"),
  ...each(["danger"], [...SURFACES, "danger-soft"], 4.5, "required"),
  ...each(["info"], [...SURFACES, "info-soft"], 4.5, "required"),
  ...each(["border-strong", "ring"], ["bg", "surface"], 3, "required"),
  ...each(["accent"], ["bg", "surface"], 4.5, "recommended"),
];

export interface ContrastIssue extends ContrastCheck {
  ratio: number;
  fgColor: string;
  bgColor: string;
}

/**
 * Renvoie les couples qui n'atteignent pas leur ratio minimal pour un jeu de tokens **complet** (un mode).
 * Les valeurs non hexadécimales (ex. `oklch(...)`) sont ignorées : elles ne peuvent pas être mesurées ici.
 */
export function auditTokens(tokens: TokenMap, options: { includeRecommended?: boolean } = {}): ContrastIssue[] {
  const issues: ContrastIssue[] = [];
  for (const check of CONTRAST_CHECKS) {
    if (check.level === "recommended" && !options.includeRecommended) continue;
    const fgColor = tokens[check.fg];
    const bgColor = tokens[check.bg];
    if (!isHexColor(fgColor) || !isHexColor(bgColor)) continue;
    const ratio = contrastRatio(fgColor, bgColor);
    if (ratio < check.min) issues.push({ ...check, ratio: Math.round(ratio * 100) / 100, fgColor, bgColor });
  }
  return issues;
}
