/**
 * Données de base (idempotent) : `npm run db:seed`.
 *  - Compte administrateur ADMIN_EMAIL / ADMIN_PASSWORD s'ils sont définis.
 *  - Hors production, ou si SEED_DEMO=1 : comptes de démonstration (mot de passe demo1234).
 */
import { eq } from "drizzle-orm";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // fichier absent : on continue avec l'environnement existant
  }
}

async function main() {
  const { db, client } = await import("../src/db");
  const { users } = await import("../src/db/schema");
  const { hashPassword } = await import("../src/lib/auth/password");
  const { newId } = await import("../src/lib/ids");
  type Role = "student" | "teacher" | "admin";

  async function upsert(email: string, name: string, role: Role, password: string, headline?: string) {
    const normalized = email.trim().toLowerCase();
    const passwordHash = await hashPassword(password);
    const [existing] = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
    if (existing) {
      await db
        .update(users)
        .set({ passwordHash, role, disabledAt: null, emailVerifiedAt: existing.emailVerifiedAt ?? new Date(), updatedAt: new Date() })
        .where(eq(users.id, existing.id));
      console.log(`  ~ ${normalized} (${role}) mis à jour`);
    } else {
      await db.insert(users).values({ id: newId(), email: normalized, name, role, passwordHash, headline: headline ?? null, emailVerifiedAt: new Date() });
      console.log(`  + ${normalized} (${role}) créé`);
    }
  }

  const production = process.env.NODE_ENV === "production";
  console.log("Seed des comptes…");

  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) throw new Error("ADMIN_PASSWORD doit contenir au moins 8 caractères.");
    await upsert(adminEmail, "Administrateur", "admin", adminPassword);
  } else if (production) {
    console.log("  ADMIN_EMAIL / ADMIN_PASSWORD non définis : aucun administrateur créé.");
  }

  if (!production || process.env.SEED_DEMO === "1") {
    await upsert("admin@example.com", "Alex Admin", "admin", "demo1234");
    await upsert("prof@example.com", "Camille Professeure", "teacher", "demo1234", "Enseignante en développement web");
    await upsert("etudiant@example.com", "Sam Étudiant", "student", "demo1234");
  }

  client.close();
  console.log("Terminé.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
