/**
 * Préréglages de thème : le thème par défaut du site + des directions artistiques prêtes à l'emploi.
 * Une école peut en choisir un (`schools.theme = { preset: "editorial" }`) puis surcharger quelques tokens.
 * Tous les préréglages passent l'audit de contraste AA (`auditTokens`), vérifié par les tests unitaires.
 */
import { contrastRatio, ensureContrast, mix } from "./color";
import { DEFAULT_DARK, DEFAULT_LIGHT } from "./default-theme";
import { deriveBrandTokens } from "./derive";
import { fontStack, googleFontSpec } from "./fonts";
import type { ThemeTokens, TokenMap } from "./types";

export interface ThemePreset {
  id: string;
  /** Nom affiché (français). */
  name: string;
  description: string;
  /** Public / registre visé. */
  audience: string;
  theme: ThemeTokens;
}

type Mode = "light" | "dark";
type NeutralKey = "bg" | "bg-subtle" | "surface" | "surface-2" | "border" | "border-strong" | "text" | "text-muted" | "text-subtle";
type Neutrals = Record<NeutralKey, string>;

interface PresetSpec {
  primary: string;
  accent: string;
  /** Couleurs de marque spécifiques au mode sombre (sinon dérivées automatiquement). */
  darkPrimary?: string;
  darkAccent?: string;
  light: Neutrals;
  dark: Neutrals;
  radius: [sm: number, md: number, lg: number];
  fontDisplay?: string;
  fontBody?: string;
  fontMono?: string;
  /** Surcharges libres (ombres…). */
  extraLight?: TokenMap;
  extraDark?: TokenMap;
}

const SEMANTIC = ["success", "warning", "danger", "info"] as const;

/** Ajuste les couleurs d'état du thème de base pour qu'elles restent lisibles sur les fonds neutres du préréglage. */
function semanticTokens(mode: Mode, neutrals: Neutrals): TokenMap {
  const base = mode === "light" ? DEFAULT_LIGHT : DEFAULT_DARK;
  const surfaces = [neutrals.bg, neutrals["bg-subtle"], neutrals.surface, neutrals["surface-2"]];
  const out: TokenMap = {};
  for (const name of SEMANTIC) {
    const soft = mix(base[name], neutrals.surface, mode === "light" ? 0.88 : 0.82);
    let color: string = base[name];
    for (const against of [...surfaces, soft]) color = ensureContrast(color, against, 4.5, mode === "light" ? "darker" : "lighter");
    out[name] = color;
    out[`${name}-soft`] = contrastRatio(neutrals.text, soft) >= 4.5 ? soft : mix(soft, neutrals.surface, 0.5);
  }
  return out;
}

function buildMode(mode: Mode, spec: PresetSpec): TokenMap {
  const neutrals = spec[mode];
  const brand = deriveBrandTokens(
    mode,
    {
      primary: mode === "dark" ? (spec.darkPrimary ?? spec.primary) : spec.primary,
      accent: mode === "dark" ? (spec.darkAccent ?? spec.accent) : spec.accent,
    },
    neutrals,
  );
  return { ...neutrals, ...brand, ...semanticTokens(mode, neutrals), ...(mode === "light" ? spec.extraLight : spec.extraDark) };
}

function buildTheme(spec: PresetSpec): ThemeTokens {
  const light = buildMode("light", spec);
  const dark = buildMode("dark", spec);
  light["radius-sm"] = `${spec.radius[0]}px`;
  light.radius = `${spec.radius[1]}px`;
  light["radius-lg"] = `${spec.radius[2]}px`;
  const googleFonts: string[] = [];
  const font = (token: "font-display" | "font-body" | "font-mono", family: string | undefined, fallback: "sans" | "mono") => {
    if (!family) return;
    light[token] = fontStack(family, fallback);
    const g = googleFontSpec(family);
    if (!googleFonts.includes(g)) googleFonts.push(g);
  };
  font("font-display", spec.fontDisplay, "sans");
  font("font-body", spec.fontBody, "sans");
  font("font-mono", spec.fontMono, "mono");
  return { light, dark, ...(googleFonts.length ? { googleFonts } : {}) };
}

export const DEFAULT_PRESET_ID = "atelier";

/** Thème par défaut complet (tous les tokens, clair + sombre) — miroir de globals.css. */
export const DEFAULT_THEME: ThemeTokens = { light: { ...DEFAULT_LIGHT }, dark: { ...DEFAULT_DARK } };

