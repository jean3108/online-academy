import { desc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

/** Export Markdown de toutes les notes de l'utilisateur connecté (téléchargement). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Connexion requise.", { status: 401 });
  const rows = await db
    .select({ body: s.notes.body, updatedAt: s.notes.updatedAt, lesson: s.lessons.title, course: s.courses.title, courseId: s.courses.id })
    .from(s.notes)
    .innerJoin(s.lessons, eq(s.lessons.id, s.notes.lessonId))
    .innerJoin(s.courses, eq(s.courses.id, s.notes.courseId))
    .where(and(eq(s.notes.userId, user.id)))
    .orderBy(s.courses.title, desc(s.notes.updatedAt));
  const lines: string[] = [`# Mes notes · Online Academy`, ""];
  let current = "";
  for (const r of rows) {
    if (r.courseId !== current) {
      current = r.courseId;
      lines.push(`## ${r.course}`, "");
    }
    lines.push(`### ${r.lesson}`, "", r.body.trim(), "");
  }
  if (rows.length === 0) lines.push("_Aucune note pour l'instant._", "");
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": 'attachment; filename="mes-notes.md"',
      "cache-control": "private, no-store",
    },
  });
}
