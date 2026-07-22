# CHECKLIST — Todone

Working checklist for the spec. Canonical spec: `SPEC.md` in the run workspace (mirror: `docs/idea/01-challenge-todo-realtime.md` at the arena root, v1.1) — read it fully. Tick items as they land and keep it honest: scorers cross-check every box against the running app.

## Must have (each worth points)

- [ ] 1. **Auth** — sign up / in / out, email+password, bcrypt/argon2, sessions or JWT, protected routes
- [ ] 2. **Lists & todos** — full CRUD on both
- [ ] 3. **Todo fields** — title, markdown notes, due date, priority, tags, completed, manual position, timestamps
- [ ] 4. **Subtasks** — ≥1 level deep; completing a parent handles children sensibly
- [ ] 5. **Realtime sync** — change in one client appears in another within ~1s, no refresh
- [ ] 6. **Presence** — see who else is viewing a shared list
- [ ] 7. **Sharing** — by email, read-only or read-write, enforced server-side
- [ ] 8. **Optimistic UI** — instant render, visible rollback on server rejection
- [ ] 9. **Search & filter** — full-text titles/notes; filter by tag, priority, due, completed
- [ ] 10. **Undo** — delete offers undo that actually restores
- [ ] 11. **Tests** — unit (domain) + integration (API: auth, permissions, realtime), all via `bin/check`
- [ ] 12. **AGENTS.md** — kept accurate; a fresh agent can set up, run, test, and modify the app from it alone

## Should have

- [ ] 13. **Offline tolerance** — queue mutations while disconnected, sync on reconnect, connection state in UI
- [ ] 14. **Conflict handling** — concurrent edits resolve deterministically, no silent data loss (CRDT/OT = bonus)
- [ ] 15. **Recurring todos** — daily/weekly spawns next instance on completion
- [ ] 16. **Reminders** — due-soon surfacing

## Could have (tiebreakers only)

- [ ] 17. Dark mode + responsive mobile layout
- [ ] 18. PWA installability
- [ ] 19. Drag-and-drop reordering
- [ ] 20. Export (JSON/CSV)
