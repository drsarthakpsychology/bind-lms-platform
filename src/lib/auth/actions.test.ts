import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The website's login and logout actions: what a failed sign-in says, when the
 * master password is tried, and that Log out ends this browser only.
 */
const h = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  setCalls: [] as { name: string; value: string; maxAge?: number }[],
  signIn: vi.fn(),
  signOut: vi.fn(async (...args: unknown[]) => ({ error: null, args })),
  user: { id: "u1" } as { id: string } | null,
  updates: [] as { client: "user" | "admin"; values: Record<string, unknown>; filters: [string, unknown][] }[],
  updateError: null as null | { code: string; message: string },
  order: [] as string[],
  limits: [] as [string, number][],
  limited: new Set<string>(),
  forget: vi.fn<(...a: unknown[]) => Promise<undefined>>(async () => undefined),
  master: vi.fn(async () => false),
  role: "student",
  record: vi.fn<(...a: unknown[]) => Promise<"ok" | "legacy" | "failed">>(async () => "ok"),
  endThis: vi.fn<(...a: unknown[]) => Promise<undefined>>(async () => undefined),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (h.jar.has(n) ? { value: h.jar.get(n) } : undefined),
    set: (name: string, value: string, o?: { maxAge?: number }) => {
      h.jar.set(name, value);
      h.setCalls.push({ name, value, maxAge: o?.maxAge });
    },
    delete: (n: string) => h.jar.delete(n),
  }),
  headers: async () => ({ get: (n: string) => (n === "user-agent" ? "Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36" : "9.9.9.9") }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimitResult: async (k: string, n: number) => (h.limits.push([k, n]), h.limited.has(k) ? "limited" : "allowed") }));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => true }));
vi.mock("@/lib/auth/master-login", () => ({ tryMasterLogin: h.master }));
vi.mock("@/lib/auth/admin-browsers", () => ({ recordAdminSignIn: (...a: unknown[]) => (h.order.push("record"), h.record(...a)), endThisAdminBrowser: h.endThis, forgetAdminBrowsers: h.forget }));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(f: T) => f }));
vi.mock("@/lib/app-api/context", () => ({ appContext: () => null }));
function table(client: "user" | "admin") {
  return () => {
    const q = {
      client,
      values: {} as Record<string, unknown>,
      filters: [] as [string, unknown][],
      select: () => q,
      single: async () => ({ data: { expires_at: null, role: h.role, active_session_token: "tok-before" } }),
      update(v: Record<string, unknown>) {
        q.values = v;
        h.updates.push(q);
        h.order.push(`update:${client}`);
        return q;
      },
      eq(c: string, v: unknown) {
        q.filters.push([c, v]);
        return q;
      },
      then(ok: (r: { error: unknown }) => unknown) {
        return Promise.resolve({ error: h.updateError }).then(ok);
      },
    };
    return q;
  };
}
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: table("admin") }),
  createClient: async () => ({
    auth: { signInWithPassword: h.signIn, signOut: h.signOut, getUser: async () => ({ data: { user: h.user } }) },
    from: table("user"),
  }),
}));

import { login, logout } from "./actions";
import { MASTER_COOKIE, SESSION_COOKIE, SESSION_COOKIE_MAX_AGE } from "./session";

const form = (email = "asha@example.com", password = "mango river lamp") => {
  const f = new FormData();
  f.set("email", email);
  f.set("password", password);
  return f;
};

beforeEach(() => {
  delete process.env.TURNSTILE_SECRET_KEY;
  h.jar.clear();
  h.setCalls = [];
  h.updates = [];
  h.user = { id: "u1" };
  h.signOut.mockClear();
  h.master.mockClear().mockResolvedValue(false);
  h.signIn.mockReset().mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
  h.role = "student";
  h.record.mockClear().mockResolvedValue("ok");
  h.endThis.mockClear();
  h.forget.mockClear();
  h.updateError = null;
  h.order = [];
  h.limits = [];
  h.limited.clear();
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
});

