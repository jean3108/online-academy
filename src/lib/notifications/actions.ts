"use server";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function markNotificationReadAction(id: string): Promise<void> {
  const user = await requireUser();
  const parsed = z.string().min(1).max(64).safeParse(id);
  if (!parsed.success) return;
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, parsed.data), eq(notifications.userId, user.id), isNull(notifications.readAt)));
  revalidatePath("/", "layout");
}

export async function markAllReadAction(): Promise<void> {
  const user = await requireUser();
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
  revalidatePath("/", "layout");
}
