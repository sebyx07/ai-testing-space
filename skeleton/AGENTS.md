# AGENTS.md — Todone

Advanced realtime todo app, built on a **Bun + Hono** skeleton. You are the contestant turning this skeleton into the full spec — see `SPEC.md` for the checklist.

## Commands (the DX contract — keep them working)

- `bin/setup` — clean checkout → working env (installs deps, creates `.env`).
- `bin/dev` — boot the app locally (http://localhost:3000).
- `bin/check` — **the gate**: Biome (auto-fix) → `tsc --noEmit` → `bun test`. Must exit 0 before you declare anything done. Run it often.

## Layout

- `src/server/app.ts` — the Hono app; routes wire in here.
- `src/server/index.ts` — bootstrap only (port, serve). Keep thin.
- `src/server/` — grows one file per concern: `routes/`, domain services, `ws.ts`, `auth.ts`. SRP, ≤ ~500 LOC per file.
- `public/` — placeholder UI. Replace with the real frontend (SolidJS + Vite recommended, e.g. a `web/` package).
- `db/migrations/` — migrations live here (Drizzle + Postgres recommended). No ad-hoc `CREATE TABLE`.
- `tests/` — `bun test`; mirror the `src/` structure. Domain logic = unit tests; API = integration via `app.request(...)`.
- `SPEC.md` — requirements checklist. Tick items as they land; scorers cross-check it.

## Conventions

- TypeScript strict. No `any`. Validate every payload at the boundary (Zod or equivalent).
- Custom typed errors; structured API errors (`{ error: { code, message } }`). No bare 500s on expected failures.
- Env via `.env` (see `.env.example`). Never commit secrets.
- Fail fast — crash loudly on bad config; never swallow exceptions into silent wrong behavior.
- **Keep this file accurate** — it is scored (spec item 12). Update layout, commands, and conventions as the app grows.
