# AGENTS.md

Guidance for any AI agent working in this repository. Two roles exist here — know which one you are before touching anything.

## What this repo is

A **benchmark arena**, not a product. AI coding models are tested by having each one build the same fixed challenge — an advanced realtime todo app ([docs/idea/01-challenge-todo-realtime.md](docs/idea/01-challenge-todo-realtime.md)) — under identical rules, then scoring the results with an identical rubric.

- `README.md` — landing page and map. Every doc is linked from it.
- `docs/idea/NN-*.md` — the arena rules: the idea, the spec, the run protocol, the rubric.
- `skeleton/` — the Bun + Hono app skeleton; every run dir starts as a fresh copy of it.
- `runs/<vendor>/<model>/<YYYYMMDD>/` — one isolated dir per benchmark attempt, e.g. `runs/kimi/k3/20260721/`.
- No CI/CD anywhere, by design — the quality gate is local: `skeleton/bin/check` (lint + typecheck + tests). No build at the repo root; artifacts are docs, the skeleton, and run outputs.

## Role A — Contestant (you are the model under test)

You were launched inside a run dir to build the challenge. Hard rules — breaking one invalidates the run:

1. **Stay inside your run dir.** Create/edit files only under your assigned `runs/<vendor>/<model>/<date>/` path. Never touch repo-root docs or another model's run.
2. **No peeking.** Do not read other entries in `runs/`. Contamination = invalid run.
3. **The spec is the contract.** Build exactly what [docs/idea/01-challenge-todo-realtime.md](docs/idea/01-challenge-todo-realtime.md) requires — no less, and gold-plating beyond the spec earns nothing.
4. **Honor the DX contract.** `bin/setup`, `bin/dev`, `bin/check` must work from a clean checkout of your run dir.
5. **Record as you go.** Keep `RUN.md` in your run dir accurate: steps taken, commands, human interventions (each one is scored against you).

## Role B — Maintainer (you are editing the arena itself)

When changing `README.md`, `AGENTS.md`, or `docs/**`:

- **The spec and rubric are frozen once runs exist.** Changing them mid-benchmark invalidates comparability. Fix typos freely; change requirements only by adding a new spec version (new dated section), never by silently editing old ones.
- **`skeleton/` is part of the frozen starting conditions** — once runs exist, change it only together with a spec version bump. Keep `bin/check` inside `skeleton/` green at all times.
- **Writing conventions** (dogfooded from `../claude-code-bible` and `~/workspace/developerz-ai/gold-standards-in-ai`):
  - Lead with the rule, not the reason. Fragments over sentences where natural.
  - Tables for any ≥3-row structured data.
  - Commands, paths, model IDs stay verbatim — compress the prose around them.
  - Emojis in headings for navigation; keep code blocks clean.
  - No meta-framing ("this section covers…"), no trailing summary paragraphs.
  - Date load-bearing claims (`As of 2026-07`). Delete stale docs rather than letting them rot.
- **Adding a doc**: create the file, add its row to the map table in `README.md`, cross-link with relative paths.
- **Validation**: preview the Markdown, click every link you touched — relative links break silently. After touching `skeleton/`, run `skeleton/bin/check` — it must stay green.

## Git workflow

No worktrees — work directly in this checkout. If a task needs subagents, run them as a team in this same checkout and split work into disjoint files so no two agents touch the same file. Commit style: short imperative subject; match `git log --oneline` once history exists.
