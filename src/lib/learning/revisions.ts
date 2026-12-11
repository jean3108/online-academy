/** Cartes mémoire à réviser (répétition espacée) pour l'ensemble des cours suivis. */
import { and, eq, inArray, like } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import { enrolledCourseIds } from "./access";

export interface DueCard {
  lessonId: string;
  blockId: string;
  index: number;
  front: string;
  back: string;
  courseTitle: string;
  lessonTitle: string;
  /** Jamais révisée (nouvelle carte d'une leçon déjà ouverte). */
  isNew: boolean;
}

export async function loadDueCards(userId: string, limit = 30): Promise<{ cards: DueCard[]; total: number }> {
  const courseIds = await enrolledCourseIds(userId);
  if (courseIds.length === 0) return { cards: [], total: 0 };
  const [lessons, reviews, progress, courses] = await Promise.all([
    db
      .select({ id: s.lessons.id, courseId: s.lessons.courseId, title: s.lessons.title, blocks: s.lessons.blocks })
      .from(s.lessons)
      .where(and(inArray(s.lessons.courseId, courseIds), eq(s.lessons.status, "published"), like(s.lessons.blocks, '%"flashcards"%'))),
    db.select().from(s.flashcardReviews).where(and(eq(s.flashcardReviews.userId, userId), inArray(s.flashcardReviews.courseId, courseIds))),
    db.select({ lessonId: s.lessonProgress.lessonId }).from(s.lessonProgress).where(and(eq(s.lessonProgress.userId, userId), inArray(s.lessonProgress.courseId, courseIds))),
    db.select({ id: s.courses.id, title: s.courses.title }).from(s.courses).where(inArray(s.courses.id, courseIds)),
  ]);
  const byKey = new Map(reviews.map((r) => [r.cardKey, r]));
  const opened = new Set(progress.map((p) => p.lessonId));
  const courseTitle = new Map(courses.map((c) => [c.id, c.title]));
  const now = Date.now();
  const due: (DueCard & { at: number })[] = [];
  for (const lesson of lessons) {
    for (const block of lesson.blocks) {
      if (block.type !== "flashcards") continue;
      block.cards.forEach((card, index) => {
        const review = byKey.get(`${lesson.id}:${block.id}:${index}`);
        if (review ? review.dueAt.getTime() <= now : opened.has(lesson.id)) {
          due.push({ lessonId: lesson.id, blockId: block.id, index, front: card.front, back: card.back, courseTitle: courseTitle.get(lesson.courseId) ?? "", lessonTitle: lesson.title, isNew: !review, at: review ? review.dueAt.getTime() : now });
        }
      });
    }
  }
  due.sort((a, b) => Number(a.isNew) - Number(b.isNew) || a.at - b.at);
  return { cards: due.slice(0, limit).map((c) => ({ lessonId: c.lessonId, blockId: c.blockId, index: c.index, front: c.front, back: c.back, courseTitle: c.courseTitle, lessonTitle: c.lessonTitle, isNew: c.isNew })), total: due.length };
}
