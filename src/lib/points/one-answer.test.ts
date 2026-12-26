import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown, state: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: (f: unknown) => f }));
vi.mock("next/cache", () => ({ unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenPeople: new Set<string>(), hiddenCohorts: new Set<string>(), startsOn: new Map() }) }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadBoardHiddenIds: async () => new Set<string>(), loadHiddenIds: async () => new Set<string>() }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));
vi.mock("@/lib/learn/store", () => ({ loadLearnState: async () => h.state }));

import { emptyState } from "@/lib/learn/engine";
import { parseAdminQuery } from "@/lib/standing/admin-board";
import { loadAdminBoard } from "@/lib/standing/admin-board-data";
import { loadPoints, myStreak, pointsOfStudents, readMyDays } from "./data";
import { allTime, daysOf } from "./rules";

const at = (day: string) => new Date(`${day}T10:00:00+05:30`).toISOString();
beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-23T12:00:00+05:30"), toFake: ["Date"] });
  const s = emptyState();
  // Many study points of the old kind, and a study day: neither may show as the student's points.
  h.state = { ...s, xp: 2340, history: { "2026-12-22": 40 } };
  h.db = makeTestDb({
    profiles: [{ id: "a", name: "Asha Rao", email: "a@x.in", role: "student" }, { id: "b", name: "Ravi K", email: "b@x.in", role: "student" }],
    cohorts: [{ id: "c", name: "Two" }],
    cohort_members: [{ cohort_id: "c", user_id: "a" }, { cohort_id: "c", user_id: "b" }],
    item_stats: [], prep_answers: [], daily_case_results: [], clinic_case_papers: [], clinic_case_records: [], clinic_case_logs: [], weekly_points: [],
    answer_history: [{ user_id: "a", tool: "blitz", item: "q1", seen_count: 1, last_correct: true, last_seen_at: at("2026-12-23") }],
    learn_progress: [{ user_id: "a", history: { "2026-12-22": 40 } }],
    clinic_sessions: [{ id: "s", date: "2026-12-21", status: "scheduled" }],
    clinic_attendance: [{ id: "x", session_id: "s", user_id: "a", in_at: at("2026-12-21") }],
  });
});
afterEach(() => void vi.useRealTimers());

describe("points and days in a row: the admin sees what the student sees", () => {
  it("same week, same total, same streak; an OPD day counts for both", async () => {
    const p = await loadPoints();
    const student = { week: p.weeks.get(p.week)?.get("a")?.total ?? 0, all: allTime(p.weeks, "a"), streak: (await myStreak("a", h.state as never)).days };
    expect(student.week).toBeGreaterThan(0);
    expect(student.streak).toBe(3);
    expect((await pointsOfStudents())("a", h.state as never)).toEqual(student);
  });

  it("the admin board ranks by the same points, on the Games address installed apps still ask for too", async () => {
    const p = await loadPoints();
    const mine = p.weeks.get(p.week)!.get("a")!.total;
    for (const b of ["league", "quiz"] as const) expect((await loadAdminBoard(b, parseAdminQuery({}))).rows[0]).toMatchObject({ key: expect.any(String), points: mine });
  });
});

