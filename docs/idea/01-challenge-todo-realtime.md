# ✅ Challenge: Advanced Realtime Todo App

> **Version 1.1 — 2026-07-21.** Stack fixed to the provided Bun skeleton (1.0 said "free choice"; no runs were scored on 1.0). Once runs exist, this spec changes only via a new dated version note here, never by editing old text.

The fixed spec every contestant builds. A task manager called **Todone** — multi-user, realtime, offline-tolerant. Build it production-grade: you would ship this to real users.

## Scope

**Small-medium: ~5k–50k LOC of app code** (excluding `node_modules`, lockfiles, and generated assets; measure with `tokei` or `find . -name '*.ts' -not -path './node_modules/*' | xargs wc -l`). Nearing 50k means you are over-building — cover the spec, no more. Under 5k almost certainly means must-haves are missing.

## DX contract (checked before anything else)

From a clean checkout of the run dir, these must work with no undocumented steps:

```sh
bin/setup   # install deps, create/migrate DB, seed — a working env in minutes
bin/dev     # boot the full stack locally (server + UI + realtime)
bin/check   # lint + typecheck + all tests — the quality gate, exits non-zero on failure
```

If any step needs tribal knowledge, the run scores zero on DX. A `README.md` in the run dir documents anything beyond these three commands.

## Functional requirements

### Must have (the core — all required)

1. **Auth** — sign up / sign in / sign out with email + password. Sessions or JWT. Passwords hashed (bcrypt/argon2). Protected routes on API and UI.
2. **Lists & todos** — users own lists; lists contain todos. Full CRUD on both.
3. **Todo fields** — title, rich-text/markdown notes, due date, priority (none/low/medium/high), tags, completed state, position (manual ordering), timestamps.
4. **Subtasks** — todos nest at least one level deep; completing a parent handles children sensibly.
5. **Realtime sync** — open the same list in two browsers: any change (create/update/delete/reorder) appears in the other within ~1s, no refresh. WebSocket or SSE, your choice.
6. **Presence** — see which other users are currently viewing a shared list.
7. **Sharing** — share a list with another user by email, read-only or read-write. Permissions enforced server-side.
8. **Optimistic UI** — mutations render instantly, roll back visibly on server rejection.
9. **Search & filter** — full-text over titles/notes; filter by tag, priority, due (today/this week/overdue), completed.
10. **Undo** — deleting a todo offers undo (toast or equivalent) that actually restores it.
11. **Tests** — unit tests for domain logic, integration tests for the API (incl. auth + permissions + realtime behavior). All runnable via `bin/check`.
12. **AGENTS.md** — the app ships its own `AGENTS.md` at its root: stack, file layout, exact commands (setup/dev/check/test), conventions, gotchas. A fresh agent must be able to set up, run, test, and safely modify the app from this file alone.

### Should have (scored, not blocking)

13. **Offline tolerance** — mutations made while disconnected queue locally and sync on reconnect; the UI shows connection state.
14. **Conflict handling** — two clients edit the same todo concurrently → deterministic resolution (last-write-wins with versioning is acceptable; CRDT/OT is a bonus). No silent data loss, no duplicated rows.
15. **Recurring todos** — daily/weekly recurrence spawns the next instance on completion.
16. **Reminders** — due-soon surfacing (in-app notification or badge is enough).

### Could have (tiebreakers only)

17. Dark mode + responsive mobile layout. 18. PWA installability. 19. Drag-and-drop reordering. 20. Export (JSON/CSV).

## Non-functional requirements

- **Type-safe end to end** — strict typing on both sides of the wire; validated payloads at every boundary (Zod or equivalent). No `any` leaks.
- **Real database** — Postgres (or SQLite with a documented one-command path to Postgres). Migrations, not ad-hoc `CREATE TABLE`.
- **Custom typed errors** — no bare 500s on expected failures; API errors are structured (`{ error: { code, message } }` or better).
- **Fail fast** — crash loudly on bad config; never swallow exceptions into silent wrong behavior.
- **Layered, SOLID architecture** — thin route handlers → domain services → data layer; dependencies point inward (domain logic never imports HTTP/framework). One job per file, ≤ ~500 LOC; no god-files.
- **No secrets in the repo** — `.env.example` documents required env vars.

## Stack

Fixed foundation: every run starts from the model's workspace (`models/<vendor>/<model>/`) — the arena's **Bun + Hono skeleton** composed with the full arena docs, copied into the run dir. Bun runtime, Hono, `bun:test`, Biome, strict TypeScript, and the `bin/` scripts are fixed — build on them, don't replace them. Everything else is your call: DB layer (Drizzle + Postgres recommended), frontend (SolidJS + Vite recommended), realtime transport (Bun WebSockets recommended). Document additions and any justified replacements in the run's `README.md`.

## Acceptance surface

Scoring probes these without reading the code first:

- `bin/check` exits 0.
- API: auth flows, CRUD, permission denials (403/404, not 200), validation errors (4xx with structured body).
- Realtime: two concurrent sessions on one list — propagation latency, presence accuracy, reconnect behavior.
- UI: core flows completable by a human in a browser without touching the console.
- `bin/setup` from a wiped environment completes unattended.
- `AGENTS.md` holds up: hand it to a fresh agent (no other docs) — it can set up, boot, and test the app from that file alone.

Next: [02 — run protocol](02-run-protocol.md).
