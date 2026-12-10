import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:./data/local.db";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: url.startsWith("file:") ? "sqlite" : "turso",
  dbCredentials: url.startsWith("file:") ? { url } : { url, authToken: process.env.DATABASE_AUTH_TOKEN },
});
