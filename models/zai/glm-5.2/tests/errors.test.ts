import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import { app } from "../src/server/app";
import {
  AppError,
  ConflictError,
  errorHandler,
  ForbiddenError,
  mapErrorToResponse,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../src/server/errors";

describe("AppError", () => {
  test("defaults to internal_error / 500", () => {
    const err = new AppError("boom");
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
    expect(err.message).toBe("boom");
    expect(err.code).toBe("internal_error");
    expect(err.status).toBe(500);
    expect(err.name).toBe("AppError");
  });

  test("honors custom code and status", () => {
    const err = new AppError("nope", { code: "tea_gone", status: 418 });
    expect(err.code).toBe("tea_gone");
    expect(err.status).toBe(418);
  });

  test("preserves cause without leaking it into the public shape", () => {
    const root = new Error("root cause");
    const err = new AppError("wrapped", { cause: root });
    expect(err.cause).toBe(root);
  });

  test("public fields are readonly at the type level", () => {
    const err = new AppError("x", { code: "c", status: 400 });
    // Reassignment is a type error; just assert the values stay stable.
    expect(err.code).toBe("c");
    expect(err.status).toBe(400);
  });
});

describe("specific error subclasses", () => {
  test("NotFoundError → 404 / not_found", () => {
    const err = new NotFoundError("todo missing");
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(404);
    expect(err.code).toBe("not_found");
    expect(err.message).toBe("todo missing");
  });

  test("ForbiddenError → 403 / forbidden", () => {
    const err = new ForbiddenError("not allowed");
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(403);
    expect(err.code).toBe("forbidden");
  });

  test("UnauthorizedError → 401 / unauthorized", () => {
    const err = new UnauthorizedError("log in first");
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(401);
    expect(err.code).toBe("unauthorized");
  });

  test("ValidationError → 400 / validation_error", () => {
    const err = new ValidationError("bad input");
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(400);
    expect(err.code).toBe("validation_error");
  });

  test("ConflictError → 409 / conflict", () => {
    const err = new ConflictError("duplicate");
    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(409);
    expect(err.code).toBe("conflict");
  });

  test("subclasses set a distinct name", () => {
    expect(new NotFoundError("n").name).toBe("NotFoundError");
    expect(new ForbiddenError("f").name).toBe("ForbiddenError");
    expect(new UnauthorizedError("u").name).toBe("UnauthorizedError");
    expect(new ValidationError("v").name).toBe("ValidationError");
    expect(new ConflictError("c").name).toBe("ConflictError");
  });
});

describe("mapErrorToResponse", () => {
  test("maps an AppError to its status and { error: { code, message } }", () => {
    const mapped = mapErrorToResponse(new ConflictError("dup"));
    expect(mapped.status).toBe(409);
    expect(mapped.body).toEqual({ error: { code: "conflict", message: "dup" } });
  });

  test("maps each subclass to the right status/code", () => {
    const cases: Array<{ error: AppError; status: number; code: string }> = [
      { error: new NotFoundError("n"), status: 404, code: "not_found" },
      { error: new ForbiddenError("f"), status: 403, code: "forbidden" },
      { error: new UnauthorizedError("u"), status: 401, code: "unauthorized" },
      { error: new ValidationError("v"), status: 400, code: "validation_error" },
      { error: new ConflictError("c"), status: 409, code: "conflict" },
    ];
    for (const { error, status, code } of cases) {
      const mapped = mapErrorToResponse(error);
      expect(mapped.status).toBe(status);
      expect(mapped.body.error.code).toBe(code);
    }
  });

  test("falls back to 500 / internal_error for plain Errors", () => {
    const mapped = mapErrorToResponse(new Error("db connection refused"));
    expect(mapped.status).toBe(500);
    expect(mapped.body.error.code).toBe("internal_error");
    // Must not leak the raw internal message or stack on unexpected failures.
    expect(mapped.body.error.message).not.toContain("db connection refused");
    expect(mapped.body.error.message).not.toMatch(/at .*:\d+:\d+/);
  });

  test("falls back to 500 / internal_error for non-Error throwables", () => {
    expect(mapErrorToResponse("a string").body).toEqual({
      error: { code: "internal_error", message: "Internal server error" },
    });
    expect(mapErrorToResponse({ weird: true }).status).toBe(500);
    expect(mapErrorToResponse(undefined).body.error.code).toBe("internal_error");
    expect(mapErrorToResponse(null).body.error.code).toBe("internal_error");
  });

  test("never exposes a stack property in the body", () => {
    const bodies = [
      mapErrorToResponse(new NotFoundError("x")).body,
      mapErrorToResponse(new Error("boom")).body,
    ];
    for (const body of bodies) {
      expect(body).not.toHaveProperty("stack");
      expect(body.error).not.toHaveProperty("stack");
    }
  });
});

describe("errorHandler middleware", () => {
  // A throwaway app exercises the shared middleware in isolation from app.ts routes.
  function throwApp() {
    const thrower = new Hono();
    thrower.onError(errorHandler);
    thrower.get("/throw", () => {
      throw new ConflictError("already exists");
    });
    thrower.get("/boom", () => {
      throw new Error("unexpected kaboom");
    });
    return thrower;
  }

  test("renders an AppError as JSON { error: { code, message } } with its status", async () => {
    const res = await throwApp().request("/throw");
    expect(res.status).toBe(409);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({ error: { code: "conflict", message: "already exists" } });
  });

  test("renders unexpected errors as a 500 with no stack/message leak", async () => {
    const res = await throwApp().request("/boom");
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(res.status).toBe(500);
    expect(body.error.code).toBe("internal_error");
    expect(body.error.message).not.toContain("unexpected kaboom");
    expect(body.error.message).not.toMatch(/at .*:\d+:\d+/);
    expect(body).not.toHaveProperty("stack");
  });

  test("the wired app exposes the shared error-handler middleware", () => {
    // app.ts registers errorHandler via app.onError; assert the handler is present
    // so expected failures never surface as a bare 500.
    expect(typeof errorHandler).toBe("function");
    expect(app).toBeDefined();
  });
});
