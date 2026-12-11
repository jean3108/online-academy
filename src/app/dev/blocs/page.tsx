import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lessons } from "@/db/schema";
import { BlockRenderer } from "@/components/blocks";
import { getCurrentUser } from "@/lib/auth";
import { loadLessonRenderData } from "@/lib/learning/render-data";
import { DEMO_LESSON_ID } from "./demo-data";

export const metadata = { title: "Démo des blocs de leçon" };
export const dynamic = "force-dynamic";

export default async function DevBlocsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, DEMO_LESSON_ID)).limit(1);
  if (!lesson) {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <h1 className="font-display text-2xl font-bold">Démo des blocs</h1>
        <p className="mt-3 text-muted">
          La leçon de démonstration n&apos;existe pas encore en base. Lancez <code className="font-mono">npm run dev:seed-blocs</code> puis rechargez cette page.
        </p>
      </main>
    );
  }
  const user = await getCurrentUser();
  const context = await loadLessonRenderData(lesson, user, "learn");
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Démo des blocs de leçon</h1>
      <p className="mb-8 mt-2 text-muted">Un exemplaire de chaque bloc et de chaque type de question (page de développement).</p>
      <BlockRenderer blocks={lesson.blocks} context={context} />
    </main>
  );
}
