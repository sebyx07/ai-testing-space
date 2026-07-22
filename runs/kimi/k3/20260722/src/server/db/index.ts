import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { config } from "../config";
import * as schema from "./schema";

// DATABASE_URL uses the SQLite file: URL form; bun:sqlite wants a plain path.
const dbPath = config.DATABASE_URL.replace(/^file:/, "");

export const sqlite = new Database(dbPath, { create: true });

// Pragmas for correctness under concurrent access.
sqlite.run("PRAGMA journal_mode = WAL;");
sqlite.run("PRAGMA foreign_keys = ON;");
sqlite.run("PRAGMA busy_timeout = 5000;");

export const db = drizzle(sqlite, { schema });

export type Db = typeof db;
