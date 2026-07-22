import { describe, expect, test } from "bun:test";
import { parseEnv } from "../src/server/config/env";
import type { Env } from "../src/server/config/env";

/**
 * Unit tests for the env loader's `parseEnv` parser.
 *
 * `parseEnv` accepts an optional env record (defaulting to `process.env`) so it
 * can be exercised with controlled inputs without touching real process state.
 * Each case passes a hand-crafted record cast to `NodeJS.ProcessEnv`.
 */
describe("parseEnv", () => {
  test("throws when JWT_SECRET is missing (fail-fast contract)", () => {
    expect(() =>
      parseEnv({ DATABASE_URL: "file:./local.db" } as NodeJS.ProcessEnv),
    ).toThrow(/JWT_SECRET/);
  });

  test("throws when JWT_SECRET is an empty string", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "file:./local.db",
        JWT_SECRET: "",
      } as NodeJS.ProcessEnv),
    ).toThrow(/JWT_SECRET/);
  });

  test("throws when DATABASE_URL is missing", () => {
    expect(() =>
      parseEnv({ JWT_SECRET: "supersecret" } as NodeJS.ProcessEnv),
    ).toThrow(/DATABASE_URL/);
  });

  test("throws when DATABASE_URL is an empty string", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "",
        JWT_SECRET: "supersecret",
      } as NodeJS.ProcessEnv),
    ).toThrow(/DATABASE_URL/);
  });

  test("defaults PORT to 3000 when omitted", () => {
    const result = parseEnv({
      DATABASE_URL: "file:./local.db",
      JWT_SECRET: "supersecret",
    } as NodeJS.ProcessEnv);
    expect(result.PORT).toBe(3000);
  });

  test("coerces PORT from a numeric string", () => {
    const result = parseEnv({
      PORT: "8080",
      DATABASE_URL: "file:./local.db",
      JWT_SECRET: "supersecret",
    } as NodeJS.ProcessEnv);
    expect(result.PORT).toBe(8080);
    expect(typeof result.PORT).toBe("number");
  });

  test("throws when PORT is not a valid number", () => {
    expect(() =>
      parseEnv({
        PORT: "not-a-port",
        DATABASE_URL: "file:./local.db",
        JWT_SECRET: "supersecret",
      } as NodeJS.ProcessEnv),
    ).toThrow(/PORT/);
  });

  test("throws when PORT is out of the valid range", () => {
    expect(() =>
      parseEnv({
        PORT: "70000",
        DATABASE_URL: "file:./local.db",
        JWT_SECRET: "supersecret",
      } as NodeJS.ProcessEnv),
    ).toThrow(/PORT/);
  });

  test("returns a fully typed Env for a valid complete record", () => {
    const result: Env = parseEnv({
      PORT: "4000",
      DATABASE_URL: "postgres://localhost:5432/todone",
      JWT_SECRET: "supersecret",
    } as NodeJS.ProcessEnv);
    expect(result).toEqual({
      PORT: 4000,
      DATABASE_URL: "postgres://localhost:5432/todone",
      JWT_SECRET: "supersecret",
    });
  });

  test("does not mutate the passed-in env record", () => {
    const input = {
      PORT: "9090",
      DATABASE_URL: "file:./local.db",
      JWT_SECRET: "supersecret",
    } as NodeJS.ProcessEnv;
    parseEnv(input);
    expect(input.PORT).toBe("9090");
  });
});
