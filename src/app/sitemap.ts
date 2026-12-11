import type { MetadataRoute } from "next";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getAppUrl } from "@/lib/auth/app-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getAppUrl();
  const [courses, programs, schools, previews] = await Promise.all([
    db.select({ slug: s.courses.slug, updatedAt: s.courses.updatedAt }).from(s.courses).where(eq(s.courses.status, "published")),
    db
      .select({ slug: s.programs.slug, updatedAt: s.programs.updatedAt, schoolPublic: s.schools.isPublic, schoolId: s.programs.schoolId })
      .from(s.programs)
      .leftJoin(s.schools, eq(s.schools.id, s.programs.schoolId))
      .where(eq(s.programs.status, "published")),
    db.select({ slug: s.schools.slug, updatedAt: s.schools.updatedAt }).from(s.schools).where(eq(s.schools.isPublic, true)),
    db
      .select({ courseSlug: s.courses.slug, slug: s.lessons.slug, updatedAt: s.lessons.updatedAt })
      .from(s.lessons)
      .innerJoin(s.courses, eq(s.courses.id, s.lessons.courseId))
      .where(and(eq(s.courses.status, "published"), eq(s.lessons.status, "published"), eq(s.lessons.isPreview, true))),
  ]);

  const staticPaths = ["", "/cours", "/parcours", "/ecoles", "/faq", "/a-propos", "/mentions-legales", "/confidentialite", "/cgu"];
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...courses.map((c) => ({ url: `${base}/cours/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...previews.map((l) => ({ url: `${base}/cours/${l.courseSlug}/apercu/${l.slug}`, lastModified: l.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...programs.filter((p) => !p.schoolId || p.schoolPublic).map((p) => ({ url: `${base}/parcours/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...schools.map((x) => ({ url: `${base}/ecoles/${x.slug}`, lastModified: x.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
