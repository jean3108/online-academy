import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Connexion à la base : fichier SQLite local en développement (`file:./data/local.db`),
 * Turso (libSQL) en production via DATABASE_URL + DATABASE_AUTH_TOKEN.
 */
const url = process.env.DATABASE_URL ?? "file:./data/local.db";
const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;

const globalForDb = globalThis as unknown as { __libsql?: Client; __db?: LibSQLDatabase<typeof schema> };

export const client: Client = globalForDb.__libsql ?? createClient({ url, authToken });
export const db: LibSQLDatabase<typeof schema> = globalForDb.__db ?? drizzle(client, { schema });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__libsql = client;
  globalForDb.__db = db;
}

export { schema };
export type DB = typeof db;
