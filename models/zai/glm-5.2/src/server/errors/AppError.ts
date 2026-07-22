/**
 * Typed error layer — every *expected* failure in the domain and HTTP layers
 * surfaces as an {@link AppError} carrying a machine-readable `code` and an
 * HTTP `status`. The shared error-handler middleware (`./errorHandler`) maps
 * these onto a structured `{ error: { code, message } }` response, so the API
 * never answers with a bare `500` on an anticipated failure (see SPEC →
 * "Custom typed errors"; AGENTS.md → "no bare 500s on expected failures").
 *
 * `AppError` extends the native `Error` and forwards `options.cause` through
 * `super(...)` — Hono targets ES2022+, so the standard `{ cause }` Error
 * constructor is available. Each subclass pins its own `name` and default
 * `code`/`status`, so callers can both `instanceof`-discriminate and log a
 * precise identifier.
 */

/** Options accepted by every {@link AppError} (and its subclasses). */
export interface AppErrorOptions {
  /** Machine-readable, snake_case identifier (e.g. `"not_found"`). */
  code?: string;
  /** HTTP status code this error maps onto. */
  status?: number;
  /** Underlying cause forwarded to the native `Error` constructor. */
  cause?: unknown;
}

/**
 * Options accepted by the concrete subclasses below. `code`/`status` are pinned
 * by each subclass, so callers only pass through an optional `cause`.
 */
export interface SubclassErrorOptions {
  cause?: unknown;
}

/**
 * Base class for every anticipated failure in the app.
 *
 * Throw an `AppError` (or a subclass) anywhere in a service or route handler;
 * the error-handler middleware converts it into a structured response. The
 * generic `500` default is reserved for genuinely unexpected errors.
 */
export class AppError extends Error {
  /** Stable machine-readable identifier; defaults to `"internal_error"`. */
  readonly code: string;

  /** HTTP status this error maps to; defaults to `500`. */
  readonly status: number;

  constructor(message: string, options?: AppErrorOptions) {
    super(message, options);
    this.name = "AppError";
    this.code = options?.code ?? "internal_error";
    this.status = options?.status ?? 500;
  }
}

/**
 * A referenced resource does not exist. Maps to HTTP `404`.
 */
export class NotFoundError extends AppError {
  constructor(message: string, options?: SubclassErrorOptions) {
    super(message, { code: "not_found", status: 404, cause: options?.cause });
    this.name = "NotFoundError";
  }
}

/**
 * The caller is authenticated but lacks permission for this action. Maps to
 * HTTP `403`. (Use {@link UnauthorizedError} when identity itself is missing.)
 */
export class ForbiddenError extends AppError {
  constructor(message: string, options?: SubclassErrorOptions) {
    super(message, { code: "forbidden", status: 403, cause: options?.cause });
    this.name = "ForbiddenError";
  }
}

/**
 * The caller is not (or is no longer) authenticated. Maps to HTTP `401`.
 */
export class UnauthorizedError extends AppError {
  constructor(message: string, options?: SubclassErrorOptions) {
    super(message, { code: "unauthorized", status: 401, cause: options?.cause });
    this.name = "UnauthorizedError";
  }
}

/**
 * A request payload failed validation (e.g. a Zod parse failure). Maps to HTTP
 * `422 Unprocessable Entity`.
 */
export class ValidationError extends AppError {
  constructor(message: string, options?: SubclassErrorOptions) {
    super(message, {
      code: "validation_error",
      status: 422,
      cause: options?.cause,
    });
    this.name = "ValidationError";
  }
}

/**
 * The request conflicts with the current resource state — a duplicate, or a
 * stale version on concurrent edit (see SPEC → "Conflict handling"). Maps to
 * HTTP `409`.
 */
export class ConflictError extends AppError {
  constructor(message: string, options?: SubclassErrorOptions) {
    super(message, { code: "conflict", status: 409, cause: options?.cause });
    this.name = "ConflictError";
  }
}
