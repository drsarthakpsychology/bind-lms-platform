import { beforeEach, describe, expect, it, vi } from "vitest";

/** getSession: a stale or missing cookie ends THIS browser's sign-in only, never the account's others. */
const h = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  user: { id: "u1" } as { id: string } | null,
  profile: null as Record<string, unknown> | null,
  signOut: vi.fn(async (...args: unknown[]) => ({ error: null, args })),
}));

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(f: T) => f }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (h.jar.has(n) ? { value: h.jar.get(n) } : undefined) }) }));
vi.mock("@/lib/app-api/context", () => ({ appContext: () => null }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: h.user } }), signOut: h.signOut },
    from: () => {
      const q = { select: () => q, eq: () => q, single: async () => ({ data: h.profile }) };
      return q;
    },
  }),
}));

import { getSession, SESSION_COOKIE } from "./session";

const row = (over: Record<string, unknown> = {}) => ({ id: "u1", email: "a@x.com", role: "student", scope: "full", status: "active", block_reason: null, active_session_token: "tok-a", expires_at: null, ...over });

beforeEach(() => {
  h.jar.clear();
  h.user = { id: "u1" };
  h.profile = row();
  h.signOut.mockClear();
});

describe("getSession", () => {
  it("matching cookie: signed in", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    expect((await getSession()).status).toBe("ok");
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("signed in elsewhere: replaced, and only this browser is signed out", async () => {
    h.jar.set(SESSION_COOKIE, "tok-old");
    expect((await getSession()).status).toBe("session_replaced");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("cookie ran out (Supabase sign-in still here): plain sign-in again, not 'signed in elsewhere'", async () => {
    expect((await getSession()).status).toBe("unauthenticated");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("access ended: local sign-out only", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    h.profile = row({ expires_at: "2020-01-01T00:00:00Z" });
    expect((await getSession()).status).toBe("expired");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("paused: kept signed in so unpausing restores access", async () => {
    h.profile = row({ status: "blocked" });
    expect((await getSession()).status).toBe("blocked");
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("never signs out every session (no call without the local scope)", async () => {
    h.jar.set(SESSION_COOKIE, "tok-old");
    await getSession();
    h.jar.clear();
    await getSession();
    for (const c of h.signOut.mock.calls) expect(c[0]).toEqual({ scope: "local" });
  });
});
