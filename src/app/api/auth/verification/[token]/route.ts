import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { absoluteUrl } from "@/lib/auth/app-url";
import { consumeAuthToken } from "@/lib/auth/users";

export const dynamic = "force-dynamic";

/** Lien de confirmation d'adresse e-mail (jeton à usage unique, 48 h). */
export async function GET(_request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const consumed = await consumeAuthToken(token, "email_verify");
  if (!consumed) return NextResponse.redirect(absoluteUrl("/connexion?erreur=lien_invalide"), 303);
  await db.update(users).set({ emailVerifiedAt: new Date(), updatedAt: new Date() }).where(eq(users.id, consumed.userId));
  return NextResponse.redirect(absoluteUrl("/parametres?message=email_verifie"), 303);
}
