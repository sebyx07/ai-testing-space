import { Database } from "bun:sqlite";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { resolveDbPath } from "./client";
import * as schema from "./schema";

/**
 * Standalone migration runner — invoked by `bun run db:migrate` (which calls
 * `bun run src/server/db/migrate.ts`). Runnable directly with `bun run`.
 *
 * We deliberately construct a fresh `Database` + `drizzle` instance here rather
 * than importing the singleton `db` from `./client`. This keeps migrations
 * independent of application bootstrap: the singleton triggers `PRAGMA` setup
 * and schema binding that can mask migration-time issues. Migrations should run
 * against a clean, unadorned connection.
 *
 * The migrations folder is resolved relative to the project root (cwd when
 * invoked via `bun run`), matching `drizzle.config.ts` → `out: "./db/migrations"`.
 */

const dbPath = resolveDbPath(process.env.DATABASE_URL);
const migrationsFolder = resolve(process.cwd(), "db/migrations");

console.log(`[migrate] database: ${dbPath}`);
console.log(`[migrate] migrations: ${migrationsFolder}`);

const sqlite = new Database(dbPath, { create: true });
sqlite.exec("PRAGMA foreign_keys = ON;");

const db = drizzle(sqlite, { schema });

try {
  migrate(db, { migrationsFolder });
  console.log("[migrate] ✓ migrations applied successfully");
} catch (error) {
  console.error("[migrate] ✗ migration failed:", error);
  sqlite.close();
  process.exit(1);
}

sqlite.close();
