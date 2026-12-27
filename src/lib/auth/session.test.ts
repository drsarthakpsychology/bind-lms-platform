import { beforeEach, describe, expect, it, vi } from "vitest";

/** getSession: a stale or missing cookie ends THIS browser's sign-in only, never the account's others. */
const h = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  user: { id: "11111111-1111-4111-8111-111111111111" } as { id: string } | null,
  queried: [] as unknown[],
  aud: "authenticated" as unknown,
  profile: null as Record<string, unknown> | null,
  /** What the database says instead of an answer: an error, a thrown fault, or never anything. */
  fault: null as null | { error: object } | "throws" | "hangs",
  authError: { name: "AuthSessionMissingError", message: "Auth session missing!" } as object,
  signOut: vi.fn(async (...args: unknown[]) => ({ error: null, args })),
  adb: null as unknown,
  adminTables: [] as string[],
}));

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(f: T) => f }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (n: string) => (h.jar.has(n) ? { value: h.jar.get(n) } : undefined) }) }));
vi.mock("@/lib/app-api/context", () => ({ appContext: () => null }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: (t: string) => (h.adminTables.push(t), (h.adb as TestDb).from(t)) }),
  createClient: async () => ({
    auth: {
      getClaims: async () => (h.user ? { data: { claims: { sub: h.user.id, aud: h.aud, email: "a@x.com" } }, error: null } : { data: null, error: h.authError }),
      signOut: h.signOut,
    },
    from: () => {
      const q = { select: () => q, eq: (_c: string, v: unknown) => (h.queried.push(v), q), maybeSingle: async () => {
        if (h.fault === "throws") throw new TypeError("fetch failed");
        if (h.fault === "hangs") return new Promise(() => undefined);
        return h.fault ? { data: null, ...h.fault } : { data: h.profile, error: null };
      } };
      return q;
    },
  }),
}));

import { getSession, SESSION_COOKIE } from "./session";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { endThisAdminBrowser, recordAdminSignIn } from "./admin-browsers";

const U1 = "11111111-1111-4111-8111-111111111111";

const row = (over: Record<string, unknown> = {}) => ({ id: U1, email: "a@x.com", role: "student", scope: "full", status: "active", block_reason: null, active_session_token: "tok-a", expires_at: null, ...over });

