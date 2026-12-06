import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { APP_RULES } from "@/lib/app-api/config";

/**
 * Admins' several browsers: the pure list rules and the server-side store
 * (admin_settings, compare-and-swap). Students are covered in session.test.ts.
 */
const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));

import {
  MAX_ADMIN_BROWSERS,
  allowsManyDevices,
  browserId,
  browserLabel,
  onlyThis,
  parseBrowsers,
  SEEN_EVERY_MS,
  tokenHash,
  withSeen,
  withSignIn,
  withoutBrowser,
} from "./admin-browsers-rules";
import { adminBrowserVerdict, AdminBrowsersUnavailable, endAdminBrowser, endOtherAdminBrowsers, endThisAdminBrowser, forgetAdminBrowsers, listAdminBrowsers, recordAdminSignIn } from "./admin-browsers";

const U = "22222222-2222-4222-8222-222222222222";
const T0 = Date.parse("2026-12-01T10:00:00Z");
let db: TestDb;

beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  db = makeTestDb({ admin_settings: [], profiles: [] }, [], { admin_settings: [["key"]] });
  h.db = db;
});

const sign = (token: string, i = 0, previousToken: string | null = null) => recordAdminSignIn({ userId: U, token, label: "Chrome on Windows", previousToken, now: T0 + i * 1000 });

describe("rules", () => {
  it("only admins and view admins get several devices, the same roles the app's phone rule leaves out", () => {
    expect(allowsManyDevices("admin")).toBe(true);
    expect(allowsManyDevices("view_admin")).toBe(true);
    for (const r of ["student", "alumni", "", null, undefined, "Admin"]) expect(allowsManyDevices(r as string)).toBe(false);
    expect([...APP_RULES.deviceExemptRoles].sort()).toEqual(["admin", "view_admin"]);
  });

  it("keeps the newest five, newest first, and stores only hashes", () => {
    let list = withSignIn([], "t0", T0, "A").list;
    for (let i = 1; i <= 6; i++) list = withSignIn(list, `t${i}`, T0 + i, "A").list;
    expect(list).toHaveLength(MAX_ADMIN_BROWSERS);
    expect(list.map((e) => e.h)).toEqual(["t6", "t5", "t4", "t3", "t2"].map(tokenHash));
    expect(JSON.stringify(list)).not.toContain('"t6"');
  });

  it("the sixth sign-in reports the dropped oldest", () => {
    let list = withSignIn([], "t0", T0, "A").list;
    for (let i = 1; i < 5; i++) list = withSignIn(list, `t${i}`, T0 + i, "A").list;
    const r = withSignIn(list, "t5", T0 + 5, "A");
    expect(r.dropped.map((e) => e.h)).toEqual([tokenHash("t0")]);
  });

  it("adopts the browser signed in before this shipped, only for a new list", () => {
    expect(withSignIn([], "new", T0, "A", { token: "old", fresh: true }).list.map((e) => e.h)).toEqual([tokenHash("new"), tokenHash("old")]);
    expect(withSignIn(withSignIn([], "x", T0, "A").list, "new", T0, "A", { token: "old", fresh: false }).list.map((e) => e.h)).toEqual([tokenHash("new"), tokenHash("x")]);
  });

  it("removing one, keeping only this one, and a tolerant parse", () => {
    const list = withSignIn(withSignIn([], "a", T0, "A").list, "b", T0 + 1, "B").list;
    expect(withoutBrowser(list, browserId({ h: tokenHash("a") })).map((e) => e.h)).toEqual([tokenHash("b")]);
    expect(onlyThis(list, "a").map((e) => e.h)).toEqual([tokenHash("a")]);
    expect(onlyThis(list, "zzz")).toEqual([]);
    expect(parseBrowsers({ sessions: [{ h: "nope", at: "x" }, list[0], list[0], null] })).toEqual([list[0]]);
    expect(parseBrowsers(null)).toEqual([]);
  });

  it("last seen is written at most every few minutes", () => {
    const list = withSignIn([], "a", T0, "A").list;
    expect(withSeen(list, "a", T0 + 1000)).toBeNull();
    expect(withSeen(list, "a", T0 + SEEN_EVERY_MS + 1)?.[0].seen).toBe(new Date(T0 + SEEN_EVERY_MS + 1).toISOString());
    expect(withSeen(list, "other", T0 + SEEN_EVERY_MS + 1)).toBeNull();
  });

  it("names browsers in plain words", () => {
    expect(browserLabel("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")).toBe("Chrome on Windows");
    expect(browserLabel("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")).toBe("Safari on iPhone or iPad");
    expect(browserLabel(null)).toBe("Browser");
  });
});

