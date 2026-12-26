import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ db: null as unknown }));
// The shared cache as Next runs it: a stale copy is given at once and refreshed behind; a failed refresh keeps it.
const shop = vi.hoisted(() => ({ kept: new Map<string, unknown>(), stale: false, work: [] as Promise<unknown>[], errors: 0 }));
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...a: string[]) => Promise<unknown>, key: string[]) => async (...a: string[]) => {
    const k = [...key, ...a].join();
    const run = () => fn(...a).then((v) => (shop.kept.set(k, v), v));
    if (!shop.kept.has(k)) return run();
    const old = shop.kept.get(k);
    if (shop.stale) shop.work.push(run().catch(() => void shop.errors++));
    return old;
  },
}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));

import { joinPoints, loadPoints, readClosed, readPoints, readRecent, steady } from "./data";
import { keepWeeklyPoints } from "./keep";

const NOW = new Date("2026-12-23T12:00:00+05:30"); // Wednesday
const W = "2026-12-21";
const LAST = "2026-12-14";
type Admin = Parameters<typeof readPoints>[0];
const at = (day: string, time = "10:00") => new Date(`${day}T${time}:00+05:30`).toISOString();
const answer = (o: Record<string, unknown>) => ({ user_id: "a", tool: "blitz", item: "q1", seen_count: 1, last_correct: true, last_seen_at: at("2026-12-22"), ...o });

let t: Record<string, Record<string, unknown>[]>;
beforeEach(() => {
  t = { profiles: [{ id: "a" }, { id: "b" }], item_stats: [{ item: "blitz:hard1", b: 1.2, n: 0 }, { item: "prep:p1", b: 1, n: 0 }], answer_history: [], prep_answers: [], daily_case_results: [], learn_progress: [], clinic_sessions: [], clinic_attendance: [], clinic_case_papers: [], clinic_case_records: [], clinic_case_logs: [], weekly_points: [] };
});
const read = async (missing: string[] = []) => {
  const db = makeTestDb(t, missing);
  h.db = db;
  return { db, p: await readPoints(db as unknown as Admin, NOW) };
};
const of = (p: Awaited<ReturnType<typeof readPoints>>, w = W, u = "a") => p.weeks.get(w)?.get(u);

describe("points from saved records", () => {
  it("a right first answer counts by how hard the question is; wrong ones and repeats do not", async () => {
    t.answer_history = [answer({}), answer({ item: "hard1" }), answer({ item: "q2", last_correct: false }), answer({ item: "q3", seen_count: 4 }), answer({ tool: "p:ward", item: "run" }), answer({ tool: "testing", item: "x" })];
    t.prep_answers = [
      { user_id: "a", item: "p1", last_at: at("2026-12-22"), right_n: 1, wrong_n: 0 },
      { user_id: "a", item: "p2", last_at: at("2026-12-22"), right_n: 5, wrong_n: 0 },
      { user_id: "a", item: "p3", last_at: at("2026-12-22"), right_n: 0, wrong_n: 0 },
    ];
    expect(of((await read()).p)).toMatchObject({ questions: 1 + 4 + 4, days: 5 });
  });

  it("with the first answer kept, answering an old question again this week earns nothing, and it stays in its own week", async () => {
    t.answer_history = [
      answer({ item: "old", seen_count: 3, first_at: at("2026-12-01"), first_ok: true }),
      answer({ item: "mine", seen_count: 3, first_at: at("2026-12-21"), first_ok: true }),
      answer({ item: "fixed", seen_count: 2, first_at: at("2026-12-21"), first_ok: false }),
      answer({ item: "unknown", seen_count: 9, first_at: null, first_ok: null }),
    ];
    const p = (await read()).p;
    expect(of(p)!.questions).toBe(1);
  });

  it("the week turns at midnight in India, not in London", async () => {
    t.answer_history = [answer({ item: "sun", last_seen_at: at("2026-12-20", "23:59") }), answer({ item: "mon", last_seen_at: at("2026-12-21", "00:00") })];
    const p = (await read()).p;
    expect(of(p, LAST)!.questions).toBe(1);
    expect(of(p, W)!.questions).toBe(1);
  });

  it("a class or an OPD day is attendance and a day, once a day however many sessions; absent and future rows are not", async () => {
    t.clinic_sessions = [{ id: "s1", date: "2026-12-22", status: "scheduled" }, { id: "s2", date: "2026-12-22", status: "scheduled" }, { id: "s3", date: "2026-12-26", status: "scheduled" }, { id: "s4", date: "2026-12-21", status: "cancelled" }];
    t.clinic_attendance = [
      ...["s1", "s2", "s3", "s4"].map((s, i) => ({ id: `x${i}`, session_id: s, user_id: "a", in_at: at("2026-12-22") })),
      { id: "y", session_id: "s1", user_id: "b", in_at: null },
    ];
    const p = (await read()).p;
    expect(of(p)).toMatchObject({ attendance: 10, days: 5, mask: 0b10 });
    expect(of(p, W, "b")).toBeUndefined();
  });

  it("OPD cases count when the admin accepted them, in the week of the yes, and not when only the student wrote a number", async () => {
    t.clinic_case_records = [{ id: "r1", assignment_id: "v1" }];
    t.clinic_case_papers = [{ id: "p1", case_id: "r1", status: "approved", reviewed_at: at("2026-12-22") }];
    t.clinic_case_logs = [
      { id: "l1", assignment_id: "v1", user_id: "a", cases: 2, absent: false, source: "student", created_at: at("2026-12-22") },
      { id: "l2", assignment_id: "v2", user_id: "b", cases: 9, absent: false, source: "student", created_at: at("2026-12-22") },
    ];
    const p = (await read()).p;
    expect(of(p)).toMatchObject({ cases: 20, days: 0 });
    expect(of(p, W, "b")).toBeUndefined();
  });

  it("the daily case solved is a hard one; lost it still makes a day; study days come from the learn log", async () => {
    t.daily_case_results = [{ id: 1, user_id: "a", mode: "daily", day: "2026-12-22", status: "solved" }, { id: 2, user_id: "b", mode: "daily", day: "2026-12-22", status: "lost" }, { id: 3, user_id: "b", mode: "daily", day: "2026-12-23", status: "playing" }];
    t.learn_progress = [{ user_id: "b", history: { "2026-12-21": 20, "2026-12-23": 0 } }];
    const p = (await read()).p;
    expect(of(p)).toMatchObject({ questions: 4, days: 5 });
    expect(of(p, W, "b")).toMatchObject({ questions: 0, days: 10, mask: 0b11 });
  });
});

