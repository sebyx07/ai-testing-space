# ✅ Todone — Kimi K3 run

Realtime collaborative todo app — Bun + Hono + Drizzle (SQLite by default, one-command Postgres switch). Run dir: `runs/kimi/k3/20260722`, per `SPEC.md`.

## 🚀 Quick start

| Command | What it does |
|---|---|
| `bin/setup` | Install deps, create `.env` from `.env.example`, run migrations, seed demo data — unattended from a clean checkout. |
| `bin/dev` | Boot the server on http://localhost:3000 (`bun run --hot src/server/index.ts`). |
| `bin/check` | Biome → `tsc --noEmit` → `bun test`; must stay green. |

## ⚙️ Environment

`bin/setup` copies `.env.example` → `.env`. Never commit real values.

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./db/todone.db` | SQLite file URL (leading `file:` stripped by the client). |
| `SESSION_SECRET` | `change-me-...-32-chars` | Session signing secret; replace in real deployments. |
| `PORT` | `3000` | HTTP port for `bin/dev`. |

Loader: `src/server/config.ts` — zod-validated, fail-fast on missing/invalid env.

## 🗄️ Data layer

| Piece | Path |
|---|---|
| Drizzle schema (7 tables) | `src/server/db/schema.ts` |
| Runtime client (bun:sqlite + pragmas) | `src/server/db/index.ts` |
| Migration runner | `src/server/db/migrate.ts` |
| Idempotent demo seed | `src/server/db/seed.ts` |
| SQL migrations | `db/migrations/` |
| Drizzle Kit config | `drizzle.config.ts` |

Tables: `users`, `sessions`, `lists`, `list_shares` (role `read`/`write`, pk `list_id`+`user_id`), `todos` (`notes_md`, `due_at`, `priority`, `completed_at`, self-ref `parent_id`, `position`, `version`, soft-delete `deleted_at`, `recurrence`), `tags` (unique `user_id`+`name`), `todo_tags`.

## 📜 Scripts

| Script | Command |
|---|---|
| `bun run db:generate` | `drizzle-kit generate` — emit SQL migration from schema diff. |
| `bun run db:migrate` | `bun run src/server/db/migrate.ts` — apply pending migrations. |
| `bun run db:seed` | `bun run src/server/db/seed.ts` — seed demo data (idempotent). |

## 🐘 Postgres switch (one command)

Schema + migrations stay identical; only the driver changes.

1. `bun add drizzle-orm/pg` (or `postgres`) and point `DATABASE_URL` at Postgres (`postgres://user:pass@host:5432/todone`).
2. Flip `dialect: "sqlite"` → `dialect: "postgresql"` in `drizzle.config.ts`, swap the client import in `src/server/db/index.ts` from `drizzle-orm/bun-sqlite` to the Postgres driver, then `bun run db:generate && bun run db:migrate`.

## 📁 Layout

| Path | What it is |
|---|---|
| `bin/` | `setup` / `dev` / `check` entrypoints. |
| `src/server/` | Hono app (`index.ts` entry, `app.ts`), `config.ts`, `db/`. |
| `tests/` | `bun test` suites. |
| `public/` | Static assets. |
| `db/` | SQLite database file + `migrations/`. |

## 📚 Arena docs

| File | What it is |
|---|---|
| `SPEC.md` | Full challenge spec (v1.1). |
| `PROTOCOL.md` | Run rules. |
| `RUBRIC.md` | Scoring rubric. |
| `RUN.md` | Run log — every step, command, intervention. |
| `CHECKLIST.md` | Working spec checklist. |
| `AGENTS.md` | Project brain (spec item 12). |
