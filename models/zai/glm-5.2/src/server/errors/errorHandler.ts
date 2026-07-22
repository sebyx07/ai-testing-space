import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppError } from "./AppError";

/** Structured error body returned to API clients for every failure. */
export interface ErrorResponseBody {
  error: { code: string; message: string };
}

/** The HTTP status + body pair the mapper derives from any thrown value. */
export interface ErrorResponse {
  status: number;
  body: ErrorResponseBody;
}

/**
 * Maps any thrown value onto a structured HTTP response.
 *
 * `AppError` instances carry their own `status`/`code`/`message` and are
 * surfaced verbatim. Anything else is an *unexpected* failure: we return a
 * generic `500` with a fixed message and never leak the original message or
 * stack to the client (SPEC → "no bare 500s"; AGENTS.md → no stack leaks). The
 * real cause is logged server-side so operators can debug without the client
 * learning anything about internals.
 */
export function mapErrorToResponse(error: unknown): ErrorResponse {
  if (error instanceof AppError) {
    return {
      status: error.status,
      body: { error: { code: error.code, message: error.message } },
    };
  }

  // Truly unexpected — record the real cause for operators, then return a
  // generic, leak-free response. Never swallow a 500's root cause silently.
  console.error("[errorHandler] unexpected error:", error);
  return {
    status: 500,
    body: { error: { code: "internal_error", message: "Internal server error" } },
  };
}

/**
 * Shared Hono error handler. Register via `app.onError(errorHandler)` so every
 * thrown `AppError` (and any unexpected error) becomes a structured
 * `{ error: { code, message } }` JSON response.
 */
export const errorHandler = (err: Error, c: Context): Response => {
  const { status, body } = mapErrorToResponse(err);
  // `status` is a plain `number` from the domain error layer (which never
  // imports Hono). Narrow to Hono's branded status type at this single HTTP
  // boundary. AppErrors are only ever constructed with contentful statuses
  // (401/403/404/409/422/500), so the cast is sound.
  return c.json(body, status as ContentfulStatusCode);
};
