/**
 * Petite bibliothèque de couleur (sans dépendance) : conversion hex ↔ OKLCH, contraste WCAG 2.x,
 * mélanges et ajustements garantissant un ratio de contraste. Module pur, utilisable côté serveur et client.
 */

export interface RGB {
  /** Composantes sRGB 0–255. */
  r: number;
  g: number;
  b: number;
}

export interface OKLCH {
  /** Clarté perceptuelle 0–1. */
  l: number;
  /** Chroma (≈ 0–0.4). */
  c: number;
  /** Teinte en degrés 0–360. */
  h: number;
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_RE.test(value.trim());
}

/** Analyse `#rgb` ou `#rrggbb`. Renvoie `null` si la valeur n'est pas une couleur hexadécimale. */
export function parseHex(value: string): RGB | null {
  const v = value.trim();
  if (!HEX_RE.test(v)) return null;
  const hex = v.length === 4 ? v.slice(1).replace(/./g, (ch) => ch + ch) : v.slice(1);
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mustParse(value: string): RGB {
  const rgb = parseHex(value);
  if (!rgb) throw new Error(`Couleur hexadécimale invalide : « ${value} »`);
  return rgb;
}

const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

export function toHex({ r, g, b }: RGB): string {
  const part = (x: number) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

/** Normalise en `#rrggbb` minuscules. */
export function normalizeHex(value: string): string {
  return toHex(mustParse(value));
}

const toLinear = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
};
const fromLinear = (x: number) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

/** Luminance relative WCAG (0 = noir, 1 = blanc). */
export function relativeLuminance(color: string | RGB): number {
  const { r, g, b } = typeof color === "string" ? mustParse(color) : color;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Ratio de contraste WCAG entre deux couleurs (1 à 21). */
export function contrastRatio(a: string | RGB, b: string | RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

interface Lab {
  l: number;
  a: number;
  b: number;
}

function rgbToOklab({ r, g, b }: RGB): Lab {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabToLinear({ l, a, b }: Lab): [number, number, number] {
  const l_ = Math.pow(l + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m_ = Math.pow(l - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s_ = Math.pow(l - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

export function toOklch(color: string | RGB): OKLCH {
  const lab = rgbToOklab(typeof color === "string" ? mustParse(color) : color);
  const c = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
  let h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: lab.l, c, h: c < 1e-5 ? 0 : h };
}

const inGamut = (lin: [number, number, number]) => lin.every((x) => x >= -0.0005 && x <= 1.0005);

/** Convertit OKLCH → hex ; réduit la chroma si la couleur sort du gamut sRGB (la teinte et la clarté sont préservées). */
export function fromOklch({ l, c, h }: OKLCH): string {
  const L = clamp(l, 0, 1);
  const rad = (h * Math.PI) / 180;
  const at = (chroma: number) => oklabToLinear({ l: L, a: chroma * Math.cos(rad), b: chroma * Math.sin(rad) });
  let lin = at(Math.max(0, c));
  if (!inGamut(lin)) {
    let lo = 0;
    let hi = Math.max(0, c);
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(at(mid))) lo = mid;
      else hi = mid;
    }
    lin = at(lo);
  }
  return toHex({ r: fromLinear(clamp(lin[0], 0, 1)), g: fromLinear(clamp(lin[1], 0, 1)), b: fromLinear(clamp(lin[2], 0, 1)) });
}

/** Remplace la clarté OKLCH d'une couleur (0–1). */
export function withLightness(color: string, l: number): string {
  const o = toOklch(color);
  return fromOklch({ ...o, l });
}

/** Décale la clarté OKLCH (positif = plus clair). */
export function shiftLightness(color: string, delta: number): string {
  const o = toOklch(color);
  return fromOklch({ ...o, l: clamp(o.l + delta, 0, 1) });
}

/** Mélange perceptuel (OKLab) : `t = 0` → `a`, `t = 1` → `b`. */
export function mix(a: string, b: string, t: number): string {
  const la = rgbToOklab(mustParse(a));
  const lb = rgbToOklab(mustParse(b));
  const k = clamp(t, 0, 1);
  const lin = oklabToLinear({ l: la.l + (lb.l - la.l) * k, a: la.a + (lb.a - la.a) * k, b: la.b + (lb.b - la.b) * k });
  return toHex({ r: fromLinear(clamp(lin[0], 0, 1)), g: fromLinear(clamp(lin[1], 0, 1)), b: fromLinear(clamp(lin[2], 0, 1)) });
}

/**
 * Ajuste la clarté de `color` (teinte conservée) jusqu'à atteindre `minRatio` de contraste face à `against`.
 * `direction` : "darker", "lighter" ou "auto" (s'éloigne de `against`). Renvoie la couleur inchangée si elle suffit déjà.
 */
export function ensureContrast(
  color: string,
  against: string,
  minRatio = 4.5,
  direction: "auto" | "darker" | "lighter" = "auto",
): string {
  if (contrastRatio(color, against) >= minRatio) return normalizeHex(color);
  const o = toOklch(color);
  const dir =
    direction === "auto" ? (relativeLuminance(against) > 0.4 ? "darker" : "lighter") : direction;
  // Recherche dichotomique de la clarté la plus proche de l'originale qui satisfait le ratio.
  let lo = dir === "darker" ? 0 : o.l;
  let hi = dir === "darker" ? o.l : 1;
  const ok = (l: number) => contrastRatio(fromOklch({ ...o, l }), against) >= minRatio;
  const extreme = dir === "darker" ? lo : hi;
  if (!ok(extreme)) {
    // Même le noir/blanc teinté ne suffit pas dans ce sens : on essaie l'autre.
    if (direction === "auto") return ensureContrast(color, against, minRatio, dir === "darker" ? "lighter" : "darker");
    return fromOklch({ ...o, l: extreme });
  }
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (dir === "darker") {
      if (ok(mid)) lo = mid;
      else hi = mid;
    } else if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return fromOklch({ ...o, l: dir === "darker" ? lo : hi });
}

/** Choisit la couleur de texte la plus lisible sur `background` parmi `candidates` (blanc préféré s'il atteint `minRatio`). */
export function readableTextOn(background: string, minRatio = 4.5, light = "#ffffff", dark = "#16131f"): string {
  const withLight = contrastRatio(light, background);
  if (withLight >= minRatio) return light;
  const withDark = contrastRatio(dark, background);
  return withDark >= withLight ? dark : light;
}
