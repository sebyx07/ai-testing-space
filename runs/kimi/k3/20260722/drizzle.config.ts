import { defineConfig } from "drizzle-kit";

// Bun auto-loads .env into process.env; fall back to the .env.example default.
const databaseUrl = process.env.DATABASE_URL ?? "file:./db/todone.db";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./db/migrations",
  dbCredentials: {
    // DATABASE_URL uses the SQLite file: URL form; drizzle-kit wants a plain path.
    url: databaseUrl.replace(/^file:/, ""),
  },
});
