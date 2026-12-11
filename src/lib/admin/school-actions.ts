"use server";

import { revalidatePath } from "next/cache";
import { eq, ne, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { schools } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { isUniqueViolation } from "@/lib/auth/users";
import { newId, slugify } from "@/lib/ids";
import { logAudit } from "./audit";
import { fail, ok, str, bool, type ActionResult } from "./result";
import { buildSchoolTheme } from "./theme-builder";

const optional = (max: number) => z.string().trim().max(max).transform((v) => (v === "" ? null : v));
const httpUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\/[^\s<>"']+$/i.test(v), `${label} : indiquez une adresse commençant par http:// ou https://.`)
    .transform((v) => (v === "" ? null : v));

const schoolSchema = z.object({
  name: z.string().trim().min(2, "Indiquez le nom de l'école.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Indiquez un identifiant d'URL.")
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets uniquement."),
  shortName: optional(40),
  kind: optional(80),
  sector: optional(80),
  city: optional(80),
  website: httpUrl("Site web"),
  logoUrl: httpUrl("Logo"),
  tagline: optional(160),
  description: optional(4000),
  researchRef: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === "" || /^[a-z0-9-]+\/[a-z0-9-]+$/i.test(v), "Format attendu : région/identifiant (ex. montpellier/dawan-montpellier).")
    .transform((v) => (v === "" ? null : v)),
  preset: z.string().max(40),
  primary: z.string().max(9),
  accent: z.string().max(9),
  radius: z.coerce.number().min(0).max(28),
  fontDisplay: z.string().trim().max(50),
  fontBody: z.string().trim().max(50),
});

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

function pick(form: FormData) {
  const keys = ["name", "slug", "shortName", "kind", "sector", "city", "website", "logoUrl", "tagline", "description", "researchRef", "preset", "primary", "accent", "radius", "fontDisplay", "fontBody"];
  const raw: Record<string, string> = {};
  for (const k of keys) raw[k] = str(form, k);
  // La description garde ses retours à la ligne : on relit sans trim agressif.
  raw.description = typeof form.get("description") === "string" ? (form.get("description") as string).trim() : "";
  if (!raw.slug && raw.name) raw.slug = slugify(raw.name);
  if (!raw.radius) raw.radius = "10";
  return raw;
}

export async function saveSchool(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const id = str(form, "id");
  const parsed = schoolSchema.safeParse(pick(form));
  if (!parsed.success) return fail("Vérifiez les champs signalés.", fieldErrors(parsed.error));
  const d = parsed.data;
  const customTheme = bool(form, "useTheme");
  const theme = customTheme
    ? buildSchoolTheme({ preset: d.preset, primary: d.primary, accent: d.accent, radius: d.radius, fontDisplay: d.fontDisplay, fontBody: d.fontBody })
    : null;
  const values = {
    name: d.name,
    slug: d.slug,
    shortName: d.shortName,
    kind: d.kind,
    sector: d.sector,
    city: d.city,
    website: d.website,
    logoUrl: d.logoUrl,
    tagline: d.tagline,
    description: d.description,
    researchRef: d.researchRef,
    theme,
    isPublic: bool(form, "isPublic"),
    updatedAt: new Date(),
  };
  try {
    if (id) {
      const [existing] = await db.select({ id: schools.id }).from(schools).where(eq(schools.id, id)).limit(1);
      if (!existing) return fail("École introuvable.");
      const [clash] = await db.select({ id: schools.id }).from(schools).where(and(eq(schools.slug, d.slug), ne(schools.id, id))).limit(1);
      if (clash) return fail("Cet identifiant d'URL est déjà pris.", { slug: "Identifiant déjà utilisé." });
      // Une école modifiée dans l'application ne doit plus être écrasée par l'import de content/.
      await db.update(schools).set({ ...values, source: "app" }).where(eq(schools.id, id));
      await logAudit(admin.id, "school.updated", "school", id, { slug: d.slug, themed: Boolean(theme), public: values.isPublic });
      revalidatePath("/admin/ecoles");
      revalidatePath("/ecoles");
      revalidatePath(`/ecoles/${d.slug}`);
      return ok("École enregistrée.");
    }
    const newSchoolId = newId();
    await db.insert(schools).values({ id: newSchoolId, ...values, source: "app" });
    await logAudit(admin.id, "school.created", "school", newSchoolId, { slug: d.slug, researchRef: d.researchRef });
    revalidatePath("/admin/ecoles");
    revalidatePath("/ecoles");
    return ok("École créée.", { redirectTo: `/admin/ecoles/${newSchoolId}` });
  } catch (error) {
    if (isUniqueViolation(error)) return fail("Cet identifiant d'URL est déjà pris.", { slug: "Identifiant déjà utilisé." });
    throw error;
  }
}

export async function setSchoolPublic(schoolId: string, isPublic: boolean): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [school] = await db.select({ id: schools.id, name: schools.name, slug: schools.slug }).from(schools).where(eq(schools.id, String(schoolId))).limit(1);
  if (!school) return fail("École introuvable.");
  await db.update(schools).set({ isPublic, updatedAt: new Date() }).where(eq(schools.id, school.id));
  await logAudit(admin.id, isPublic ? "school.published" : "school.unpublished", "school", school.id, { slug: school.slug });
  revalidatePath("/admin/ecoles");
  revalidatePath("/ecoles");
  return ok(isPublic ? `${school.name} est publique.` : `${school.name} est masquée du public.`);
}

export async function deleteSchool(schoolId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [school] = await db.select({ id: schools.id, name: schools.name, slug: schools.slug }).from(schools).where(eq(schools.id, String(schoolId))).limit(1);
  if (!school) return fail("École introuvable.");
  await db.delete(schools).where(eq(schools.id, school.id));
  await logAudit(admin.id, "school.deleted", "school", school.id, { slug: school.slug, name: school.name });
  revalidatePath("/admin/ecoles");
  revalidatePath("/ecoles");
  return ok(`L'école ${school.name} a été supprimée.`, { redirectTo: "/admin/ecoles" });
}
