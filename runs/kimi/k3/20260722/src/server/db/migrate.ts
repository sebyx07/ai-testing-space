import path from "node:path";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { db, sqlite } from "./index";

// Resolve <run-dir>/db/migrations regardless of cwd (this file lives at src/server/db/migrate.ts).
const migrationsFolder = path.resolve(import.meta.dir, "../../../db/migrations");

migrate(db, { migrationsFolder });

console.log(`Migrations applied from ${migrationsFolder}`);

sqlite.close();
