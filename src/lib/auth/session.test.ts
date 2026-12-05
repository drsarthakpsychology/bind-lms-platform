import { beforeEach, describe, expect, it, vi } from "vitest";

/** getSession: a stale or missing cookie ends THIS browser's sign-in only, never the account's others. */
const h = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  user: { id: "11111111-1111-4111-8111-111111111111" } as { id: string } | null,
  queried: [] as unknown[],
  aud: "authenticated" as unknown,
  profile: null as Record<string, unknown> | null,
  signOut: vi.fn(async (...args: unknown[]) => ({ error: null, args })),
}));

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(f: T) => f }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (h.jar.has(n) ? { value: h.jar.get(n) } : undefined) }) }));
vi.mock("@/lib/app-api/context", () => ({ appContext: () => null }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getClaims: async () => (h.user ? { data: { claims: { sub: h.user.id, aud: h.aud, email: "a@x.com" } }, error: null } : { data: null, error: { name: "AuthSessionMissingError", message: "Auth session missing!" } }),
      signOut: h.signOut,
    },
    from: () => {
      const q = { select: () => q, eq: (_c: string, v: unknown) => (h.queried.push(v), q), single: async () => ({ data: h.profile }) };
      return q;
    },
  }),
}));

import { getSession, SESSION_COOKIE } from "./session";

const U1 = "11111111-1111-4111-8111-111111111111";

const row = (over: Record<string, unknown> = {}) => ({ id: U1, email: "a@x.com", role: "student", scope: "full", status: "active", block_reason: null, active_session_token: "tok-a", expires_at: null, ...over });

beforeEach(() => {
  h.jar.clear();
  h.user = { id: U1 };
  h.aud = "authenticated";
  h.queried = [];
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

  it("reads the profile of the verified token's user (no getUser network call)", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    const r = await getSession();
    expect(r.status).toBe("ok");
    expect(h.queried).toEqual([U1]);
  });

  it("no verified token: unauthenticated, and the profile is never read", async () => {
    h.user = null;
    h.jar.set(SESSION_COOKIE, "tok-a");
    expect((await getSession()).status).toBe("unauthenticated");
    expect(h.queried).toEqual([]);
  });

  it("a token for another audience is not a sign-in", async () => {
    h.aud = "anon";
    h.jar.set(SESSION_COOKIE, "tok-a");
    expect((await getSession()).status).toBe("unauthenticated");
    expect(h.queried).toEqual([]);
  });

  it("a revoked one-browser token (cleared at sign-out or removal) is refused even with a valid sign-in", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    h.profile = row({ active_session_token: null });
    expect((await getSession()).status).toBe("session_replaced");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("a mismatched one-browser token is refused", async () => {
    h.jar.set(SESSION_COOKIE, "tok-b");
    expect((await getSession()).status).toBe("session_replaced");
  });
});
