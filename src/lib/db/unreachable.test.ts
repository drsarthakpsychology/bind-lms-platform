import { describe, expect, it } from "vitest";
import { DbUnreachableError, isDbUnreachable } from "./unreachable";

describe("isDbUnreachable", () => {
  it("is true for a call that never reached the database", () => {
    // What supabase-js hands back when fetch fails: no code, the fetch error as text.
    expect(isDbUnreachable({ code: "", message: "TimeoutError: The operation was aborted due to timeout" })).toBe(true);
    expect(isDbUnreachable({ message: "TypeError: fetch failed" })).toBe(true);
    // Thrown by fetch itself.
    expect(isDbUnreachable(new DOMException("The operation was aborted due to timeout", "TimeoutError"))).toBe(true);
    expect(isDbUnreachable(new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo ENOTFOUND db.example"), { code: "ENOTFOUND" }) }))).toBe(true);
    expect(isDbUnreachable(new TypeError("fetch failed", { cause: Object.assign(new Error("read"), { code: "ECONNRESET" }) }))).toBe(true);
    // The database saying it is too busy or its connection dropped.
    expect(isDbUnreachable({ code: "53300", message: "too many connections" })).toBe(true);
    expect(isDbUnreachable({ code: "08006", message: "connection failure" })).toBe(true);
    expect(isDbUnreachable({ code: "PGRST002", message: "Could not query the database for the schema cache" })).toBe(true);
    // Server code that re-throws the text, or says so itself.
    expect(isDbUnreachable(new Error("leaderboard read failed: TypeError: fetch failed"))).toBe(true);
    expect(isDbUnreachable(new DbUnreachableError())).toBe(true);
  });

  it("is false for an answer the database gave on purpose, and for ordinary bugs", () => {
    expect(isDbUnreachable({ code: "42P01", message: 'relation "x" does not exist' })).toBe(false);
    expect(isDbUnreachable({ code: "PGRST202", message: "Could not find the function" })).toBe(false);
    expect(isDbUnreachable({ code: "23505", message: "duplicate key, statement timed out earlier" })).toBe(false);
    expect(isDbUnreachable({ code: "42501", message: "permission denied" })).toBe(false);
    expect(isDbUnreachable(new TypeError("Cannot read properties of undefined (reading 'id')"))).toBe(false);
    expect(isDbUnreachable(new Error("boom"))).toBe(false);
    expect(isDbUnreachable(null)).toBe(false);
    expect(isDbUnreachable(undefined)).toBe(false);
  });
});
