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
import { loadPoints, myStreak, pointsOfStudents } from "./data";
import { allTime } from "./rules";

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