beforeEach(() => {
  h.jar.clear();
  h.user = { id: U1 };
  h.aud = "authenticated";
  h.queried = [];
  h.profile = row();
  h.fault = null;
  h.authError = { name: "AuthSessionMissingError", message: "Auth session missing!" };
  h.signOut.mockClear();
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  h.adb = makeTestDb({ admin_settings: [], profiles: [] }, [], { admin_settings: [["key"]] });
  h.adminTables = [];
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

  it.each([
    ["the database answers with a fault", { error: { code: "57014", message: "canceling statement due to statement timeout" } }],
    ["the gateway answers 503", { error: { code: "", message: "Service Unavailable" }, status: 503 }],
    ["the connection breaks", "throws" as const],
  ])("%s: nobody gets in, and nobody is signed out", async (_what, fault) => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    h.fault = fault as typeof h.fault;
    expect((await getSession()).status).toBe("unavailable");
    expect(h.signOut).not.toHaveBeenCalled();
    h.fault = null;
    expect((await getSession()).status).toBe("ok");
  });

  it("no answer in time: the same, instead of waiting for ever", async () => {
    vi.useFakeTimers();
    try {
      h.jar.set(SESSION_COOKIE, "tok-a");
      h.fault = "hangs";
      const r = getSession();
      await vi.advanceTimersByTimeAsync(15_000);
      expect((await r).status).toBe("unavailable");
      expect(h.signOut).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("the database says clearly that there is no such person: signed out", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    h.profile = null;
    expect((await getSession()).status).toBe("unauthenticated");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("the sign-in keys cannot be fetched: ask again, not signed out", async () => {
    h.user = null;
    h.authError = { name: "AuthRetryableFetchError", message: "fetch failed", status: 0 };
    expect((await getSession()).status).toBe("unavailable");
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("an admin whose browser list cannot be read: the same", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    h.profile = row({ role: "admin" });
    h.adb = { from: () => { throw new Error("down"); } };
    expect((await getSession()).status).toBe("unavailable");
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("a mismatched one-browser token is refused", async () => {
    h.jar.set(SESSION_COOKIE, "tok-b");
    expect((await getSession()).status).toBe("session_replaced");
  });
});

/* ------------------------------------------------ several browsers (admins) */

const admin = (over: Record<string, unknown> = {}) => row({ role: "admin", active_session_token: "tok-newest", ...over });
const signIn = (token: string, previousToken: string | null = null) => recordAdminSignIn({ userId: U1, token, label: "Chrome on Windows", previousToken });

describe("getSession: admins on several browsers", () => {
  it("two admin browsers are both signed in; each keeps its own token", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    h.profile = admin({ active_session_token: "tok-2" });
    for (const t of ["tok-1", "tok-2"]) {
      h.jar.set(SESSION_COOKIE, t);
      const r = await getSession();
      expect(r.status).toBe("ok");
      // The video fast path binds to THIS browser's token.
      if (r.status === "ok") expect(r.profile.active_session_token).toBe(t);
    }
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("view admins too", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    h.profile = admin({ role: "view_admin" });
    h.jar.set(SESSION_COOKIE, "tok-1");
    expect((await getSession()).status).toBe("ok");
  });

  it("a browser not on the list (signed out, ended, oldest dropped) is refused and only it is signed out", async () => {
    await signIn("tok-1");
    h.profile = admin({ active_session_token: "tok-stolen" });
    h.jar.set(SESSION_COOKIE, "tok-stolen");
    expect((await getSession()).status).toBe("session_replaced");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("token reuse after sign-out is refused", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    await endThisAdminBrowser(U1, "tok-1");
    h.profile = admin();
    h.jar.set(SESSION_COOKIE, "tok-1");
    expect((await getSession()).status).toBe("session_replaced");
    h.jar.set(SESSION_COOKIE, "tok-2");
    expect((await getSession()).status).toBe("ok");
  });

  it("the sixth browser drops the oldest", async () => {
    for (let i = 0; i < 6; i++) await signIn(`tok-${i}`);
    h.profile = admin();
    h.jar.set(SESSION_COOKIE, "tok-0");
    expect((await getSession()).status).toBe("session_replaced");
    h.jar.set(SESSION_COOKIE, "tok-5");
    expect((await getSession()).status).toBe("ok");
  });

  it("no list yet (signed in before this shipped): the old one-browser rule", async () => {
    h.profile = admin({ active_session_token: "tok-a" });
    h.jar.set(SESSION_COOKIE, "tok-a");
    expect((await getSession()).status).toBe("ok");
    h.jar.set(SESSION_COOKIE, "tok-other");
    expect((await getSession()).status).toBe("session_replaced");
  });

  it("removed access (blocked) and expiry still end every admin browser", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    h.profile = admin({ status: "blocked" });
    for (const t of ["tok-1", "tok-2"]) {
      h.jar.set(SESSION_COOKIE, t);
      expect((await getSession()).status).toBe("blocked");
    }
    h.profile = admin({ expires_at: "2020-01-01T00:00:00Z" });
    for (const t of ["tok-1", "tok-2"]) {
      h.jar.set(SESSION_COOKIE, t);
      expect((await getSession()).status).toBe("expired");
    }
  });

  it("moved back to student: the one-browser rule applies on the very next request", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    h.profile = row({ role: "student", active_session_token: "tok-2" });
    h.jar.set(SESSION_COOKIE, "tok-1");
    expect((await getSession()).status).toBe("session_replaced");
    h.jar.set(SESSION_COOKIE, "tok-2");
    expect((await getSession()).status).toBe("ok");
  });

  it("the store failing is never a pass and never a sign-out", async () => {
    await signIn("tok-1");
    h.adb = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { code: "57014", message: "timeout" } }) }) }) }) };
    h.profile = admin({ active_session_token: "tok-1" });
    h.jar.set(SESSION_COOKIE, "tok-1");
    expect((await getSession()).status).toBe("unavailable");
    expect(h.signOut).not.toHaveBeenCalled();
  });
});

describe("getSession: students are unchanged", () => {
  it("a student never reads the admin list, even if one exists for the id", async () => {
    await signIn("tok-1");
    await signIn("tok-2");
    h.adminTables = [];
    h.profile = row({ active_session_token: "tok-2" });
    h.jar.set(SESSION_COOKIE, "tok-1");
    expect((await getSession()).status).toBe("session_replaced");
    h.jar.set(SESSION_COOKIE, "tok-2");
    expect((await getSession()).status).toBe("ok");
    expect(h.adminTables).toEqual([]);
  });

  it("alumni keep one browser too", async () => {
    h.profile = row({ role: "alumni", active_session_token: "tok-a" });
    h.jar.set(SESSION_COOKIE, "tok-b");
    expect((await getSession()).status).toBe("session_replaced");
    expect(h.adminTables).toEqual([]);
  });
});
