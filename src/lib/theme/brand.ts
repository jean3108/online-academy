import { cache } from "react";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { schools } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { themeToCss, resolveTheme } from "./css";
import { googleFontsHref } from "./fonts";

/** Cookie portant le slug de l'école active (ou `none` pour refuser tout branding d'école). */
export const BRAND_COOKIE = "oa_brand";
export const BRAND_NONE = "none";
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export interface ActiveBrand {
  school: {
    id: string;
    slug: string;
    name: string;
    shortName: string | null;
    /** URL de logo vérifiée (https ou chemin interne) ou `null`. */
    logoUrl: string | null;
  };
  /** CSS de surcharge assaini (vide si l'école n'a pas de thème). */
  css: string;
  /** Feuille Google Fonts de l'école, ou `null`. */
  fontsHref: string | null;
  source: "cookie" | "user";
}

/** N'accepte qu'une URL https ou un chemin interne (jamais `javascript:`, `data:`…). */
export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const v = url.trim();
  if (v.length > 2048 || /[\s"'<>\\]/.test(v)) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  return /^https:\/\/[^/]+/i.test(v) ? v : null;
}

async function loadSchool(where: { slug: string } | { id: string }, publicOnly: boolean) {
  const rows = await db
    .select()
    .from(schools)
    .where("slug" in where ? eq(schools.slug, where.slug) : eq(schools.id, where.id))
    .limit(1);
  const school = rows[0];
  if (!school || (publicOnly && !school.isPublic)) return null;
  return school;
}

/**
 * École active de la requête : cookie `oa_brand` (slug, école publique) → sinon `users.schoolId` de l'utilisateur
 * connecté → sinon `null`. Ne lève jamais d'exception (le branding ne doit pas casser le site).
 */
export const getActiveBrand = cache(async (): Promise<ActiveBrand | null> => {
  try {
    const jar = await cookies();
    const raw = jar.get(BRAND_COOKIE)?.value;
    if (raw === BRAND_NONE) return null;
    let school = null;
    let source: ActiveBrand["source"] = "cookie";
    if (raw && SLUG_RE.test(raw)) school = await loadSchool({ slug: raw }, true);
    if (!school) {
      const user = await getCurrentUser();
      if (user?.schoolId) {
        school = await loadSchool({ id: user.schoolId }, false);
        source = "user";
      }
    }
    if (!school) return null;
    const resolved = resolveTheme(school.theme);
    return {
      school: { id: school.id, slug: school.slug, name: school.name, shortName: school.shortName, logoUrl: safeImageUrl(school.logoUrl) },
      css: themeToCss(school.theme),
      fontsHref: googleFontsHref(resolved.googleFonts),
      source,
    };
  } catch {
    return null;
  }
});
