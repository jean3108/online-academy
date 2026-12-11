"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { canManageCourse, isAdmin } from "@/lib/auth";
import { newId, slugify } from "@/lib/ids";
import { ActionError, batch, audit, run, teacherOrThrow, type ActionResult } from "./access";
import { programItemsSchema, programSchema } from "./schemas";

/** Un parcours est modifiable par son créateur ou un admin. */
async function programOrThrow(programId: string) {
  const user = await teacherOrThrow();
  const [program] = await db.select().from(s.programs).where(eq(s.programs.id, programId)).limit(1);
  if (!program || (!isAdmin(user) && program.createdBy !== user.id)) throw new ActionError("Parcours introuvable ou accès refusé.");
  return { user, program };
}

async function uniqueProgramSlug(base: string): Promise<string> {
  const root = slugify(base) || "parcours";
  for (let i = 0; i < 50; i++) {
    const c = i === 0 ? root : `${root.slice(0, 74)}-${i + 1}`;
    const [hit] = await db.select({ id: s.programs.id }).from(s.programs).where(eq(s.programs.slug, c)).limit(1);
    if (!hit) return c;
  }
  return `${root.slice(0, 66)}-${newId().slice(0, 8)}`;
}

export async function createProgramAction(input: { title: string }): Promise<ActionResult<{ id: string }>> {
  const result = await run(async () => {
    const user = await teacherOrThrow();
    const title = z.string().trim().min(3, "Le titre doit contenir au moins 3 caractères.").max(150).parse(input.title);
    const id = newId();
    await db.insert(s.programs).values({ id, slug: await uniqueProgramSlug(title), title, status: "draft", createdBy: user.id, source: "app" });
    await audit(user.id, "program.create", "program", id);
    revalidatePath("/enseignant/parcours");
    return { id };
  });
  if (result.ok) redirect(`/enseignant/parcours/${result.id}`);
  return result;
}

export async function updateProgramAction(programId: string, input: z.input<typeof programSchema>): Promise<ActionResult<{ slug: string }>> {
  return run(async () => {
    const { program } = await programOrThrow(programId);
    const data = programSchema.parse(input);
    const [clash] = await db.select({ id: s.programs.id }).from(s.programs).where(and(eq(s.programs.slug, data.slug), ne(s.programs.id, programId))).limit(1);
    if (clash) throw new ActionError("Cet identifiant d'URL est déjà utilisé par un autre parcours.");
    if (data.schoolId) {
      const [school] = await db.select({ id: s.schools.id }).from(s.schools).where(eq(s.schools.id, data.schoolId)).limit(1);
      if (!school) throw new ActionError("École introuvable.");
    }
    await db
      .update(s.programs)
      .set({
        title: data.title,
        slug: data.slug,
        subtitle: data.subtitle,
        description: data.description,
        level: data.level,
        officialTitle: data.officialTitle,
        durationHours: data.durationHours,
        emoji: data.emoji,
        schoolId: data.schoolId,
        outcomes: data.outcomes,
        tags: data.tags,
        updatedAt: new Date(),
      })
      .where(eq(s.programs.id, programId));
    revalidatePath("/enseignant/parcours");
    revalidatePath(`/parcours/${program.slug}`);
    revalidatePath(`/parcours/${data.slug}`);
    return { slug: data.slug };
  });
}

/**
 * Remplace la composition du parcours : liste ordonnée de cours (avec groupe, intitulé de maquette, caractère obligatoire).
 * Un enseignant ne peut ajouter que des cours qu'il gère ou des cours publiés.
 */
export async function saveProgramCoursesAction(programId: string, items: z.input<typeof programItemsSchema>): Promise<ActionResult> {
  return run(async () => {
    const { user, program } = await programOrThrow(programId);
    const data = programItemsSchema.parse(items);
    const ids = data.map((i) => i.courseId);
    if (new Set(ids).size !== ids.length) throw new ActionError("Un cours ne peut apparaître qu'une fois dans un parcours.");
    if (ids.length) {
      const found = await db.select({ id: s.courses.id, status: s.courses.status }).from(s.courses).where(inArray(s.courses.id, ids));
      if (found.length !== ids.length) throw new ActionError("Un des cours sélectionnés n'existe plus.");
      const existing = new Set((await db.select({ id: s.programCourses.courseId }).from(s.programCourses).where(eq(s.programCourses.programId, programId))).map((r) => r.id));
      for (const c of found) {
        if (existing.has(c.id) || c.status === "published") continue;
        if (!(await canManageCourse(user, c.id))) throw new ActionError("Vous ne pouvez ajouter que vos cours ou des cours publiés.");
      }
    }
    const stmts = [
      db.delete(s.programCourses).where(eq(s.programCourses.programId, programId)),
      ...data.map((it, i) =>
        db.insert(s.programCourses).values({
          programId,
          courseId: it.courseId,
          position: i,
          groupLabel: it.groupLabel,
          labelOverride: it.labelOverride,
          isRequired: it.isRequired,
          note: it.note,
        }),
      ),
      db.update(s.programs).set({ updatedAt: new Date() }).where(eq(s.programs.id, programId)),
    ];
    await batch(stmts);
    revalidatePath("/enseignant/parcours");
    revalidatePath(`/parcours/${program.slug}`);
    return {};
  });
}

export async function setProgramStatusAction(programId: string, status: s.PublishStatus): Promise<ActionResult> {
  return run(async () => {
    const { program } = await programOrThrow(programId);
    if (!["draft", "published", "archived"].includes(status)) throw new ActionError("Statut invalide.");
    if (status === "published") {
      const [item] = await db.select({ c: s.programCourses.courseId }).from(s.programCourses).where(eq(s.programCourses.programId, programId)).limit(1);
      if (!item) throw new ActionError("Ajoutez au moins un cours avant de publier le parcours.");
      if (!(program.description ?? "").trim()) throw new ActionError("Renseignez une description avant de publier le parcours.");
    }
    await db.update(s.programs).set({ status, updatedAt: new Date() }).where(eq(s.programs.id, programId));
    revalidatePath("/enseignant/parcours");
    revalidatePath("/parcours");
    revalidatePath(`/parcours/${program.slug}`);
    return {};
  });
}

export async function deleteProgramAction(programId: string): Promise<ActionResult> {
  return run(async () => {
    const { user, program } = await programOrThrow(programId);
    await db.delete(s.programs).where(eq(s.programs.id, programId));
    await audit(user.id, "program.delete", "program", programId, { title: program.title });
    revalidatePath("/enseignant/parcours");
    revalidatePath("/parcours");
    return {};
  });
}
