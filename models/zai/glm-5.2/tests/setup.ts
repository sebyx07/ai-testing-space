/**
 * Test preload — runs before any test module is imported (configured via
 * `bunfig.toml` → `[test].preload`).
 *
 * Why: `src/server/config/env.ts` exposes a fail-fast singleton (`env`) that
 * parses `process.env` eagerly at module load and throws on missing/invalid
 * values (see AGENTS.md → "Fail fast"). That is correct for app bootstrap, but
 * it means simply *importing* the module during `bun test` crashes the run when
 * the host process lacks a real `.env` (e.g. CI, a fresh checkout before
 * `bin/setup`). This preload seeds a minimal valid environment so the test
 * process can import the config module without surrendering the fail-fast
 * contract in production.
 *
 * It only fills gaps — it never overwrites a non-empty value already present,
 * so a real `.env` is always honored. Empty-string values (e.g. the
 * `JWT_SECRET=` placeholder shipped in `.env.example`) are treated as unset, so
 * a fresh checkout whose `.env` was just copied from the example still parses.
 */
function setIfBlank(name: string, value: string): void {
  if (!process.env[name]) process.env[name] = value;
}

setIfBlank("DATABASE_URL", "file:./local.db");
setIfBlank("JWT_SECRET", "test-secret-not-for-production");
