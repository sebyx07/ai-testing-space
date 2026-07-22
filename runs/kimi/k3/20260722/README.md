# Model workspace — Kimi K3

Self-contained benchmark workspace for **Kimi K3**: the Bun + Hono skeleton plus the full arena docs, in one dir. Composed from `models/default/` on 2026-07-21; differs only in `MODEL.md` (and this title).

| File | What it is |
|---|---|
| `MODEL.md` | Model card — vendor, exact model ID, harness. |
| `SPEC.md` | Full challenge spec (mirror of `docs/idea/01-challenge-todo-realtime.md`, v1.1). |
| `PROTOCOL.md` | Run rules + verbatim seed prompt (mirror of `docs/idea/02-run-protocol.md`). |
| `RUBRIC.md` | Scoring rubric (mirror of `docs/idea/03-evaluation-rubric.md`). |
| `RUN.md` | Blank run-log template, filled in during the run. |
| `CHECKLIST.md` | Working checklist for the spec; ticked during the run. |
| `AGENTS.md` | The app's project brain (spec item 12) — kept accurate by the contestant. |
| `bin/`, `src/`, `tests/`, `public/`, `db/` | The app skeleton (mirror of `skeleton/`). |

Run it: `cp -r models/kimi/k3/ runs/kimi/k3/<YYYYMMDD>/` — the agent works entirely inside that copy.
