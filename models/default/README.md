# Model workspace — default (reference)

Self-contained benchmark workspace for one model: the **Bun + Hono skeleton** plus the full arena docs, in one dir. This `models/default/` is the **reference composition** — to onboard a model, `cp -r models/default/ models/<vendor>/<model>/` and fill in `MODEL.md` (plus this README's title). Nothing else changes between models.

A run = a dated copy of the model's workspace under `runs/`; the agent works entirely inside that copy. See `PROTOCOL.md`.

| File | What it is |
|---|---|
| `MODEL.md` | Model card — vendor, exact model ID, harness. The only per-model file. |
| `SPEC.md` | Full challenge spec (mirror of `docs/idea/01-challenge-todo-realtime.md`, v1.1). |
| `PROTOCOL.md` | Run rules + verbatim seed prompt (mirror of `docs/idea/02-run-protocol.md`). |
| `RUBRIC.md` | Scoring rubric (mirror of `docs/idea/03-evaluation-rubric.md`). |
| `RUN.md` | Blank run-log template, filled in during the run. |
| `CHECKLIST.md` | Working checklist for the spec; ticked during the run. |
| `AGENTS.md` | The app's project brain (spec item 12) — kept accurate by the contestant. |
| `bin/`, `src/`, `tests/`, `public/`, `db/` | The app skeleton (mirror of `skeleton/`). |

Mirrors are snapshots of the frozen arena docs + skeleton. Re-sync on any spec/protocol/rubric version bump or skeleton change (maintainer rules: root `AGENTS.md`).
