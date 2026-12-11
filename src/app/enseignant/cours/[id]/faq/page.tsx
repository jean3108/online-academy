import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getManagedCourse } from "@/lib/teaching/access";
import { FaqManager } from "./faq-manager";

export const metadata: Metadata = { title: "FAQ du cours · Espace enseignant" };
export const dynamic = "force-dynamic";

export default async function FaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getManagedCourse(id);
  const [faqs, lessons] = await Promise.all([
    db.select().from(s.faqs).where(eq(s.faqs.courseId, id)).orderBy(asc(s.faqs.position), asc(s.faqs.createdAt)),
    db.select({ id: s.lessons.id, title: s.lessons.title }).from(s.lessons).where(eq(s.lessons.courseId, id)).orderBy(asc(s.lessons.position)),
  ]);
  return <FaqManager courseId={id} initial={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, lessonId: f.lessonId }))} lessons={lessons} />;
}
