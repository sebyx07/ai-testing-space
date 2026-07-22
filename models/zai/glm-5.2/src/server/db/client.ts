import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./schema";

/**
 * Singleton Drizzle database connection built on Bun's built-in `bun:sqlite`.
 *
 * **No native deps.** We read `DATABASE_URL` directly from `process.env` rather
 * than importing the `env` singleton from `../config/env`. That singleton parses
 * the full Zod schema (including `JWT_SECRET`) on import; we must not force that
 * validation on every DB-only operation — migrations, seeds, and tests all touch
 * the DB without needing (or having) a JWT secret configured.
 *
 * The connection string is expected in Prisma-style format:
 *   `file:./local.db`  → relative SQLite file (local dev)
 *   `file:/abs/path.db`→ absolute SQLite file
 * If the `file:` prefix is absent we fall back to treating the raw string as a
 * filesystem path.
 */

export type AppDatabase = BunSQLiteDatabase<typeof schema>;

/**
 * Resolves the filesystem path from a `DATABASE_URL` connection string.
 *
 * Accepts both `file:./local.db` and bare `./local.db` forms. Falls back to a
 * local dev default when `DATABASE_URL` is unset entirely so that `bun run`
 * scripts (migrate, seed) work out of the box during development.
 */
export function resolveDbPath(url: string | undefined): string {
  const raw = url ?? "file:./local.db";
  const trimmed = raw.trim();

  if (trimmed.startsWith("file:")) {
    return trimmed.slice("file:".length);
  }

  return trimmed;
}

/**
 * Creates a fresh {@link AppDatabase} bound to the given connection string.
 * Exposed so tests and scripts can spin up isolated databases (e.g. an in-memory
 * `:memory:` DB per test) without disturbing the module-level singleton.
 *
 * `create: true` ensures the SQLite file and parent structure are created on
 * first access — `bun:sqlite` does this by default, but we make it explicit.
 */
export function createDb(
  url: string | undefined = process.env.DATABASE_URL,
): AppDatabase {
  const path = resolveDbPath(url);
  const sqlite = new Database(path, { create: true });
  // WAL mode for better concurrent-read performance in local dev.
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  return drizzle(sqlite, { schema });
}

/**
 * Module-level singleton — the single live connection used by the application.
 * Every importer shares this instance; do not create ad-hoc `Database` objects
 * elsewhere.
 */
export const db: AppDatabase = createDb();
