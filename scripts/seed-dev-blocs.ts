/**
 * Insère en base la leçon de démonstration de /dev/blocs (cours « dev-blocs », statut brouillon : invisible du catalogue),
 * avec trois vrais quiz (entraînement, noté, final). Idempotent : `npm run dev:seed-blocs`.
 */
import { eq } from "drizzle-orm";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // fichier absent : on continue
  }
}

async function main() {
  const { db, client } = await import("../src/db");
  const s = await import("../src/db/schema");
  const demo = await import("../src/app/dev/blocs/demo-data");

  const [teacher] = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.email, "prof@example.com")).limit(1);
  const now = new Date();

  const course = {
    id: demo.DEMO_COURSE_ID,
    slug: demo.DEMO_COURSE_SLUG,
    title: "Démo du moteur de leçons",
    subtitle: "Cours technique de démonstration (non publié)",
    status: "draft" as const,
    source: "app" as const,
    authorId: teacher?.id ?? null,
    tags: [] as string[],
    objectives: [] as string[],
    prerequisites: [] as string[],
  };
  const [existing] = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.id, course.id)).limit(1);
  if (existing) await db.update(s.courses).set({ ...course, updatedAt: now }).where(eq(s.courses.id, course.id));
  else await db.insert(s.courses).values(course);

  const [mod] = await db.select({ id: s.modules.id }).from(s.modules).where(eq(s.modules.id, demo.DEMO_MODULE_ID)).limit(1);
  if (!mod) await db.insert(s.modules).values({ id: demo.DEMO_MODULE_ID, courseId: course.id, title: "Démo", position: 0 });

  const lesson = {
    id: demo.DEMO_LESSON_ID,
    courseId: course.id,
    moduleId: demo.DEMO_MODULE_ID,
    slug: demo.DEMO_LESSON_SLUG,
    title: "Tous les blocs",
    summary: "Un exemplaire de chaque bloc de leçon.",
    blocks: demo.DEMO_BLOCKS,
    isPreview: true,
    status: "published" as const,
  };
  const [lessonRow] = await db.select({ id: s.lessons.id }).from(s.lessons).where(eq(s.lessons.id, lesson.id)).limit(1);
  if (lessonRow) await db.update(s.lessons).set({ ...lesson, updatedAt: now }).where(eq(s.lessons.id, lesson.id));
  else await db.insert(s.lessons).values(lesson);

  for (const q of demo.DEMO_QUIZZES) {
    const row = { id: q.id, courseId: course.id, lessonId: lesson.id, title: q.title, description: q.description, kind: q.kind, questions: demo.QUIZ_QUESTIONS, settings: q.settings, status: "published" as const };
    const [found] = await db.select({ id: s.quizzes.id }).from(s.quizzes).where(eq(s.quizzes.id, q.id)).limit(1);
    if (found) await db.update(s.quizzes).set({ ...row, updatedAt: now }).where(eq(s.quizzes.id, q.id));
    else await db.insert(s.quizzes).values(row);
  }
  console.log(`Leçon de démo prête : /dev/blocs (${demo.DEMO_BLOCKS.length} blocs, ${demo.DEMO_QUIZZES.length} quiz).`);
  client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
