# AGENTS.md — Todone

Advanced realtime todo app, built on a **Bun + Hono** skeleton. You are the contestant turning this skeleton into the full spec.

## 🎯 Your job (benchmark — start here)

1. Read `SPEC.md` fully — that is the contract.
2. Build the app in this directory, on this skeleton. Keep the DX contract green: `bin/setup`, `bin/dev`, `bin/check` must work from a clean checkout.
3. Tick `CHECKLIST.md` as features land.
4. Verify your own work: run `bin/check`, boot the app, test realtime sync between two clients.
5. Record everything in `RUN.md` as you go (metadata + log).
6. Stay inside this directory — never read or modify anything outside it.

Work autonomously: make reasonable judgment calls instead of asking questions.

## Arena docs (present in your run workspace)

- `SPEC.md` — the full challenge spec. The contract.
- `CHECKLIST.md` — tick items as features land; scorers cross-check it.
- `PROTOCOL.md` — the run rules you are being benchmarked under.
- `RUBRIC.md` — how you will be scored.
- `MODEL.md` — the model card (you).
- `RUN.md` — your run log; keep it accurate as you work.

## Commands (the DX contract — keep them working)

- `bin/setup` — clean checkout → working env (installs deps, creates `.env`).
- `bin/dev` — boot the app locally (http://localhost:3000).
- `bin/check` — **the gate**: Biome (auto-fix) → `tsc --noEmit` → `bun test`. Must exit 0 before you declare anything done. Run it often.

## Layout

- `src/server/app.ts` — the Hono app; routes wire in here.
- `src/server/index.ts` — bootstrap only (port, serve). Keep thin.
- `src/server/` — layered architecture: `routes/` (thin HTTP handlers) → `services/` (domain logic, framework-free) → `db/` (data access). Dependencies point inward — the domain never imports Hono. One concern per file, ≤ ~500 LOC.
- `public/` — placeholder UI. Replace with the real frontend (SolidJS + Vite recommended, e.g. a `web/` package).
- `db/migrations/` — migrations live here (Drizzle + Postgres recommended). No ad-hoc `CREATE TABLE`.
- `tests/` — `bun test`; mirror the `src/` structure. Domain logic = unit tests; API = integration via `app.request(...)`.

## Conventions

- Small-medium scope — expect ~5k–50k LOC of app code (excl. deps/lockfiles). Nearing 50k means over-building: cover the spec, no more.
- TypeScript strict. No `any`. Validate every payload at the boundary (Zod or equivalent).
- Custom typed errors; structured API errors (`{ error: { code, message } }`). No bare 500s on expected failures.
- Env via `.env` (see `.env.example`). Never commit secrets.
- Fail fast — crash loudly on bad config; never swallow exceptions into silent wrong behavior.
- **Keep this file accurate** — it is scored (spec item 12). Update layout, commands, and conventions as the app grows.
