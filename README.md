# 🧪 AI Testing Space

> **One fixed challenge. Many AI models. Identical rules. Objective scores.**
> A benchmark arena where coding agents prove themselves by building the same advanced realtime todo app — judged on what they ship, not on vibes.

Synthetic benchmarks measure slices (a function, a patch, a quiz). This repo measures the whole job: take a real spec, autonomously build a production-grade fullstack app, then survive the same acceptance gauntlet as every other contestant. Same prompt, same rules, same rubric — the only variable is the model.

## 🔁 The loop

```
docs/idea/01  → fixed spec (the challenge)
      ↓
models/<vendor>/<model>/  copied →  runs/<vendor>/<model>/<date>/   (self-contained)
      ↓
one agent + one model works entirely inside the run dir
      ↓
bin/setup · bin/dev · bin/check (lint + types + tests) — local gate + one fast CI workflow (no CD)
      ↓
identical acceptance + rubric scoring     → SCOREBOARD
```

## 🗺️ The map

| Path | What it is |
|---|---|
| [docs/idea/00-the-idea.md](docs/idea/00-the-idea.md) | Why benchmark-by-building; goals & non-goals |
| [docs/idea/01-challenge-todo-realtime.md](docs/idea/01-challenge-todo-realtime.md) | **The fixed spec** — the advanced realtime todo app every model must build |
| [docs/idea/02-run-protocol.md](docs/idea/02-run-protocol.md) | How a run works: seed prompt, isolation, fairness, metadata |
| [docs/idea/03-evaluation-rubric.md](docs/idea/03-evaluation-rubric.md) | Scoring: rubric, metrics, scoreboard format |
| [AGENTS.md](AGENTS.md) | Rules for any agent working in this repo (maintainer or contestant) |
| `skeleton/` | Bun + Hono app skeleton — the app half of every `models/` workspace |
| `models/` | Self-contained per-model workspaces (skeleton + full md set) — `models/default/` is the reference, e.g. `models/kimi/k3/` |
| `runs/<vendor>/<model>/<date>/` | One isolated directory per attempt, e.g. `runs/kimi/k3/20260721/` |

## ⚖️ What makes a run valid

- **Same starting line** — every run dir begins as a fresh copy of the model's workspace (`models/<vendor>/<model>/`).
- **Same seed prompt**, verbatim — see [02-run-protocol.md](docs/idea/02-run-protocol.md).
- **Isolation** — the contestant works entirely inside its run dir and never reads anything outside it.
- **Everything recorded** — model ID, harness, wall time, tokens, cost, human interventions, in the run's `RUN.md`.
- **Same scoring** — the rubric in [03-evaluation-rubric.md](docs/idea/03-evaluation-rubric.md) applies identically to every run.

## 🧭 Design influences

This repo dogfoods the conventions from two sibling knowledge bases in this workspace:

- `../claude-code-bible` — compressed, rule-first docs; every file pays for its tokens.
- `~/workspace/developerz-ai/gold-standards-in-ai` — the DX contract (`bin/setup` / `bin/dev` / `bin/check`), fast feedback loops, and what "production-grade" means.

The challenge spec is deliberately a *gold-standards-shaped* app: if a model can build this well, it can build real products well.

---

*Markdown + model run outputs. The docs are the arena; `runs/` is the evidence.*
