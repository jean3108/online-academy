"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courses, programs, siteSettings, users } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { logAudit } from "./audit";
import { fail, ok, type ActionResult } from "./result";
import { featuredSchema } from "./settings";

const statusSchema = z.enum(["draft", "published", "archived"]);
const STATUS_LABEL = { draft: "brouillon", published: "publié", archived: "archivé" } as const;

function refresh(kind: "course" | "program") {
  revalidatePath(kind === "course" ? "/admin/cours" : "/admin/parcours");
  revalidatePath(kind === "course" ? "/cours" : "/parcours");
  revalidatePath("/");
}

export async function setCourseStatus(courseId: string, status: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return fail("Statut inconnu.");
  const [course] = await db.select().from(courses).where(eq(courses.id, String(courseId))).limit(1);
  if (!course) return fail("Cours introuvable.");
  await db
    .update(courses)
    .set({ status: parsed.data, updatedAt: new Date(), publishedAt: parsed.data === "published" ? (course.publishedAt ?? new Date()) : course.publishedAt })
    .where(eq(courses.id, course.id));
  await logAudit(admin.id, "course.status_changed", "course", course.id, { slug: course.slug, from: course.status, to: parsed.data });
  refresh("course");
  return ok(`« ${course.title} » est maintenant ${STATUS_LABEL[parsed.data]}.`);
}

export async function setProgramStatus(programId: string, status: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return fail("Statut inconnu.");
  const [program] = await db.select().from(programs).where(eq(programs.id, String(programId))).limit(1);
  if (!program) return fail("Parcours introuvable.");
  await db.update(programs).set({ status: parsed.data, updatedAt: new Date() }).where(eq(programs.id, program.id));
  await logAudit(admin.id, "program.status_changed", "program", program.id, { slug: program.slug, from: program.status, to: parsed.data });
  refresh("program");
  return ok(`« ${program.title} » est maintenant ${STATUS_LABEL[parsed.data]}.`);
}

/** Réattribue l'auteur d'un cours à un enseignant ou administrateur actif. */
export async function reassignCourseAuthor(courseId: string, authorId: string): Promise<ActionResult> {
  const admin = await requireRole("admin");
  const [course] = await db.select().from(courses).where(eq(courses.id, String(courseId))).limit(1);
  if (!course) return fail("Cours introuvable.");
  const [author] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, String(authorId)), inArray(users.role, ["teacher", "admin"])))
    .limit(1);
  if (!author || author.disabledAt) return fail("Choisissez un enseignant ou un administrateur actif.");
  if (course.authorId === author.id) return ok("Auteur inchangé.");
  await db.update(courses).set({ authorId: author.id, updatedAt: new Date() }).where(eq(courses.id, course.id));
  await logAudit(admin.id, "course.author_changed", "course", course.id, { slug: course.slug, from: course.authorId, to: author.id });
  revalidatePath("/admin/cours");
  revalidatePath(`/cours/${course.slug}`);
  return ok(`Le cours est désormais attribué à ${author.name}.`);
}

/** Ajoute ou retire un cours / parcours de la liste « à la une » (`siteSettings.featured`, par slug). */
export async function toggleFeatured(kind: "course" | "program", slug: string, featured: boolean): Promise<ActionResult> {
  const admin = await requireRole("admin");
  if (kind !== "course" && kind !== "program") return fail("Type inconnu.");
  const table = kind === "course" ? courses : programs;
  const [row] = await db.select({ slug: table.slug, title: table.title }).from(table).where(eq(table.slug, String(slug))).limit(1);
  if (!row) return fail("Élément introuvable.");
  const [current] = await db.select().from(siteSettings).where(eq(siteSettings.key, "featured")).limit(1);
  const parsed = featuredSchema.safeParse(current?.value && typeof current.value === "object" ? current.value : {});
  const value = parsed.success ? parsed.data : featuredSchema.parse({});
  const field = kind === "course" ? "courses" : "programs";
  const list = value[field].filter((s) => s !== row.slug);
  if (featured) {
    if (list.length >= 6) return fail("Six éléments « à la une » au maximum : retirez-en un d'abord.");
    list.push(row.slug);
  }
  value[field] = list;
  await db
    .insert(siteSettings)
    .values({ key: "featured", value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
  await logAudit(admin.id, featured ? "featured.added" : "featured.removed", kind, row.slug);
  revalidatePath("/admin/cours");
  revalidatePath("/admin/parcours");
  revalidatePath("/");
  return ok(featured ? `« ${row.title} » est mis à la une.` : `« ${row.title} » n'est plus à la une.`);
}