describe("kept weeks", () => {
  const kept = (week: string, total: number, user = "a") => ({ week, user_id: user, questions: total, days: 0, cases: 0, attendance: 0, total, day_mask: 0 });
  it("works before the database step: everything is counted from the records", async () => {
    t.answer_history = [answer({ last_seen_at: at("2026-11-10") })];
    const { p, db } = await read(["weekly_points"]);
    expect(p.ready).toBe(false);
    expect(of(p, "2026-11-09")!.total).toBe(6);
    expect(await keepWeeklyPoints(db as unknown as Admin & object, NOW)).toMatchObject({ ok: false, rows: 0 });
  });

  it("older weeks come from the kept totals; this week and last week are counted again", async () => {
    t.weekly_points = [kept("2026-12-07", 77), kept(LAST, 50), kept(W, 99)];
    t.answer_history = [answer({ last_seen_at: at("2026-12-08") }), answer({ item: "q9" })];
    const { p } = await read();
    expect(p.from).toBe(LAST);
    expect(of(p, "2026-12-07")!.total).toBe(77);
    expect(of(p, LAST)).toBeUndefined();
    expect(of(p)!.total).toBe(6);
  });

  it("keeps the totals once a person a week, and clears one whose points were taken back", async () => {
    t.weekly_points = [kept(LAST, 50, "b")];
    t.answer_history = [answer({}), answer({ user_id: "gone" })];
    const db = makeTestDb(t) as TestDb;
    expect(await keepWeeklyPoints(db as unknown as Admin & object, NOW)).toEqual({ ok: true, rows: 2 });
    await keepWeeklyPoints(db as unknown as Admin & object, NOW);
    expect(db.tables.weekly_points.map((r) => [r.week, r.user_id, r.total]).sort()).toEqual([[LAST, "b", 0], [W, "a", 6]]);
  });

  it("a read that did not finish is an error, never half a count", async () => {
    const db = makeTestDb(t);
    const broken = { from: (x: string) => (x === "prep_answers" ? new Proxy({}, { get: (_t, k, me) => (k === "then" ? (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { message: "TypeError: fetch failed" } }).then(ok) : () => me) }) : db.from(x)) };
    await expect(readPoints(broken as unknown as Admin, NOW)).rejects.toMatchObject({ name: "PointsReadError" });
  });
});