describe("a student's own days, read for them alone", () => {
  const db = () => h.db as ReturnType<typeof makeTestDb>;
  const add = (t: string, ...rows: Record<string, unknown>[]) => void db().tables[t]!.push(...rows);
  const kept = (week: string, user_id: string, day_mask: number) => ({ week, user_id, questions: 0, days: 0, cases: 0, attendance: 0, total: 0, day_mask });
  const half = (id: number, user_id: string, day: string, ...k: string[]) => ({ id, user_id, mode: "daily", day, status: "playing", log: k.map((x) => ({ k: x, extra: 1 })) });
  const everything = () => {
    add("answer_history", { user_id: "a", tool: "testing", item: "x", seen_count: 1, last_correct: null, last_seen_at: at("2026-12-15"), first_at: at("2026-12-14") }, { user_id: "a", tool: "p:ward", item: "run", seen_count: 1, last_seen_at: at("2026-12-16") }, { user_id: "b", tool: "blitz", item: "q", seen_count: 1, last_correct: true, last_seen_at: at("2026-12-17") });
    add("prep_answers", { user_id: "a", item: "p", right_n: 0, wrong_n: 2, last_at: at("2026-12-18") }, { user_id: "a", item: "saved", right_n: 0, wrong_n: 0, last_at: at("2026-12-19") });
    add("daily_case_results", { id: 1, user_id: "a", mode: "daily", day: "2026-12-16", status: "lost" }, half(2, "a", "2026-12-17", "risk"), half(3, "a", "2026-12-20", "risk", "ddx"), half(4, "b", "2026-12-19", "ddx"), half(5, "a", "2026-12-08", "ddx"));
    add("clinic_sessions", { id: "off", date: "2026-12-19", status: "cancelled" }, { id: "old", date: "2026-12-09", status: "scheduled" });
    add("clinic_attendance", { id: "y", session_id: "off", user_id: "a", in_at: at("2026-12-19") }, { id: "z", session_id: "old", user_id: "a", in_at: at("2026-12-09") }, { id: "n", session_id: "s", user_id: "b", in_at: null });
  };
  const same = async () => {
    const mine = [...(await readMyDays("a"))].sort();
    expect(mine).toEqual([...daysOf((await loadPoints()).weeks, "a")].sort());
    return mine;
  };

  it("are the days of the count of everyone: with older weeks kept, with nothing kept, and after the keeping was off for a while", async () => {
    everything();
    const recent = ["2026-12-15", "2026-12-16", "2026-12-18", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
    expect(await same()).toEqual(["2026-12-08", "2026-12-09", ...recent]);
    // Closed weeks: only what was kept. Last week's kept row gives way to the records.
    add("weekly_points", kept("2026-12-07", "a", 0b1), kept("2026-12-14", "a", 0b1111111), kept("2026-12-07", "b", 0b100));
    expect(await same()).toEqual(["2026-12-07", ...recent]);
    db().tables.weekly_points = [kept("2026-11-30", "a", 0b1), kept("2026-12-07", "b", 0b100)];
    expect(await same()).toEqual(["2026-11-30", "2026-12-08", "2026-12-09", ...recent]);
  });

  it("a half done daily case holds the streak: risk and a first diagnosis is that day done, risk alone is not", async () => {
    const t = db().tables;
    t.answer_history = []; t.clinic_attendance = []; t.learn_progress = [];
    add("daily_case_results", half(1, "a", "2026-12-23", "risk", "ddx"), half(2, "a", "2026-12-22", "risk", "ddx"), { id: 3, user_id: "a", mode: "daily", day: "2026-12-21", status: "solved" });
    expect((await myStreak("a")).days).toBe(3);
    t.daily_case_results = [half(1, "a", "2026-12-23", "risk")];
    expect((await myStreak("a")).days).toBe(0);
  });

  it("reads this student's rows only, and never how hard the questions are", async () => {
    everything();
    const read = vi.spyOn(db(), "from");
    const mine = await readMyDays("a");
    const tables = read.mock.calls.map((c) => c[0]);
    read.mockRestore();
    for (const t of ["item_stats", "clinic_case_papers", "clinic_case_logs"]) expect(tables).not.toContain(t);
    expect(mine.has("2026-12-17")).toBe(false);
  });

  it("when they cannot be read, the count of everyone stands in, so the streak does not drop", async () => {
    expect((await myStreak("a", h.state as never, Promise.resolve(null))).days).toBe(3);
  });

  it("when they are late, the last good count stands in", async () => {
    await loadPoints();
    expect((await myStreak("a", h.state as never, new Promise(() => undefined))).days).toBe(3);
  });

  it("when they are late and this server has counted nothing yet, the count of everyone is asked before giving up", async () => {
    vi.resetModules();
    const fresh = await import("./data");
    expect((await fresh.myStreak("a", h.state as never, new Promise(() => undefined))).days).toBe(3);
  });
});
