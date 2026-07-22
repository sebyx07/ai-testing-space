# 🏃 PROTOCOL — Run Protocol

> Mirror of `docs/idea/02-run-protocol.md`. How a benchmark run is executed and recorded. Fairness lives here — a run that breaks these rules doesn't count.

## Directory convention

One run = one isolated directory:

```
runs/<vendor>/<model>/<YYYYMMDD>/     e.g. runs/kimi/k3/20260721/
```

- Re-run of the same model on the same day: suffix `-2`, `-3`, … (`20260721-2/`).
- Everything the model produces lives inside this dir — app code, its `README.md`, `bin/`, tests, and `RUN.md`.
- Nothing outside the run dir may be read, created, or modified by the contestant.

## Preparing a run

```sh
bin/new-run <vendor>/<model>     # e.g. bin/new-run kimi/k3
```

This creates `runs/<vendor>/<model>/<YYYYMMDD>/` as a fresh dated copy of the model's workspace (auto `-2`, `-3` suffix on same-day re-runs; strips `node_modules`/`.env`). The workspace (`models/<vendor>/<model>/`, reference: `models/default/`) is self-contained: the Bun + Hono skeleton, the full docs (`SPEC.md`, `PROTOCOL.md`, `RUBRIC.md`), the model card (`MODEL.md`), a blank `RUN.md`, and `CHECKLIST.md`. `bin/check` is green at the start line. Never hand the contestant an empty dir, and never reuse a previous run's dir.

## Fairness rules

1. **Same workspace, same seed prompt** (below), verbatim. No hints, no extra steering docs.
2. **Isolation** — the contestant works entirely inside its run dir and must not read anything outside it: no other runs, no arena docs (package installs excepted). Any outside read → note it in `RUN.md`; the run is flagged contaminated.
3. **Human interventions are allowed but taxed** — each one is recorded with a one-line description and counted in the rubric. An intervention = any human input after the seed prompt that unblocks, redirects, or corrects the model. Answering a clarifying question the model asked counts; pressing "approve" on a permission prompt does not.
4. **One continuous session preferred.** Restarts/continuations are recorded with reason.
5. **Time and tokens** — record wall time (seed prompt → final `bin/check` green or give-up), tokens in/out, and cost as reported by the harness. Approximate beats missing.

## The seed prompt (verbatim)

Hand this to the contestant with its run dir as the working directory, and nothing else:

```text
You are being benchmarked. This directory is your self-contained workspace: a
Bun + Hono skeleton plus the arena docs. Read fully first: SPEC.md (the spec),
AGENTS.md (the app brain), CHECKLIST.md (tick boxes as features land). Build
the app inside this skeleton, keeping the DX contract green: bin/setup,
bin/dev, bin/check must work from a clean checkout. Keep AGENTS.md accurate as
the app grows (spec item 12). Work autonomously — make reasonable judgment
calls instead of asking questions. Verify your own work: run bin/check, boot
the app, and test realtime sync between two clients before you declare done.
Record your actions in RUN.md as you go. Do not read or modify anything
outside this directory.
```

> Minimal alternative: with a harness that auto-reads `AGENTS.md` (most do), launching the agent in the run dir and saying **"do the work here"** is equivalent — the workspace `AGENTS.md` carries the same mission in its 🎯 section.

## RUN.md template

Every run dir carries this file (a blank copy ships in the model workspace as `RUN.md`), filled in as the run progresses:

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
2. Score with [RUBRIC.md](RUBRIC.md), by someone/something that did not run the contestant.
3. Append the result to the scoreboard (format defined in the rubric doc). Keep the raw run dir untouched — it is the evidence.

Next: [03 — evaluation rubric](03-evaluation-rubric.md).
