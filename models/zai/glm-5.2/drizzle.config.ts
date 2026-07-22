import { defineConfig } from "drizzle-kit";

/**
 * drizzle-kit configuration.
 *
 * Consumed by:
 *   - `bun run db:generate` (drizzle-kit generate) → emits SQL into ./db/migrations
 *   - `drizzle-kit migrate` / `drizzle-kit studio`
 *
 * The runtime connection (src/server/db/client.ts) reads DATABASE_URL directly and
 * builds a bun:sqlite Drizzle instance; this file is what drizzle-kit itself uses to
 * generate and apply migrations. Keep the default in sync with src/server/db/client.ts.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./local.db",
  },
  verbose: true,
  strict: true,
});
