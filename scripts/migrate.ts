/**
 * Applique les migrations SQL du dossier ./drizzle à la base cible (locale ou Turso).
 * Utilisé en production pendant le build Vercel (`npm run vercel-build`).
 */
import { migrate } from "drizzle-orm/libsql/migrator";
import { client, db } from "../src/db";

async function main() {
  const started = Date.now();
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log(`✓ Migrations appliquées en ${Date.now() - started} ms`);
  client.close();
}

main().catch((err) => {
  console.error("✗ Échec des migrations :", err);
  process.exit(1);
});
