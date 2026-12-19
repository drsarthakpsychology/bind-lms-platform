import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * A database that cannot be reached for a moment must look like "try again"
 * to the app: 503 with Retry-After, in the error body older app builds already
 * understand (code `server_error`, which they retry by themselves). Any other
 * failure is still a 500.
 */
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({ isAdminLike: () => false, isSuperAdmin: () => false }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async () => "ok", rateLimitWrite: async () => true }));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => true }));
vi.mock("@/lib/test-mode/server", () => ({ scopeForProfile: async () => null }));
vi.mock("./context", () => ({ runInAppContext: (_c: unknown, fn: () => unknown) => fn() }));
vi.mock("./guard", () => ({ assertVersion: () => undefined, requireAppUser: async () => ({ profile: { id: "u1" }, context: {} }) }));

import { DbUnreachableError } from "@/lib/db/unreachable";
import { appRoute, onError } from "./route";
import { ApiFail } from "./respond";

const call = (handler: () => Promise<unknown>, method = "GET") => appRoute({ auth: "bearer" }, handler)(new Request("https://x.test/api/app/v1/boards", { method }), { params: Promise.resolve({}) });

afterEach(() => vi.restoreAllMocks());

describe("app API when the database cannot be reached", () => {
  it.each([
    ["a call that ran out of time", new DOMException("The operation was aborted due to timeout", "TimeoutError")],
    ["a name that did not resolve", new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo ENOTFOUND db"), { code: "ENOTFOUND" }) })],
    ["fetch failed", new TypeError("fetch failed")],
    ["server code that says so", new DbUnreachableError("standing board: the profiles read failed")],
  ])("answers 503 with a retry hint for %s", async (_name, thrown) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await call(async () => {
      throw thrown;
    });
    expect(res.status).toBe(503);
    expect(res.headers.get("Retry-After")).toBe("2");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    const body = await res.json();
    // The shape and the code older app builds already handle (and retry).
    expect(body).toEqual({ ok: false, error: { code: "server_error", message: "We could not load this just now. Please try again.", details: { retry: true, retryAfterSeconds: 2 } } });
    // Quiet: a warning, not an error.
    expect(warn).toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("answers the same for a write (the app decides whether to send it again)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const res = await call(async () => {
      throw new TypeError("fetch failed");
    }, "POST");
    expect(res.status).toBe(503);
  });

  it("still answers 500 for any other failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await call(async () => {
      throw new TypeError("Cannot read properties of undefined (reading 'id')");
    });
    expect(res.status).toBe(500);
    expect(res.headers.get("Retry-After")).toBeNull();
    expect((await res.json()).error.code).toBe("server_error");
  });

  it("leaves an answer a route gave on purpose alone", async () => {
    const res = onError(new ApiFail("unavailable", "Video isn't set up on the server yet."), "GET /x");
    expect(res.status).toBe(503);
    expect(res.headers.get("Retry-After")).toBeNull();
    expect((await res.json()).error.code).toBe("unavailable");
  });
});
