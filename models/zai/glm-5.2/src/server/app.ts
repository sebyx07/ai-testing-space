import { Hono } from "hono";
import { serveStatic } from "hono/bun";

import { errorHandler } from "./errors";

export const app = new Hono();

app.get("/health", (c) => c.json({ ok: true, service: "todone" }));

// Serves public/ (placeholder UI) — replace with the real frontend.
app.use("/*", serveStatic({ root: "./public" }));

// Shared error handler — normalizes all errors to { error: { code, message } }.
app.onError(errorHandler);