describe("login", () => {
  it("counts per email and network first, then per email alone with a higher limit", async () => {
    await expect(login({ error: null }, form("Asha@Example.com"))).rejects.toThrow("REDIRECT /dashboard");
    expect(h.limits).toEqual([["login:asha@example.com:9.9.9.9", 10], ["login:asha@example.com", 40]]);
    h.limits = [];
    h.limited.add("login:asha@example.com:9.9.9.9");
    expect((await login({ error: null }, form())).error).toBe("Too many attempts. Try again in a minute.");
    expect(h.limits).toHaveLength(1);
    expect(h.signIn).toHaveBeenCalledTimes(1);
  });

  it("a wrong password says so and tries the master password", async () => {
    h.signIn.mockResolvedValue({ data: { user: null }, error: { name: "AuthApiError", status: 400, code: "invalid_credentials", message: "Invalid login credentials" } });
    expect(await login({ error: null }, form())).toEqual({ error: "Incorrect email or password.", email: "asha@example.com" });
    expect(h.master).toHaveBeenCalledTimes(1);
  });

  it("access removed reads as a wrong password and never tries the master password", async () => {
    h.signIn.mockResolvedValue({ data: { user: null }, error: { name: "AuthApiError", status: 400, code: "user_banned", message: "User is banned" } });
    expect((await login({ error: null }, form())).error).toBe("Incorrect email or password.");
    expect(h.master).not.toHaveBeenCalled();
  });

  it("Auth busy, down or slow says busy and never spends the master-password limit", async () => {
    for (const error of [
      { name: "AuthApiError", status: 429, code: "over_request_rate_limit", message: "rate limit" },
      { name: "AuthApiError", status: 503, message: "unavailable" },
      { name: "AuthRetryableFetchError", status: 0, message: "aborted" },
    ]) {
      h.signIn.mockResolvedValueOnce({ data: { user: null }, error });
      expect((await login({ error: null }, form())).error).toBe("Sign-in is busy, try again in a minute.");
    }
    expect(h.master).not.toHaveBeenCalled();
  });

  it("sets the one-browser cookie for as long as Supabase's own cookies and clears a master-visit mark", async () => {
    h.jar.set(MASTER_COOKIE, "1");
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    const set = h.setCalls.find((c) => c.name === SESSION_COOKIE);
    expect(set?.maxAge).toBe(SESSION_COOKIE_MAX_AGE);
    expect(SESSION_COOKIE_MAX_AGE).toBe(400 * 24 * 60 * 60);
    expect(h.jar.has(MASTER_COOKIE)).toBe(false);
  });
});

describe("logout", () => {
  it("ends this browser only and clears the token only if it is still this browser's", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(h.updates).toHaveLength(1);
    expect(h.updates[0].values).toEqual({ active_session_token: null });
    expect(h.updates[0].filters).toEqual([["id", "u1"], ["active_session_token", "tok-a"]]);
    expect(h.jar.has(SESSION_COOKIE)).toBe(false);
  });

  it("a master-password visit leaves the student's token alone", async () => {
    h.jar.set(SESSION_COOKIE, "student-token");
    h.jar.set(MASTER_COOKIE, "1");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.updates).toHaveLength(0);
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(h.jar.has(MASTER_COOKIE)).toBe(false);
  });
});

