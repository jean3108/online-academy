import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { schools } from "@/db/schema";
import { BRAND_COOKIE, BRAND_NONE } from "@/lib/theme/brand";
import { safeInternalPath } from "@/lib/utils";

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_AGE = 60 * 60 * 24 * 90;

/**
 * GET /api/brand?ecole=<slug|none>&next=/chemin
 * Active (ou désactive avec `none`) le branding d'une école via le cookie `oa_brand`, puis redirige vers `next`
 * (chemin interne uniquement, sinon `/`). Seules les écoles publiques existantes peuvent être activées.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const ecole = params.get("ecole");
  const next = safeInternalPath(params.get("next"), "/");
  const response = NextResponse.redirect(new URL(next, request.nextUrl.origin), 303);
  const secure = request.nextUrl.protocol === "https:";
  response.headers.set("Cache-Control", "no-store");

  if (ecole === BRAND_NONE) {
    // `none` = refus explicite du branding (y compris celui de l'école du compte).
    response.cookies.set(BRAND_COOKIE, BRAND_NONE, { path: "/", maxAge: MAX_AGE, sameSite: "lax", httpOnly: true, secure });
  } else if (ecole === "" || ecole === null) {
    response.cookies.delete(BRAND_COOKIE);
  } else if (SLUG_RE.test(ecole)) {
    const [school] = await db.select({ slug: schools.slug, isPublic: schools.isPublic }).from(schools).where(eq(schools.slug, ecole)).limit(1);
    if (school?.isPublic) {
      response.cookies.set(BRAND_COOKIE, school.slug, { path: "/", maxAge: MAX_AGE, sameSite: "lax", httpOnly: true, secure });
    }
  }
  return response;
}
