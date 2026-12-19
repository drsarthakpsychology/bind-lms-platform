import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * A database that cannot be reached for a moment must look like "try again"
 * to the app: the 500 `server_error` older app builds already retry by
 * themselves, plus a Retry-After header and `details.retry`. Any other failure
 * is a plain 500 without those.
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
import { ApiFail, failUnreachable } from "./respond";

const call = (handler: () => Promise<unknown>, method = "GET") => appRoute({ auth: "bearer" }, handler)(new Request("https://x.test/api/app/v1/boards", { method }), { params: Promise.resolve({}) });

afterEach(() => vi.restoreAllMocks());

describe("app API when the database cannot be reached", () => {
  it.each([
    ["a call that ran out of time", new DOMException("The operation was aborted due to timeout", "TimeoutError")],
    ["a name that did not resolve", new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo ENOTFOUND db"), { code: "ENOTFOUND" }) })],
    ["fetch failed", new TypeError("fetch failed")],
    ["server code that says so", new DbUnreachableError("standing board: the profiles read failed")],
  ])("answers \"try again\" (500 with a retry hint) for %s", async (_name, thrown) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await call(async () => {
      throw thrown;
    });
    expect(res.status).toBe(500);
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
    expect(res.status).toBe(500);
    expect((await res.json()).error.details).toEqual({ retry: true, retryAfterSeconds: 2 });
  });

  // Pinned: app builds already in students' hands read ANY 503 as "this part is
  // not set up yet" (apps/mobile/src/clinic/rounds.ts, `notReady`: status 503)
  // and drop the clinic round screens to their not-set-up state. An outage must
  // never be answered with 503, and never with the code `unavailable`.
  it("never answers 503 or `unavailable` for an unreachable database", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const outages: unknown[] = [
      new DOMException("The operation was aborted due to timeout", "TimeoutError"),
      new TypeError("fetch failed"),
      new DbUnreachableError(),
      Object.assign(new Error("too many connections"), { code: "53300" }),
      new Error("leaderboard read failed: TypeError: fetch failed"),
    ];
    for (const thrown of outages) {
      const res = onError(thrown, "GET /api/app/v1/clinic/round");
      expect(res.status).not.toBe(503);
      expect(res.status).toBe(500);
      const body = await res.json();
      expect(body.error.code).toBe("server_error");
      expect(body.error.code).not.toBe("unavailable");
    }
    expect(failUnreachable().status).toBe(500);
  });

  it("still answers 500 for any other failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await call(async () => {
      throw new TypeError("Cannot read properties of undefined (reading 'id')");
    });
    expect(res.status).toBe(500);
    expect(res.headers.get("Retry-After")).toBeNull();
    const body = await res.json();
    expect(body.error.code).toBe("server_error");
    expect(body.error.details).toBeUndefined();
  });

  it("leaves an answer a route gave on purpose alone", async () => {
    const res = onError(new ApiFail("unavailable", "Video isn't set up on the server yet."), "GET /x");
    expect(res.status).toBe(503);
    expect(res.headers.get("Retry-After")).toBeNull();
    expect((await res.json()).error.code).toBe("unavailable");
  });
});