describe("the shared count in two parts", () => {
  const mixed = () => {
    t.item_stats.push({ item: "blitz:mid", b: 0, n: 9 }, { item: "blitz:new", b: 0, n: 0 }, { item: "blitz:few", b: 2, n: 3 });
    t.answer_history = [
      answer({ item: "hard1", last_seen_at: at("2026-11-10") }),
      answer({ item: "mid", last_seen_at: at("2026-12-21", "23:59") }),
      answer({ item: "new", last_seen_at: at("2026-12-22", "00:00") }),
      answer({ item: "few", last_seen_at: at("2026-12-23") }),
      answer({ item: "again", last_seen_at: at("2026-12-23"), seen_count: 3 }),
    ];
    t.prep_answers = [{ user_id: "b", item: "p1", last_at: at("2026-12-15"), right_n: 1, wrong_n: 0 }];
    t.daily_case_results = [{ id: 1, user_id: "a", mode: "daily", day: "2026-12-21", status: "solved" }, { id: 2, user_id: "b", mode: "daily", day: "2026-12-23", status: "lost" }];
    t.learn_progress = [{ user_id: "b", history: { "2026-12-14": 20 } }];
    t.clinic_sessions = [{ id: "s1", date: "2026-12-16", status: "scheduled" }];
    t.clinic_attendance = [{ id: "x", session_id: "s1", user_id: "a", in_at: at("2026-12-16") }];
  };
  const parts = async (db: TestDb, closedAt = NOW) => {
    const closed = JSON.parse(JSON.stringify(await readClosed(db as unknown as Admin, closedAt)));
    return joinPoints(closed, JSON.parse(JSON.stringify(await readRecent(closed.from, closed.to, db as unknown as Admin, NOW))), NOW);
  };

  it("gives the same points as one full count, with an older closed part too, and with kept weeks", async () => {
    mixed();
    const db = makeTestDb(t, ["weekly_points"]);
    const whole = await readPoints(db as unknown as Admin, NOW);
    expect(of(whole)).toMatchObject({ questions: 4 + 2 + 1 + 1, days: 15 });
    const flat = (p: typeof whole) => [...p.weeks].map(([w, m]) => [w, [...m].sort()]).sort();
    expect(flat(await parts(db))).toEqual(flat(whole));
    expect(flat(await parts(db, new Date("2026-12-20T12:00:00+05:30")))).toEqual(flat(whole));
    t.weekly_points = [{ week: "2026-12-07", user_id: "a", questions: 7, days: 0, cases: 0, attendance: 0, total: 7, day_mask: 0 }];
    const kept = makeTestDb(t);
    expect(flat(await parts(kept))).toEqual(flat(await readPoints(kept as unknown as Admin, NOW)));
  });

  it("a fresh count reads the two parts side by side, once each, and a kept closed part is still used", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    try {
      mixed();
      const db = makeTestDb(t);
      let open: () => void = () => undefined;
      const gate = new Promise<void>((r) => (open = r));
      const seen: string[] = [];
      // The closed part's own answers wait; the recent part's short lists must start all the same.
      h.db = {
        from: (x: string) => {
          seen.push(x);
          const q = db.from(x);
          if (x !== "item_stats") return q;
          const held: unknown = new Proxy(q, { get: (o, k) => (k === "then" ? (ok: never, bad: never) => gate.then(() => o).then(ok, bad) : (...a: unknown[]) => ((o as unknown as Record<string | symbol, (...a: unknown[]) => unknown>)[k]!(...a), held)) });
          return held;
        },
      };
      const work = loadPoints();
      await vi.waitFor(() => expect(seen).toContain("clinic_sessions"));
      open();
      const flat = (p: Awaited<typeof work>) => [...p.weeks].map(([w, m]) => [w, [...m].sort()]).sort();
      const whole = flat(await readPoints(db as unknown as Admin, NOW));
      expect(flat(await work)).toEqual(whole);
      expect(seen.filter((x) => x === "clinic_sessions")).toHaveLength(1);
      expect(seen.filter((x) => x === "weekly_points")).toHaveLength(1);
      seen.length = 0;
      expect(flat(await loadPoints())).toEqual(whole);
      // Only the switch is looked at (kept for a few seconds outside tests).
      expect(seen.filter((x) => x !== "admin_settings")).toEqual([]);
    } finally {
      vi.useRealTimers();
      shop.kept.clear();
    }
  });

  it("a refresh that fails keeps the old numbers with one warning, and with none to show it rests before asking again", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let fail = false;
    let asked = 0;
    const boom = Object.assign(new Error("points: the answers read failed"), { name: "PointsReadError" });
    const read = async () => {
      asked++;
      await new Promise((r) => setTimeout(r, 1));
      if (fail) throw boom;
      return asked;
    };
    const get = steady("t1", 1, read);
    expect(await get()).toBe(1);
    fail = shop.stale = true;
    expect(await get()).toBe(1);
    await Promise.all(shop.work);
    shop.stale = false;
    expect(await get()).toBe(1);
    expect([asked, shop.errors, warn.mock.calls.length]).toEqual([2, 0, 1]);

    const empty = steady("t2", 1, read);
    for (let i = 0; i < 5; i++) await expect(empty()).rejects.toBe(boom);
    expect(asked).toBe(3);
    warn.mockRestore();
  });
});
