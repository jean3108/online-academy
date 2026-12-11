import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import * as s from "@/db/schema";
import { logAudit } from "@/lib/admin/audit";
import { toCsv } from "@/lib/admin/csv";
import { userWhere, usersOrder } from "@/lib/admin/users-query";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Export CSV des utilisateurs (mêmes filtres que la liste). Réservé aux administrateurs. */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return new NextResponse("Accès refusé", { status: 403, headers: { "Cache-Control": "no-store" } });
  const p = request.nextUrl.searchParams;
  const filters = { q: (p.get("q") ?? "").trim().slice(0, 100), role: p.get("role") ?? "", status: p.get("statut") ?? "" };
  const rows = await db.select().from(s.users).where(userWhere(filters)).orderBy(...usersOrder).limit(50000);
  const csv = toCsv(
    ["id", "nom", "email", "rôle", "statut", "inscrit_le", "dernière_visite", "xp"],
    rows.map((u) => [u.id, u.name, u.email, u.role, u.disabledAt ? "désactivé" : "actif", u.createdAt, u.lastSeenAt, u.xp]),
  );
  await logAudit(user.id, "user.exported", "user", null, { count: rows.length, filters });
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="utilisateurs-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
