/**
 * Exporte un cours de la base vers des fichiers : `npm run content:export -- <slug> [--out <dossier>] [--force]`.
 * Par défaut écrit dans content/courses/<slug>/ ; refuse d'écraser un dossier existant sans --force.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // fichier absent
  }
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const slug = process.argv.slice(2).find((a, i, all) => !a.startsWith("--") && (i === 0 || !["--out", "--root"].includes(all[i - 1])));
  if (!slug) {
    console.error("Usage : npm run content:export -- <slug-du-cours> [--out <dossier>] [--force]");
    process.exit(2);
  }
  const { asc, eq } = await import("drizzle-orm");
  const { db, client } = await import("../src/db");
  const s = await import("../src/db/schema");
  const { serializeCourse, toContentBlocks } = await import("../src/lib/content/serialize");
  const { defaultContentRoot } = await import("../src/lib/content/load");

  const [course] = await db.select().from(s.courses).where(eq(s.courses.slug, slug)).limit(1);
  if (!course) {
    console.error(`Cours « ${slug} » introuvable en base.`);
    process.exit(1);
  }
  const out = path.resolve(arg("out") ?? path.join(arg("root") ?? defaultContentRoot(), "courses", slug));
  if (existsSync(out) && readdirSync(out).length > 0 && !process.argv.includes("--force")) {
    console.error(`${out} existe déjà : utilisez --force pour l'écraser (les leçons actuelles du dossier seront remplacées).`);
    process.exit(1);
  }

  const modules = await db.select().from(s.modules).where(eq(s.modules.courseId, course.id)).orderBy(asc(s.modules.position));
  const lessons = await db.select().from(s.lessons).where(eq(s.lessons.courseId, course.id)).orderBy(asc(s.lessons.position));
  const quizRows = await db.select().from(s.quizzes).where(eq(s.quizzes.courseId, course.id));
  const faqRows = await db.select().from(s.faqs).where(eq(s.faqs.courseId, course.id)).orderBy(asc(s.faqs.position));
  const quizzes = new Map(
    quizRows.map((q) => [q.id, { title: q.title, description: q.description ?? undefined, kind: q.kind, settings: q.settings, questions: q.questions }]),
  );
  const slugById = new Map(lessons.map((l) => [l.id, l.slug]));

  const serialized = serializeCourse({
    data: {
      title: course.title,
      subtitle: course.subtitle ?? undefined,
      description: course.description ?? undefined,
      level: course.level,
      durationHours: course.durationHours ?? undefined,
      category: course.category ?? undefined,
      emoji: course.emoji ?? undefined,
      coverUrl: course.coverUrl ?? undefined,
      tags: course.tags,
      objectives: course.objectives,
      prerequisites: course.prerequisites,
      status: course.status === "published" ? "published" : "draft",
      faq: faqRows.map((f) => ({ q: f.question, a: f.answer, lesson: f.lessonId ? slugById.get(f.lessonId) : undefined })),
    },
    modules: modules.map((m) => ({
      title: m.title,
      description: m.description ?? undefined,
      lessons: lessons
        .filter((l) => l.moduleId === m.id)
        .sort((a, b) => a.position - b.position)
        .map((l) => ({
          slug: l.slug,
          meta: { title: l.title, summary: l.summary ?? undefined, duration: l.durationMinutes ?? undefined, kind: l.kind, preview: l.isPreview, status: l.status },
          blocks: toContentBlocks(l.blocks, quizzes),
        })),
    })),
  });

  mkdirSync(path.join(out, "lessons"), { recursive: true });
  for (const f of readdirSync(path.join(out, "lessons"))) if (f.endsWith(".md")) rmSync(path.join(out, "lessons", f));
  writeFileSync(path.join(out, "course.yaml"), serialized.courseYaml);
  for (const l of serialized.lessons) writeFileSync(path.join(out, "lessons", `${l.fileName}.md`), l.content);
  console.log(`✔ ${serialized.lessons.length} leçon(s) exportée(s) dans ${path.relative(process.cwd(), out) || out}`);
  client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
