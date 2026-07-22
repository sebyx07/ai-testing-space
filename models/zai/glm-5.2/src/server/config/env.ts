import { z } from "zod";

/**
 * Fail-fast environment configuration.
 *
 * Parsed exactly once at module load via `parseEnv()` and exposed as the
 * typed `env` singleton. Importers consume `env` directly — they never invoke
 * a parser themselves. Any missing/invalid value throws synchronously during
 * import, crashing the process loudly before it can serve a single request
 * with bad config (see AGENTS.md → "Fail fast").
 */
const envSchema = z.object({
  /**
   * HTTP port the server listens on. Defaults to 3000 for local dev.
   * Coerced from string (env vars are always strings) to a finite int in
   * the valid non-privileged range.
   */
  PORT: z.coerce.number().int().finite().min(1).max(65535).default(3000),

  /**
   * Database connection string. Local dev uses Bun's built-in `bun:sqlite`
   * via a file URL so no native Postgres deps are required; production points
   * this at a real Postgres instance.
   */
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required (use file:./local.db for local SQLite)"),

  /**
   * Secret used to sign JWTs. Must be present — a missing secret is a fatal
   * config error, never a silent fallback.
   */
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(envObj: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(envObj);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => {
        const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
        return `  - ${path}: ${issue.message}`;
      })
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  return parsed.data;
}

/** Typed environment singleton — parsed once at module load. */
export const env: Env = parseEnv();
