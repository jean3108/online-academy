import { NextResponse } from "next/server";
import { canManageCourse, getCurrentUser } from "@/lib/auth";
import { csvCell, getCourseStudents } from "@/lib/teaching/queries";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !(await canManageCourse(user, id))) return new NextResponse("Introuvable", { status: 404 });
  const [course] = await db.select({ slug: courses.slug }).from(courses).where(eq(courses.id, id)).limit(1);
  if (!course) return new NextResponse("Introuvable", { status: 404 });
  const rows = await getCourseStudents(id);
  const header = ["Nom", "E-mail", "Progression (%)", "Statut", "Leçons terminées", "Moyenne quiz (%)", "Tentatives de quiz", "Dernier accès", "Inscrit le"];
  const lines = [
    header.map(csvCell).join(";"),
    ...rows.map((r) => [r.name, r.email, r.progressPct, r.status === "completed" ? "Terminé" : "En cours", r.lessonsDone, r.quizAvg ?? "", r.quizAttempts, r.lastAccessAt ?? "", r.enrolledAt].map(csvCell).join(";")),
  ];
  // BOM pour qu'Excel lise correctement l'UTF-8.
  return new NextResponse("﻿" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="etudiants-${course.slug}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
