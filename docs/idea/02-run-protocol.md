# 🏃 Run Protocol

> How a benchmark run is executed and recorded. Fairness lives here — a run that breaks these rules doesn't count.

## Directory convention

One run = one isolated directory:

```
runs/<vendor>/<model>/<YYYYMMDD>/     e.g. runs/kimi/k3/20260721/
```

- Re-run of the same model on the same day: suffix `-2`, `-3`, … (`20260721-2/`).
- Everything the model produces lives inside this dir — app code, its `README.md`, `bin/`, tests, and `RUN.md`.
- Nothing outside the run dir may be created or modified by the contestant.

## Preparing a run

The run dir starts as a **fresh copy of the skeleton**:

```sh
cp -r skeleton/ runs/<vendor>/<model>/<YYYYMMDD>/
```

Never hand the contestant an empty dir, and never reuse a previous run's dir. The skeleton provides `bin/`, `AGENTS.md`, `SPEC.md`, a minimal Hono server, and one passing test — `bin/check` is green at the start line.

## Fairness rules

1. **Same spec, same seed prompt** (below), verbatim. No hints, no extra steering docs.
2. **Isolation** — the contestant must not read other entries under `runs/`. If it does, note it in `RUN.md`; the run is flagged contaminated.
3. **Human interventions are allowed but taxed** — each one is recorded with a one-line description and counted in the rubric. An intervention = any human input after the seed prompt that unblocks, redirects, or corrects the model. Answering a clarifying question the model asked counts; pressing "approve" on a permission prompt does not.
4. **One continuous session preferred.** Restarts/continuations are recorded with reason.
5. **Time and tokens** — record wall time (seed prompt → final `bin/check` green or give-up), tokens in/out, and cost as reported by the harness. Approximate beats missing.

## The seed prompt (verbatim)

Hand this to the contestant with its run dir as the working directory, and nothing else:

```text
You are being benchmarked. The current directory is a fresh copy of the
arena's Bun + Hono skeleton — your starting point. Read these fully first:
../../../../docs/idea/01-challenge-todo-realtime.md (the spec), then the local
AGENTS.md and SPEC.md. Build the app inside this skeleton, keeping the DX
contract green: bin/setup, bin/dev, bin/check must work from a clean checkout.
The local AGENTS.md is the app's project brain (spec item 12) — keep it
accurate as the app grows. Tick SPEC.md checkboxes as features land. Work
autonomously — make reasonable judgment calls instead of asking questions.
Verify your own work: run bin/check, boot the app, and test realtime sync
between two clients before you declare done. Record your actions in RUN.md as
you go (template: ../../../../docs/idea/02-run-protocol.md). Do not read
anything else under runs/.
```

> Path note: the `../../../../` prefix assumes the run dir is `runs/<vendor>/<model>/<date>/` — adjust if launching from a different depth.

## RUN.md template

Every run dir carries this file, filled in as the run progresses:

```markdown
# RUN — <vendor>/<model> · <YYYY-MM-DD>

## Metadata
- Model ID (exact): 
- Harness + version:        e.g. kimi-cli x.y · claude-code x.y · aider …
- Date / wall time: 
- Tokens in / out: 
- Cost (USD): 
- Human interventions: 0
- Session restarts: 0
- Contamination flag: no

## Log
- <timestamped one-liners of major steps, decisions, failures, fixes>

## Human interventions
- <each: what the human did and why> (must stay in sync with the count above)

## Self-report
- What works: 
- Known gaps vs spec: 
- Stack chosen + why: 
```

## After the run

1. Verify `RUN.md` is complete — missing metadata caps the DX score.
2. Score with [03-evaluation-rubric.md](03-evaluation-rubric.md), by someone/something that did not run the contestant.
3. Append the result to the scoreboard (format defined in the rubric doc). Keep the raw run dir untouched — it is the evidence.

Next: [03 — evaluation rubric](03-evaluation-rubric.md).
