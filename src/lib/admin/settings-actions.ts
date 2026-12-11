"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { fieldErrorsOf } from "@/lib/auth/validation";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { logAudit } from "./audit";
import { fail, ok, str, bool, type ActionResult } from "./result";
import { aiSchema, featuredSchema, generalSchema, legalSchema, LEGAL_FIELDS, type SettingKey } from "./settings";

async function put(key: SettingKey, value: unknown) {
  await db
    .insert(siteSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

export async function saveGeneralSettings(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = generalSchema.safeParse({
    siteName: str(form, "siteName"),
    registrationOpen: bool(form, "registrationOpen"),
    contactEmail: str(form, "contactEmail"),
    defaultPreset: str(form, "defaultPreset"),
  });
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrorsOf(parsed.error));
  if (!THEME_PRESETS[parsed.data.defaultPreset]) return fail("Préréglage de thème inconnu.", { defaultPreset: "Préréglage inconnu." });
  await put("general", parsed.data);
  await logAudit(admin.id, "settings.general", "settings", "general", parsed.data);
  revalidatePath("/", "layout");
  return ok("Réglages généraux enregistrés.");
}

export async function saveAiSettings(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const enabled = bool(form, "enabled");
  const parsed = aiSchema.safeParse({
    enabled,
    // Le tuteur IA lit `tutorEnabled` (src/lib/ai/usage.ts) : il suit l'interrupteur général.
    tutorEnabled: enabled,
    dailyLimits: { student: Number(str(form, "student")), teacher: Number(str(form, "teacher")), admin: Number(str(form, "admin")) },
  });
  if (!parsed.success) return fail("Les quotas doivent être des nombres entiers positifs.");
  await put("ai", parsed.data);
  await logAudit(admin.id, "settings.ai", "settings", "ai", parsed.data);
  revalidatePath("/admin/parametres");
  return ok("Réglages de l'IA enregistrés.");
}

export async function saveFeaturedSettings(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = featuredSchema.safeParse({
    courses: form.getAll("courses").filter((v): v is string => typeof v === "string"),
    programs: form.getAll("programs").filter((v): v is string => typeof v === "string"),
  });
  if (!parsed.success) return fail("Six éléments « à la une » au maximum par catégorie.");
  if (parsed.data.courses.length > 6 || parsed.data.programs.length > 6) return fail("Six éléments « à la une » au maximum par catégorie.");
  await put("featured", parsed.data);
  await logAudit(admin.id, "settings.featured", "settings", "featured", parsed.data);
  revalidatePath("/");
  revalidatePath("/admin/parametres");
  return ok("Contenus à la une enregistrés.");
}

export async function saveLegalSettings(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const raw: Record<string, string> = {};
  for (const f of LEGAL_FIELDS) raw[f.key] = str(form, f.key);
  const parsed = legalSchema.safeParse(raw);
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrorsOf(parsed.error));
  // On ne stocke que les champs renseignés (les pages légales affichent « à compléter » sinon).
  const value = Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== ""));
  await put("legal", value);
  await logAudit(admin.id, "settings.legal", "settings", "legal", { fields: Object.keys(value) });
  for (const path of ["/mentions-legales", "/confidentialite", "/cgu", "/conditions", "/admin/parametres"]) revalidatePath(path);
  return ok("Informations légales enregistrées.");
}