describe("store", () => {
  it("no list yet: the old one-browser rule decides (legacy)", async () => {
    expect(await adminBrowserVerdict(U, "a")).toBe("legacy");
  });

  it("a second browser does not sign out the first", async () => {
    expect(await sign("a", 0)).toBe("ok");
    expect(await sign("b", 1)).toBe("ok");
    expect(await adminBrowserVerdict(U, "a")).toBe("ok");
    expect(await adminBrowserVerdict(U, "b")).toBe("ok");
    expect(await adminBrowserVerdict(U, "c")).toBe("refused");
  });

  it("the browser signed in before this shipped stays signed in", async () => {
    expect(await sign("new", 0, "old-uuid")).toBe("ok");
    expect(await adminBrowserVerdict(U, "old-uuid")).toBe("ok");
  });

  it("a sixth browser signs out the oldest", async () => {
    for (let i = 0; i < 6; i++) expect(await sign(`t${i}`, i)).toBe("ok");
    expect(await adminBrowserVerdict(U, "t0")).toBe("refused");
    for (let i = 1; i < 6; i++) expect(await adminBrowserVerdict(U, `t${i}`)).toBe("ok");
  });

  it("two sign-ins at the same moment both land, and the list never passes five", async () => {
    for (let i = 0; i < 3; i++) await sign(`t${i}`, i);
    const r = await Promise.all([sign("x", 10), sign("y", 10), sign("z", 10)]);
    expect(r).toEqual(["ok", "ok", "ok"]);
    for (const t of ["x", "y", "z"]) expect(await adminBrowserVerdict(U, t)).toBe("ok");
    const stored = parseBrowsers((db.tables.admin_settings[0] as { value: unknown }).value);
    expect(stored.length).toBe(5);
  });

  it("sign-out on one browser ends only that browser, and its token cannot be used again", async () => {
    await sign("a", 0);
    await sign("b", 1);
    await endThisAdminBrowser(U, "a");
    expect(await adminBrowserVerdict(U, "a")).toBe("refused");
    expect(await adminBrowserVerdict(U, "b")).toBe("ok");
    // Signing out the last browser keeps the (empty) list: the old rule never comes back for a replayed cookie.
    await endThisAdminBrowser(U, "b");
    expect(await adminBrowserVerdict(U, "b")).toBe("refused");
  });

  it("Settings: sign out one other browser, never this one", async () => {
    await sign("a", 0);
    await sign("b", 1);
    expect(await endAdminBrowser(U, browserId({ h: tokenHash("a") }), "a")).toBe(false);
    expect(await endAdminBrowser(U, browserId({ h: tokenHash("b") }), "a")).toBe(true);
    expect(await adminBrowserVerdict(U, "b")).toBe("refused");
    expect(await adminBrowserVerdict(U, "a")).toBe("ok");
  });

  it("Settings: sign out all other browsers", async () => {
    for (const [i, t] of ["a", "b", "c"].entries()) await sign(t, i);
    await endOtherAdminBrowsers(U, "b");
    expect(await adminBrowserVerdict(U, "a")).toBe("refused");
    expect(await adminBrowserVerdict(U, "c")).toBe("refused");
    expect(await adminBrowserVerdict(U, "b")).toBe("ok");
  });

  it("lists this browser first, with no token in what it shows", async () => {
    await sign("a", 0);
    await sign("b", 1);
    const r = await listAdminBrowsers(U, "a");
    expect(r.ready).toBe(true);
    expect(r.browsers.map((b) => b.current)).toEqual([true, false]);
    expect(JSON.stringify(r)).not.toMatch(/"a"|"b"|[0-9a-f]{64}/);
  });

  it("no admin_settings table: legacy, and the sign-in still works", async () => {
    db.missing.add("admin_settings");
    expect(await sign("a", 0)).toBe("legacy");
    expect(await adminBrowserVerdict(U, "a")).toBe("legacy");
    expect((await listAdminBrowsers(U, "a")).ready).toBe(false);
  });

  it("a real database error is never a pass and never a sign-out: it throws", async () => {
    await sign("a", 0);
    const real = db.from.bind(db);
    db.from = (t: string) => {
      if (t !== "admin_settings") return real(t);
      const q = real(t);
      (q as unknown as { then: unknown }).then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "57014", message: "timeout" } }).then(ok);
      return q;
    };
    await expect(adminBrowserVerdict(U, "a")).rejects.toBeInstanceOf(AdminBrowsersUnavailable);
    expect(await sign("b", 1)).toBe("failed");
  });
});