describe("admins on several browsers", () => {
  it("a student's sign-in is unchanged: the token is overwritten, no admin list is touched", async () => {
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    expect(h.record).not.toHaveBeenCalled();
    expect(h.updates).toHaveLength(1);
    expect(h.updates[0].filters).toEqual([["id", "u1"]]);
    const set = h.setCalls.find((c) => c.name === SESSION_COOKIE);
    expect(h.updates[0].values).toEqual({ active_session_token: set?.value });
  });

  it("an admin's sign-in adds this browser to their list (keeping the one before) and signs nobody out", async () => {
    h.role = "admin";
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    const set = h.setCalls.find((c) => c.name === SESSION_COOKIE);
    expect(h.record).toHaveBeenCalledWith({ userId: "u1", token: set?.value, label: "Chrome on Windows", previousToken: "tok-before" });
    expect(h.signOut).not.toHaveBeenCalled();
  });

  it("an admin's sign-in that cannot be recorded fails instead of half signing in", async () => {
    h.role = "view_admin";
    h.record.mockResolvedValue("failed");
    expect((await login({ error: null }, form())).error).toBe("Something went wrong signing you in. Try again.");
    expect(h.setCalls.find((c) => c.name === SESSION_COOKIE)).toBeUndefined();
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("an admin's log out ends only this browser", async () => {
    h.role = "admin";
    h.jar.set(SESSION_COOKIE, "tok-a");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.endThis).toHaveBeenCalledWith("u1", "tok-a");
    expect(h.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("a student's log out never touches the admin list", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.endThis).not.toHaveBeenCalled();
  });
});

describe("review fixes: login order, view admins, demoted lists", () => {
  it("an admin's token is written first; the browser list is only touched after that write worked", async () => {
    h.role = "admin";
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    expect(h.order).toEqual(["update:admin", "record"]);
  });

  it("a failed token write never adds a token nobody holds to the admin list", async () => {
    h.role = "admin";
    h.updateError = { code: "57014", message: "timeout" };
    expect((await login({ error: null }, form())).error).toBe("Something went wrong signing you in. Try again.");
    expect(h.record).not.toHaveBeenCalled();
  });

  it("a view admin's token is written by the server (the own-row rule refuses admins), keyed by the verified sign-in", async () => {
    h.role = "view_admin";
    h.signIn.mockResolvedValue({ data: { user: { id: "va-1" } }, error: null });
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    const tokenWrites = h.updates.filter((u) => "active_session_token" in u.values);
    expect(tokenWrites).toHaveLength(1);
    expect(tokenWrites[0].client).toBe("admin");
    expect(tokenWrites[0].filters).toEqual([["id", "va-1"]]);
  });

  it("students: the token is still written with their own sign-in, exactly as before", async () => {
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    expect(h.updates.map((u) => u.client)).toEqual(["user"]);
    expect(h.updates[0].filters).toEqual([["id", "u1"]]);
  });

  it("a list that failed to record puts the column back, so it never names a browser nobody has", async () => {
    h.role = "admin";
    h.record.mockResolvedValue("failed");
    expect((await login({ error: null }, form())).error).toBe("Something went wrong signing you in. Try again.");
    const back = h.updates.at(-1)!;
    expect(back.values).toEqual({ active_session_token: "tok-before" });
    expect(back.filters[0]).toEqual(["id", "u1"]);
  });

  it("a student or alumni sign-in forgets any admin list from an earlier admin period", async () => {
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    expect(h.forget).toHaveBeenCalledWith("u1");
    h.forget.mockClear();
    h.role = "admin";
    await expect(login({ error: null }, form())).rejects.toThrow("REDIRECT /dashboard");
    expect(h.forget).not.toHaveBeenCalled();
  });
});

describe("review fixes: log out", () => {
  it("a view admin's log out clears the column through the server, for their own row only", async () => {
    h.role = "view_admin";
    h.jar.set(SESSION_COOKIE, "tok-a");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.updates).toHaveLength(1);
    expect(h.updates[0].client).toBe("admin");
    expect(h.updates[0].filters).toEqual([["id", "u1"], ["active_session_token", "tok-a"]]);
  });

  it("a student's log out still uses their own sign-in", async () => {
    h.jar.set(SESSION_COOKIE, "tok-a");
    await expect(logout()).rejects.toThrow("REDIRECT /login");
    expect(h.updates.map((u) => u.client)).toEqual(["user"]);
  });
});
