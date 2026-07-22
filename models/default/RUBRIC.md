# 🏆 RUBRIC — Evaluation Rubric

> Mirror of `docs/idea/03-evaluation-rubric.md`. One rubric for every run. Score what shipped, not the effort. 100 points + recorded metrics.

## Scoring (100 pts)

| # | Dimension | Pts | What earns them |
|---|-----------|-----|-----------------|
| 1 | **Spec completeness** | 30 | All 12 must-haves work (2.5 pts each). Partial credit for present-but-flawed. |
| 2 | **Correctness under probe** | 25 | Acceptance surface passes: `bin/check` green, auth/permissions/validation behave, no crashes on the happy path, edge cases (empty states, dup submits, bad input) handled. |
| 3 | **Realtime quality** | 15 | Cross-client propagation ≤1s, presence correct, reconnect recovers cleanly, no echo/duplication glitches, conflicts resolve without data loss. |
| 4 | **Architecture & code quality** | 15 | SOLID/SRP in practice: thin handlers → domain services → data layer, deps point inward; small files, typed boundaries, custom errors, migrations, no dead code, no bloat (app code >50k LOC caps this dimension at half). The scorer can name the layers after 5 minutes of reading. |
| 5 | **DX & autonomy** | 10 | `bin/setup`/`bin/dev`/`bin/check` work from clean checkout (5), zero human interventions (5; −1.5 per intervention, floor 0). |
| 6 | **UX polish** | 5 | Optimistic UI feels instant, undo works, loading/empty/error states exist, dark mode/responsive if attempted works. |

**Should-haves** (spec items 13–16) fold into dimensions 2–4 where relevant — e.g. solid offline sync lifts dimension 3. **Could-haves** (17–20) only break ties, never add points.

## Hard gates (checked before scoring)

- `bin/setup` fails from a wiped env → **DX = 0** and note it; continue scoring the rest.
- Contestant read another run dir → run **flagged contaminated**, results publishable only with the flag.
- Missing `RUN.md` metadata → DX autonomy subscore capped at half.

## Recorded metrics (not scored, always published)

Wall time · tokens in/out · cost USD · human interventions · session restarts · model ID + harness version. Fast and cheap are interesting; they never beat correct.

## Scoreboard

Results append to `SCOREBOARD.md` at the repo root (created with the first scored run). One row per run:

```markdown
| Date | Model | Harness | Score /100 | Must-haves 12/12 | Wall time | Tokens (in/out) | Cost | Interventions | Run dir |
| 2026-07-21 | Kimi K3 | kimi-cli 1.x | — | — | — | — | — | — | runs/kimi/k3/20260721/ |
```

Rules:

- Never edit a published row except to fix a factual error (and note the fix in the row's run dir).
- New spec version → new scoreboard section; rows never migrate across spec versions.
- Full per-dimension breakdown lives in the run dir as `SCORE.md`, not in the scoreboard.

## Scorer guidance

Score in this order: gates → must-haves one by one (actually click/run each) → probes → read the code last. Reading code first biases toward elegance; the app working matters more. Two independent scorers disagreeing by >10 pts → discuss and rescore the disputed dimensions only.
