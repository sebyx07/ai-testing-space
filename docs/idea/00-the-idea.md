# 💡 The Idea

> Benchmark coding models by making them **build the same real app**, then score what they ship.

## The problem with existing benchmarks

Public benchmarks measure slices: a function body (HumanEval), a single patch (SWE-bench), a multiple-choice answer. Vendors optimize for them. Scores inflate while real-world usefulness stays unclear. What actually matters when you point an agent at your repo:

- Can it take a **real, underspecified-ish spec** and make sensible judgment calls?
- Can it hold a **whole project** in its head — schema, API, realtime, UI, tests — coherently?
- Can it **verify its own work** (run tests, boot the app, fix what it finds) without a human babysitting?
- What did it **cost** — tokens, wall time, human interventions?

No sliced benchmark answers these. Building a complete app does.

## Why a todo app — and why *advanced realtime*

A todo app is the hello-world of fullstack: everyone knows the domain, so the spec needs no domain expertise to grade. But "advanced realtime" turns it from trivial into a stress test:

| Dimension | What it exercises |
|---|---|
| CRUD + nesting + tags + recurrence | Data modeling, migrations, API design |
| Multi-client live sync + presence | WebSockets/SSE, conflict handling, the part most models fumble |
| Offline queue + optimistic UI | State management discipline |
| Auth + sharing | Security boundaries, the part models *shouldn't* fumble |
| Tests + `bin/check` | Self-verification ability |
| UX polish | Taste — the tiebreaker |

Hard enough to expose differences between models, small enough to finish in one session. Everyone can eyeball the result in a browser.

## Goals

- **Comparable** — identical prompt, rules, and rubric for every model. The only variable is the model (and its harness).
- **Repeatable** — any run can be re-executed by a stranger from `RUN.md` alone.
- **Honest** — human interventions and cost are first-class metrics, not footnotes.
- **Useful** — results answer "which model should build my next feature?" not "which model wins a leaderboard?"
- **Architecture is the signal** — the todo app is the pretext; SOLID/SRP, layering, and code quality are the measurement. A model that ships spaghetti with passing tests still fails.

## Non-goals

- Not a leaderboard for leaderboard's sake. Small sample, one task — treat results as signal, not gospel.
- Not a speed race. Wall time is recorded, not rewarded; correctness dominates the rubric.
- Not synthetic. No trick prompts, no adversarial gotchas beyond what a real product spec contains.

## Influences

- `../claude-code-bible` — compressed config, behavioral rules, docs that pay for their tokens.
- `~/workspace/developerz-ai/gold-standards-in-ai` — the DX contract, testing as first-class, "production-grade" defined concretely. The challenge spec is essentially a gold-standards app spec.

Next: [01 — the challenge spec](01-challenge-todo-realtime.md).
