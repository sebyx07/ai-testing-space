/**
 * Barrel for the typed errors layer. Callers import everything from
 * `src/server/errors`:
 *
 * ```ts
 * import { NotFoundError, mapErrorToResponse } from "../server/errors";
 * ```
 *
 * Only the public surface is re-exported — internal helpers stay private to
 * this module.
 */

export {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "./AppError";
export { errorHandler, mapErrorToResponse } from "./errorHandler";
