import { and, desc, eq, gte, isNotNull, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";

export interface UserFilters {
  q: string;
  role: string;
  status: string;
}

export function userWhere(f: UserFilters): SQL | undefined {
  const parts: (SQL | undefined)[] = [];
  if (f.q) {
    const pattern = `%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    parts.push(or(sql`${s.users.name} like ${pattern} escape '\\'`, sql`${s.users.email} like ${pattern} escape '\\'`));
  }
  if (f.role === "student" || f.role === "teacher" || f.role === "admin") parts.push(eq(s.users.role, f.role));
  if (f.status === "active") parts.push(isNull(s.users.disabledAt));
  if (f.status === "disabled") parts.push(isNotNull(s.users.disabledAt));
  if (f.status === "recent") parts.push(gte(s.users.lastSeenAt, new Date(Date.now() - 7 * 86400_000)));
  return parts.length ? and(...parts) : undefined;
}

export const usersOrder = [desc(s.users.createdAt)];
