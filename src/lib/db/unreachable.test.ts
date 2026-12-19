import { describe, expect, it } from "vitest";
import { DbUnreachableError, isDbUnreachable, isQuickConnectionFailure } from "./unreachable";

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

  it("a statement the database cancelled for running too long is a real error, not an outage", () => {
    expect(isDbUnreachable({ code: "57014", message: "canceling statement due to statement timeout" })).toBe(false);
    expect(isQuickConnectionFailure({ code: "57014", message: "canceling statement due to statement timeout" })).toBe(false);
  });
});

describe("isQuickConnectionFailure (what a read may try once more)", () => {
  it("is true for a connection that failed fast", () => {
    expect(isQuickConnectionFailure({ message: "TypeError: fetch failed" })).toBe(true);
    expect(isQuickConnectionFailure(new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo ENOTFOUND db"), { code: "ENOTFOUND" }) }))).toBe(true);
    expect(isQuickConnectionFailure(new TypeError("fetch failed", { cause: Object.assign(new Error("read"), { code: "ECONNRESET" }) }))).toBe(true);
    expect(isQuickConnectionFailure({ message: "connect ECONNREFUSED 10.0.0.1:443" })).toBe(true);
    for (const code of ["PGRST000", "PGRST001", "PGRST002", "53300", "08006", "08001"]) expect(isQuickConnectionFailure({ code, message: "x" })).toBe(true);
  });

  it("is false for a call that ran out of time (it already used its whole limit)", () => {
    expect(isQuickConnectionFailure({ code: "", message: "TimeoutError: The operation was aborted due to timeout" })).toBe(false);
    expect(isQuickConnectionFailure(new DOMException("The operation was aborted due to timeout", "TimeoutError"))).toBe(false);
    expect(isQuickConnectionFailure({ code: "PGRST003", message: "Timed out acquiring connection from connection pool" })).toBe(false);
    expect(isQuickConnectionFailure(new TypeError("fetch failed", { cause: Object.assign(new Error("Connect Timeout Error"), { code: "UND_ERR_CONNECT_TIMEOUT" }) }))).toBe(false);
    // ...though each of those still counts as "could not be reached" for the answer the app gets.
    expect(isDbUnreachable({ code: "PGRST003", message: "Timed out acquiring connection from connection pool" })).toBe(true);
  });

  it("is false for an answer the database gave on purpose", () => {
    expect(isQuickConnectionFailure({ code: "42P01", message: "relation does not exist" })).toBe(false);
    expect(isQuickConnectionFailure({ code: "PGRST202", message: "fetch failed to find the function" })).toBe(false);
    expect(isQuickConnectionFailure(new Error("boom"))).toBe(false);
    expect(isQuickConnectionFailure(null)).toBe(false);
  });
});