/** admin_settings writes fail (reads still work). */
function failWrites(kind: "error" | "conflict") {
  const real = db.from.bind(db);
  db.from = (t: string) => {
    const q = real(t);
    if (t !== "admin_settings") return q;
    const anyQ = q as unknown as Record<string, (...a: unknown[]) => unknown> & { then: unknown };
    for (const op of ["update", "insert"]) {
      const orig = anyQ[op].bind(q);
      anyQ[op] = (...a: unknown[]) => {
        orig(...a);
        anyQ.then = (ok: (v: unknown) => unknown) => Promise.resolve(kind === "error" ? { data: null, error: { code: "57014", message: "timeout" } } : { data: [], error: null }).then(ok);
        return q;
      };
    }
    return q;
  };
}

describe("review fixes", () => {
  it("Settings: a sign-out that could not be saved is not reported as done", async () => {
    await sign("a", 0);
    await sign("b", 1);
    failWrites("error");
    expect(await endAdminBrowser(U, browserId({ h: tokenHash("b") }), "a")).toBe(false);
  });

  it("Settings: a sign-out that lost every retry is not reported as done", async () => {
    await sign("a", 0);
    await sign("b", 1);
    failWrites("conflict");
    expect(await endAdminBrowser(U, browserId({ h: tokenHash("b") }), "a")).toBe(false);
    failWrites("error");
  });

  it("sign out all others: says failed when the list could not be saved, legacy when there is no store", async () => {
    await sign("a", 0);
    await sign("b", 1);
    expect(await endOtherAdminBrowsers(U, "a")).toBe("ok");
    failWrites("error");
    expect(await endOtherAdminBrowsers(U, "b")).toBe("failed");
    db.missing.add("admin_settings");
    expect(await endOtherAdminBrowsers(U, "b")).toBe("legacy");
  });

  it("a list left from before a demotion is forgotten at the next student sign-in", async () => {
    await sign("a", 0);
    await forgetAdminBrowsers(U);
    expect(await adminBrowserVerdict(U, "a")).toBe("legacy");
  });

  it("a list that no longer matches the account's last sign-in (demoted, signed in as a student, promoted) starts over", async () => {
    await sign("a", 0);
    await sign("b", 1, "a");
    // While a student, the account signed in with "student-tok" (not on the admin list).
    expect(await sign("new", 2, "student-tok")).toBe("ok");
    expect(await adminBrowserVerdict(U, "a")).toBe("refused");
    expect(await adminBrowserVerdict(U, "b")).toBe("refused");
    expect(await adminBrowserVerdict(U, "new")).toBe("ok");
    expect(await adminBrowserVerdict(U, "student-tok")).toBe("ok");
  });

  it("a normal second sign-in keeps the list (the last sign-in is on it)", async () => {
    await sign("a", 0, null);
    expect(await sign("b", 1, "a")).toBe("ok");
    expect(await adminBrowserVerdict(U, "a")).toBe("ok");
    // After the newest browser logged out the column is empty: nothing is reset.
    expect(await sign("c", 2, null)).toBe("ok");
    expect(await adminBrowserVerdict(U, "a")).toBe("ok");
  });
});
