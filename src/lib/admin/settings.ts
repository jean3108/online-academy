/**
 * Réglages du site (table `site_settings`), typés et validés par zod avec valeurs par défaut.
 * Lecture réutilisable par tous les espaces : `getSiteSettings()`.
 * Clés : `general`, `ai` (partagée avec src/lib/ai/usage.ts), `featured` (partagée avec le catalogue), `legal`.
 */
import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { DEFAULT_PRESET_ID, THEME_PRESETS } from "@/lib/theme/presets";

const text = (max: number) => z.string().trim().max(max);

export const generalSchema = z.object({
  siteName: text(80).min(1).default("Online Academy"),
  registrationOpen: z.boolean().default(true),
  contactEmail: z.union([z.literal(""), z.email().max(254)]).default(""),
  defaultPreset: z.string().default(DEFAULT_PRESET_ID),
});
export const aiSchema = z.object({
  enabled: z.boolean().default(true),
  tutorEnabled: z.boolean().default(true),
  dailyLimits: z
    .object({
      student: z.number().int().min(0).max(100000).default(30),
      teacher: z.number().int().min(0).max(100000).default(120),
      admin: z.number().int().min(0).max(100000).default(300),
    })
    .default({ student: 30, teacher: 120, admin: 300 }),
});
export const featuredSchema = z.object({
  programs: z.array(z.string().max(120)).max(12).default([]),
  courses: z.array(z.string().max(120)).max(12).default([]),
});
export const LEGAL_FIELDS = [
  { key: "name", label: "Dénomination de l'éditeur" },
  { key: "legalForm", label: "Forme juridique" },
  { key: "address", label: "Adresse" },
  { key: "siret", label: "SIRET" },
  { key: "director", label: "Directeur de la publication" },
  { key: "email", label: "E-mail de contact légal" },
  { key: "phone", label: "Téléphone" },
  { key: "hostName", label: "Hébergeur" },
  { key: "hostAddress", label: "Adresse de l'hébergeur" },
  { key: "dpoEmail", label: "E-mail du délégué à la protection des données" },
] as const;
export const legalSchema = z.object({
  name: text(300).default(""),
  legalForm: text(300).default(""),
  address: text(300).default(""),
  siret: text(300).default(""),
  director: text(300).default(""),
  email: text(300).default(""),
  phone: text(300).default(""),
  hostName: text(300).default(""),
  hostAddress: text(300).default(""),
  dpoEmail: text(300).default(""),
});

export type GeneralSettings = z.infer<typeof generalSchema>;
export type AiSiteSettings = z.infer<typeof aiSchema>;
export type FeaturedSettings = z.infer<typeof featuredSchema>;
export type LegalSiteSettings = z.infer<typeof legalSchema>;

export interface SiteSettings {
  general: GeneralSettings;
  ai: AiSiteSettings;
  featured: FeaturedSettings;
  legal: LegalSiteSettings;
}

export const SETTING_KEYS = ["general", "ai", "featured", "legal"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

function parse<T extends z.ZodType>(schema: T, raw: unknown): z.infer<T> {
  const result = schema.safeParse(raw && typeof raw === "object" ? raw : {});
  if (result.success) return result.data;
  // Valeur corrompue : on retombe sur les valeurs par défaut champ par champ.
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kept: Record<string, unknown> = {};
  const shape = (schema as unknown as z.ZodObject).shape ?? {};
  for (const key of Object.keys(shape)) {
    if ((shape as Record<string, z.ZodType>)[key].safeParse(obj[key]).success) kept[key] = obj[key];
  }
  return schema.parse(kept);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await db.select().from(siteSettings).where(inArray(siteSettings.key, [...SETTING_KEYS]));
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const general = parse(generalSchema, byKey.get("general"));
  if (!THEME_PRESETS[general.defaultPreset]) general.defaultPreset = DEFAULT_PRESET_ID;
  return {
    general,
    ai: parse(aiSchema, byKey.get("ai")),
    featured: parse(featuredSchema, byKey.get("featured")),
    legal: parse(legalSchema, byKey.get("legal")),
  };
}

/** Vrai si les inscriptions sont ouvertes (à utiliser dans l'action d'inscription). */
export async function isRegistrationOpen(): Promise<boolean> {
  return (await getSiteSettings()).general.registrationOpen;
}
