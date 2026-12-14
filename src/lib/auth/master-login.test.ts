import { beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ ilike: [] as string[], keys: [] as string[], allow: true, rows: [] as Record<string, unknown>[], checked: 0, pass: true }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: () => {} }) }));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "s", MASTER_COOKIE: "m", MASTER_COOKIE_MAX_AGE: 28_800 }));
vi.mock("@/lib/rate-limit-fast", () => ({ rateLimitFast: () => true }));
vi.mock("@/lib/rate-limit", () => ({
  maskEmails: (t: string) => t.replace(/[^\s:,()]+@[^\s:,()]+/g, "email#masked"),
  rateLimit: async (key: string) => {
    calls.keys.push(key);
    return calls.allow;
  },
}));
vi.mock("./master", () => ({ loadMaster: async () => ({ setting: {}, ready: true }), loadSupportKeys: async () => ({ keys: [], ready: true }), saveSupportKeys: async () => null }));
vi.mock("./master-hash", () => ({
  checkMaster: () => {
    calls.checked++;
    return calls.pass;
  },
}));
vi.mock("@/lib/supabase/server", () => {
  const profiles = {
    select: () => profiles,
    ilike: (_c: string, v: string) => {
      calls.ilike.push(v);
      return profiles;
    },
    limit: async () => ({ data: calls.rows }),
  };
  return {
    createAdminClient: () => ({
      from: () => profiles,
      auth: { admin: { generateLink: async () => ({ data: null, error: new Error("stop here") }) } },
    }),
    createClient: async () => ({}),
  };
});

import { escapeLike, tryMasterLogin } from "./master-login";

beforeEach(() => {
  calls.ilike = [];
  calls.keys = [];
  calls.allow = true;
  calls.rows = [];
  calls.checked = 0;
  calls.pass = true;
});

describe("master login hardening", () => {
  it("escapes LIKE wildcards", () => {
    expect(escapeLike("a_b%c\\d")).toBe("a\\_b\\%c\\\\d");
  });

  it("refuses wildcard-bearing emails before touching the database", async () => {
    expect(await tryMasterLogin("%@x.com", "pw", "1.2.3.4")).toBe(false);
    expect(await tryMasterLogin("*", "pw", "1.2.3.4")).toBe(false);
    expect(calls.keys).toEqual([]);
  });

  it("uses durable per-email and per-IP limits before checking the password", async () => {
    calls.allow = false;
    expect(await tryMasterLogin("A_B@x.com", "pw", "1.2.3.4")).toBe(false);
    expect(calls.keys.sort()).toEqual(["master:email:a_b@x.com", "master:ip:1.2.3.4"]);
    expect(calls.checked).toBe(0);
  });

  it("no email address in the server log when throttled (SEC-6)", async () => {
    calls.allow = false;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await tryMasterLogin("asha@x.com", "pw", "1.2.3.4");
    expect(warn).toHaveBeenCalled();
    expect(warn.mock.calls.flat().join(" ")).not.toContain("asha@x.com");
    warn.mockRestore();
  });

  it("a wrong master password never counts against the site-wide cap", async () => {
    calls.pass = false;
    expect(await tryMasterLogin("a@x.com", "typo", "1.2.3.4")).toBe(false);
    expect(calls.checked).toBe(1);
    expect(calls.keys).not.toContain("master:all");
  });

  it("the site-wide cap is counted once the master password is right", async () => {
    calls.rows = [{ id: "u2", email: "a@x.com", role: "student" }];
    await tryMasterLogin("a@x.com", "pw", "1.2.3.4");
    expect(calls.keys).toContain("master:all");
  });

  it("matches the email literally and exactly", async () => {
    calls.rows = [{ id: "u2", email: "aXb@x.com", role: "student" }];
    expect(await tryMasterLogin("a_b@x.com", "pw", "1.2.3.4")).toBe(false);
    expect(calls.ilike).toEqual(["a\\_b@x.com"]);
  });
});
