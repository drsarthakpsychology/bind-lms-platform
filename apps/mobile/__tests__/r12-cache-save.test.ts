import type { PersistedClient } from "@tanstack/react-query-persist-client";

jest.mock("@/auth", () => ({
  api: { post: async () => ({}), put: async () => ({}), del: async () => ({}), get: async () => ({}), forgetHeld: () => undefined },
  session: { hasTokens: () => true, store: { get: () => ({ phase: "visitor", me: null }), subscribe: () => () => undefined } },
  onSignedOut: () => () => undefined,
  beforeSignOut: () => () => undefined,
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const Q = require("@/api/queries") as typeof import("@/api/queries");
/* eslint-enable @typescript-eslint/no-require-imports */

type Row = { queryKey: unknown[]; queryHash: string; state: { data: unknown; dataUpdatedAt: number; status: string } };
const row = (key: unknown[], data: unknown, at = 1): Row => ({ queryKey: key, queryHash: JSON.stringify(key), state: { data, dataUpdatedAt: at, status: "success" } });
const client = (queries: Row[], mutations: unknown[] = []) => ({ timestamp: 1, buster: "b", clientState: { mutations, queries } }) as unknown as PersistedClient;

function memStorage() {
  const m = new Map<string, string>();
  return {
    m,
    getItem: jest.fn(async (k: string) => m.get(k) ?? null),
    setItem: jest.fn(async (k: string, v: string) => void m.set(k, v)),
    removeItem: jest.fn(async (k: string) => void m.delete(k)),
  };
}
/** An idle that runs only when the test says the app is quiet. */
function manualIdle() {
  const waiting: (() => void)[] = [];
  return {
    idle: (fn: () => void) => {
      waiting.push(fn);
      return () => {
        const i = waiting.indexOf(fn);
        if (i >= 0) waiting.splice(i, 1);
      };
    },
    quiet: () => waiting.splice(0).forEach((f) => f()),
    count: () => waiting.length,
  };
}
const tick = () => new Promise((r) => setImmediate(r));

describe("the text of the saved copy", () => {
  it("is exactly what JSON.stringify gives, with or without remembered text", () => {
    const c = client([row(["home"], { a: 1, s: 'quote " and "data":"x"' }), row(["n"], null), row(["k", 2], 5), row(["s"], "plain"), row(["arr"], [1, { b: 2 }])], [{ mutationKey: ["write"], state: { isPaused: true } }]);
    const memo = Q.createTextMemo();
    expect(Q.serializeCache(c, Q.PERSIST_MAX_CHARS, memo)).toBe(JSON.stringify(c));
    expect(Q.serializeCache(c, Q.PERSIST_MAX_CHARS, memo)).toBe(JSON.stringify(c));
    expect(Q.serializeCache(c)).toBe(JSON.stringify(c));
  });

  it("turns only changed answers into text again", () => {
    const memo = Q.createTextMemo();
    const home = { big: "x".repeat(1000) };
    const course = { big: "y".repeat(1000) };
    Q.serializeCache(client([row(["home"], home, 1), row(["course", "c1"], course, 1)]), Q.PERSIST_MAX_CHARS, memo);
    expect(memo.made()).toBe(2);
    // Same data, same time: reused.
    Q.serializeCache(client([row(["home"], home, 1), row(["course", "c1"], course, 1)]), Q.PERSIST_MAX_CHARS, memo);
    expect(memo.made()).toBe(2);
    // Home changed (new object and new time): only Home again.
    const home2 = { big: "z".repeat(1000) };
    const text = Q.serializeCache(client([row(["home"], home2, 2), row(["course", "c1"], course, 1)]), Q.PERSIST_MAX_CHARS, memo);
    expect(memo.made()).toBe(3);
    expect(text).toContain("zzz");
    expect(text).not.toContain("xxx");
    // Set again with the same object but a new time (setQueryData after an edit in place): written again.
    Q.serializeCache(client([row(["home"], home2, 3), row(["course", "c1"], course, 1)]), Q.PERSIST_MAX_CHARS, memo);
    expect(memo.made()).toBe(4);
  });

  it("still fits under the size Android can read back", () => {
    const memo = Q.createTextMemo();
    const c = client([row(["section", "m1", "s1"], { t: "a".repeat(400) }, 1), row(["home"], { t: "b".repeat(400) }, 0), row(["section", "m1", "s2"], { t: "c".repeat(400) }, 3)]);
    const text = Q.serializeCache(c, 1200, memo);
    expect(text.length).toBeLessThanOrEqual(1200);
    const kept = (JSON.parse(text) as PersistedClient).clientState.queries.map((q) => q.queryKey.join("/"));
    expect(kept).toEqual(expect.arrayContaining(["home", "section/m1/s2"]));
  });

  it("timing: a save after one answer changed costs far less than writing every answer (measured in Node)", () => {
    // About the size the plan names: 300 answers, ~1.4 MB.
    const rows = Array.from({ length: 300 }, (_, i) => row(["section", "m", `s${i}`], { items: Array.from({ length: 20 }, (_, j) => ({ id: `${i}-${j}`, title: "Some section title text", body: "w".repeat(180), done: j % 2 === 0 })) }, i));
    const c = client(rows);
    const memo = Q.createTextMemo();
    // The fastest of several runs on each side: one pause of a busy machine must not decide it.
    const fastest = (n: number, work: (k: number) => void) => Math.min(...Array.from({ length: n }, (_, k) => { const t = performance.now(); work(k); return performance.now() - t; }));
    const full = fastest(12, () => Q.serializeCache(c));
    Q.serializeCache(c, Q.PERSIST_MAX_CHARS, memo);
    const incremental = fastest(12, (k) => {
      rows[0] = row(["section", "m", "s0"], { items: [{ k }] }, 1000 + k);
      Q.serializeCache(client(rows), Q.PERSIST_MAX_CHARS, memo);
    });
    const size = Q.serializeCache(c).length;
    // Printed for the report (before: every answer written each save; after: only the changed one).
    console.log(`[r12 F3] copy ${Math.round(size / 1024)} KB, before ${full.toFixed(1)} ms per save, after ${incremental.toFixed(1)} ms per save`);
    expect(incremental).toBeLessThan(full);
  });
});

describe("the cache saver", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("waits for a quiet moment before writing, and writes the latest copy", async () => {
    const s = memStorage();
    const idle = manualIdle();
    const p = Q.createCachePersister(s, "k", 8000, idle.idle);
    await p.persistClient(client([row(["home"], { v: 1 })]));
    await p.persistClient(client([row(["home"], { v: 2 })]));
    jest.advanceTimersByTime(8000);
    expect(s.setItem).not.toHaveBeenCalled();
    expect(idle.count()).toBe(1);
    // New answers while waiting do not start a second timer.
    await p.persistClient(client([row(["home"], { v: 3 })]));
    jest.advanceTimersByTime(8000);
    expect(idle.count()).toBe(1);
    idle.quiet();
    jest.useRealTimers();
    await tick();
    expect(s.setItem).toHaveBeenCalledTimes(1);
    expect(s.m.get("k")).toContain('"v":3');
  });

  it("writes at once when the app leaves the front, without waiting for quiet", async () => {
    const s = memStorage();
    const idle = manualIdle();
    const p = Q.createCachePersister(s, "k", 8000, idle.idle);
    await p.persistClient(client([row(["home"], { v: 1 })]));
    jest.useRealTimers();
    await p.flush();
    expect(s.m.get("k")).toContain('"v":1');
    expect(idle.count()).toBe(0);
  });

  it("sign-out drops a save waiting for quiet", async () => {
    const s = memStorage();
    const idle = manualIdle();
    const p = Q.createCachePersister(s, "k", 8000, idle.idle);
    await p.persistClient(client([row(["home"], { v: 1 })]));
    jest.advanceTimersByTime(8000);
    expect(idle.count()).toBe(1);
    jest.useRealTimers();
    await p.removeClient();
    idle.quiet();
    await tick();
    expect(s.setItem).not.toHaveBeenCalled();
    expect(s.removeItem).toHaveBeenCalledWith("k");
  });

  it("keeps queued writes waiting for the internet in the saved copy", async () => {
    const s = memStorage();
    const p = Q.createCachePersister(s, "k", 8000, manualIdle().idle);
    const waiting = { mutationKey: ["write"], state: { isPaused: true, variables: { path: "/x" } } };
    await p.persistClient(client([], [waiting]));
    jest.useRealTimers();
    await p.flush();
    const back = await p.restoreClient();
    expect(back?.clientState.mutations).toEqual([waiting]);
  });

  it("leaves admin answers out of a copy read back (a copy written before they were never kept)", async () => {
    const s = memStorage();
    s.m.set("k", JSON.stringify(client([row(["admin", "people3", ""], { email: "a@b.c" }), row(["home"], { v: 1 })], [{ mutationKey: ["write"], state: { isPaused: true } }])));
    const p = Q.createCachePersister(s, "k", 8000, manualIdle().idle, (q) => !Q.NEVER_PERSIST.has(String(q.queryKey[0])));
    const back = await p.restoreClient();
    expect(back?.clientState.queries.map((q) => q.queryKey[0])).toEqual(["home"]);
    expect(back?.clientState.mutations).toHaveLength(1);
  });
});

describe("what is never kept on the phone", () => {
  const keep = Q.persistOptions.dehydrateOptions.shouldDehydrateQuery;
  const ok = (key: unknown[]) => keep({ queryKey: key, state: { status: "success" } });

  it("never keeps admin answers (other people's emails and phone numbers)", () => {
    expect(ok(["admin", "people3", ""])).toBe(false);
    expect(ok(["admin", "students3", "{}"])).toBe(false);
    expect(ok(["admin", "inbox3", ""])).toBe(false);
    expect(ok(["admin", "submissions3", "pending"])).toBe(false);
    expect(ok(["admin", "student-msgs", "s1"])).toBe(false);
    expect(ok(["admin", "clinic", "overview", "", ""])).toBe(false);
  });

  it("still keeps the student's own screens, and still never keeps video or test questions", () => {
    expect(ok(["home"])).toBe(true);
    expect(ok(["course", "c1"])).toBe(true);
    expect(ok(["clinic", "today", "2026-12-13"])).toBe(true);
    expect(ok(["stream", "l1"])).toBe(false);
    expect(ok(["checkpoint", "m", 1])).toBe(false);
  });
});

describe("what may stand on the phone", () => {
  const may = (...queryKey: unknown[]) => Q.persistOptions.dehydrateOptions.shouldDehydrateQuery({ queryKey, state: { status: "success" } });
  it("the student's own day is kept for a day without internet", () => {
    for (const k of ["my-today", "my-opd-day", "reflections", "my-words"]) expect([k, may("next", k, "x")]).toEqual([k, true]);
    expect(may("home")).toBe(true);
  });
  it("no admin answer is, also not one of the new pages", () => {
    for (const k of ["today", "conversations", "student", "crm", "work", "sent", "opd-day", "calendar-link", "a-new-page"]) expect([k, may("next", k, "x")]).toEqual([k, false]);
    expect(may("admin", "students3")).toBe(false);
  });
  it("a copy written before is cleaned when it is read", async () => {
    const s = memStorage();
    await s.setItem("k", JSON.stringify(client([row(["next", "today", ""], 1), row(["next", "my-today", "open-question"], 2)])));
    const keep = (q: { queryKey: readonly unknown[] }) => may(...q.queryKey);
    const c = await Q.createCachePersister(s, "k", 0, (f) => (f(), () => undefined), keep).restoreClient();
    expect(c!.clientState.queries.map((q) => q.queryKey)).toEqual([["next", "my-today", "open-question"]]);
  });
});