export const THEME_PRESETS: Record<string, ThemePreset> = {
  atelier: {
    id: "atelier",
    name: "Atelier clair",
    description: "Papier chaud, encre aubergine, indigo et terre cuite. Le thème par défaut d'Online Academy.",
    audience: "Public mixte, écoles généralistes",
    theme: DEFAULT_THEME,
  },
  imprime: {
    id: "imprime",
    name: "Imprimé technique",
    description: "Beige et marine, titres en monospace, angles vifs et ombres franches façon sérigraphie.",
    audience: "Identité « dev » affirmée, écoles d'ingénieurs",
    theme: buildTheme({
      primary: "#3a10e5",
      accent: "#ffd300",
      light: {
        bg: "#fbf5e9",
        "bg-subtle": "#f3ebd9",
        surface: "#fffdf8",
        "surface-2": "#f8f1e2",
        border: "#d6cbb2",
        "border-strong": "#10162f",
        text: "#10162f",
        "text-muted": "#454a63",
        "text-subtle": "#5f6480",
      },
      dark: {
        bg: "#0c1126",
        "bg-subtle": "#10162f",
        surface: "#151c3a",
        "surface-2": "#1c2447",
        border: "#2b3460",
        "border-strong": "#8e97c2",
        text: "#fff8ec",
        "text-muted": "#c0c4dc",
        "text-subtle": "#989dbd",
      },
      darkPrimary: "#9d8cff",
      radius: [2, 3, 4],
      fontDisplay: "Space Mono",
      fontBody: "IBM Plex Sans",
      fontMono: "IBM Plex Mono",
      extraLight: {
        "shadow-sm": "2px 2px 0 rgb(16 22 47 / 0.9)",
        shadow: "4px 4px 0 rgb(16 22 47 / 0.9)",
        "shadow-lg": "8px 8px 0 rgb(16 22 47 / 0.9)",
      },
      extraDark: {
        "shadow-sm": "2px 2px 0 rgb(0 0 0 / 0.7)",
        shadow: "4px 4px 0 rgb(0 0 0 / 0.7)",
        "shadow-lg": "8px 8px 0 rgb(0 0 0 / 0.7)",
      },
    }),
  },
  "studio-nuit": {
    id: "studio-nuit",
    name: "Studio nuit",
    description: "Gris froids, vert néon et violet électrique : l'esprit des outils de développeurs, pensé d'abord pour le sombre.",
    audience: "Bootcamps, reconversion tech",
    theme: buildTheme({
      primary: "#067a4b",
      accent: "#6d28f0",
      darkPrimary: "#2fe08b",
      darkAccent: "#a78bff",
      light: {
        bg: "#f6f7f9",
        "bg-subtle": "#eceef2",
        surface: "#ffffff",
        "surface-2": "#f2f4f7",
        border: "#dfe2e8",
        "border-strong": "#858b98",
        text: "#0b0d12",
        "text-muted": "#4a505c",
        "text-subtle": "#636977",
      },
      dark: {
        bg: "#08090b",
        "bg-subtle": "#0d0f12",
        surface: "#111317",
        "surface-2": "#181b20",
        border: "#24272e",
        "border-strong": "#6c7280",
        text: "#f4f5f7",
        "text-muted": "#aeb3bd",
        "text-subtle": "#8a909c",
      },
      radius: [5, 8, 12],
      fontDisplay: "Space Grotesk",
      fontBody: "Geist",
      extraDark: {
        "shadow-sm": "0 1px 2px rgb(0 0 0 / 0.6)",
        shadow: "0 0 0 1px rgb(255 255 255 / 0.04), 0 4px 14px rgb(0 0 0 / 0.6)",
        "shadow-lg": "0 0 0 1px rgb(255 255 255 / 0.05), 0 20px 48px rgb(0 0 0 / 0.7)",
      },
    }),
  },
  ludique: {
    id: "ludique",
    name: "Ludique",
    description: "Blanc lumineux, vert franc et jaune soleil, formes très arrondies et boutons en relief.",
    audience: "Lycéens, grands débutants",
    theme: buildTheme({
      primary: "#1f9d3a",
      accent: "#ffc800",
      darkPrimary: "#6fdc4b",
      light: {
        bg: "#ffffff",
        "bg-subtle": "#f1f7ee",
        surface: "#ffffff",
        "surface-2": "#f6faf3",
        border: "#dfe8da",
        "border-strong": "#7f8c78",
        text: "#23272b",
        "text-muted": "#4d5559",
        "text-subtle": "#646d70",
      },
      dark: {
        bg: "#131f24",
        "bg-subtle": "#17262c",
        surface: "#1c2c33",
        "surface-2": "#23363e",
        border: "#31474f",
        "border-strong": "#77909a",
        text: "#f1f7f9",
        "text-muted": "#b9c8ce",
        "text-subtle": "#98aab1",
      },
      radius: [10, 16, 24],
      fontDisplay: "Nunito",
      fontBody: "Nunito",
      extraLight: {
        "shadow-sm": "0 2px 0 rgb(35 39 43 / 0.08)",
        shadow: "0 4px 0 rgb(35 39 43 / 0.08)",
        "shadow-lg": "0 6px 0 rgb(35 39 43 / 0.08), 0 16px 32px rgb(35 39 43 / 0.1)",
      },
      extraDark: {
        "shadow-sm": "0 2px 0 rgb(0 0 0 / 0.35)",
        shadow: "0 4px 0 rgb(0 0 0 / 0.35)",
        "shadow-lg": "0 6px 0 rgb(0 0 0 / 0.35), 0 16px 32px rgb(0 0 0 / 0.4)",
      },
    }),
  },
  editorial: {
    id: "editorial",
    name: "Éditorial premium",
    description: "Marine profond, vert sapin et or, grands titres à empattements, angles discrets.",
    audience: "Formation continue, écoles privées",
    theme: buildTheme({
      primary: "#0b5d45",
      accent: "#b0822a",
      darkPrimary: "#63d4a8",
      darkAccent: "#e3b964",
      light: {
        bg: "#fdfcf9",
        "bg-subtle": "#f4f1ea",
        surface: "#ffffff",
        "surface-2": "#f8f6f0",
        border: "#e3dfd4",
        "border-strong": "#8b8778",
        text: "#0b1330",
        "text-muted": "#454b63",
        "text-subtle": "#62677c",
      },
      dark: {
        bg: "#070b21",
        "bg-subtle": "#0b1029",
        surface: "#101633",
        "surface-2": "#171e40",
        border: "#252d55",
        "border-strong": "#737ba6",
        text: "#f5f3ec",
        "text-muted": "#b9bdd2",
        "text-subtle": "#9197b5",
      },
      radius: [2, 4, 8],
      fontDisplay: "Fraunces",
      fontBody: "DM Sans",
      extraLight: {
        "shadow-sm": "0 1px 2px rgb(11 19 48 / 0.05)",
        shadow: "0 4px 16px rgb(11 19 48 / 0.07)",
        "shadow-lg": "0 24px 56px rgb(11 19 48 / 0.12)",
      },
    }),
  },
  campus: {
    id: "campus",
    name: "Campus",
    description: "Blanc et bleu universitaire, gris froids, typographie neutre : sobre et institutionnel.",
    audience: "Universités, IUT, organismes publics",
    theme: buildTheme({
      primary: "#0056d2",
      accent: "#d7263d",
      darkPrimary: "#7fb0ff",
      darkAccent: "#ff8494",
      light: {
        bg: "#ffffff",
        "bg-subtle": "#f2f5fa",
        surface: "#ffffff",
        "surface-2": "#f6f8fc",
        border: "#dde3ee",
        "border-strong": "#7f8aa0",
        text: "#101c33",
        "text-muted": "#47526a",
        "text-subtle": "#5f6a82",
      },
      dark: {
        bg: "#0b1220",
        "bg-subtle": "#0f1727",
        surface: "#141d30",
        "surface-2": "#1b263c",
        border: "#2a3650",
        "border-strong": "#73809c",
        text: "#eef3fb",
        "text-muted": "#b3bed1",
        "text-subtle": "#8f9bb2",
      },
      radius: [4, 8, 12],
      fontDisplay: "Source Sans 3",
      fontBody: "Source Sans 3",
    }),
  },
  corail: {
    id: "corail",
    name: "Corail",
    description: "Pêche et corail, sarcelle en contrepoint, titres ronds et généreux : chaleureux et créatif.",
    audience: "Écoles créatives, numérique & design",
    theme: buildTheme({
      primary: "#c8402a",
      accent: "#0f766e",
      darkPrimary: "#ff9580",
      darkAccent: "#4fd1c5",
      light: {
        bg: "#fff8f2",
        "bg-subtle": "#fbeee3",
        surface: "#ffffff",
        "surface-2": "#fdf3ea",
        border: "#f0dccb",
        "border-strong": "#9a8272",
        text: "#2a1a17",
        "text-muted": "#5e4a44",
        "text-subtle": "#77605a",
      },
      dark: {
        bg: "#1a1210",
        "bg-subtle": "#201614",
        surface: "#271b18",
        "surface-2": "#31231f",
        border: "#44312b",
        "border-strong": "#93776c",
        text: "#fdf1ea",
        "text-muted": "#d0b9af",
        "text-subtle": "#ad958b",
      },
      radius: [8, 14, 22],
      fontDisplay: "Outfit",
      fontBody: "Plus Jakarta Sans",
    }),
  },
};

export const THEME_PRESET_LIST: ThemePreset[] = Object.values(THEME_PRESETS);

export function getPreset(id: string | null | undefined): ThemePreset | undefined {
  return id && Object.prototype.hasOwnProperty.call(THEME_PRESETS, id) ? THEME_PRESETS[id] : undefined;
}
