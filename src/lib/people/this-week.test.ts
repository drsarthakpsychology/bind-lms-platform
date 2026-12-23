import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown, roster: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/roster-data", () => ({ loadRoster: h.roster }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => new Set<string>() }));
vi.mock("@/lib/analytics/activity", () => ({ loadActivity: async () => ({ rows: [] }) }));
vi.mock("@/lib/doubts/data", () => ({ unansweredDoubtCount: async () => 2 }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { loadThisWeek } from "./this-week";

/** Thursday 24 Dec 2026, noon in India. */
const NOW = Date.parse("2026-12-24T06:30:00Z");
const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const person = (id: string, name: string) => ({ id, name, email: `${id}@x.in`, roll: null, blocked: false, account: "active", createdAt: ago(60), lastSeen: ago(1), cohorts: [{ id: "c1", name: "c1" }] });
const cls = (id: string, date: string) => ({ id, cohort_ids: ["c1"], date, start_time: "09:00:00", end_time: "10:00:00", kind: "class", status: "scheduled", compulsory: true, title: "Class" });
const opd = (id: string, date: string) => ({ ...cls(id, date), kind: "opd_morning", compulsory: false, title: "OPD" });
const came = (session: string, user: string, yes = true) => ({ id: `${session}-${user}`, session_id: session, user_id: user, in_at: yes ? "2026-12-22T03:30:00Z" : null, out_at: yes ? "2026-12-22T04:30:00Z" : null, in_method: "manual", out_method: "manual", note: null, marked_by: null });
const day = (id: string, user: string, date: string) => ({ id, cohort_id: "c1", user_id: user, date, batch: "morning", state: "published" });

let db: TestDb;
beforeEach(() => {
  db = makeTestDb({
    cohorts: [{ id: "c1" }],
    cohort_members: [{ user_id: "a", cohort_id: "c1", added_at: ago(60) }, { user_id: "b", cohort_id: "c1", added_at: ago(60) }],
    clinic_opd_settings: [{ cohort_id: "c1", cases_per_visit: 2, late_minutes: 10, seats: {}, holidays: [] }],
    clinic_sessions: [cls("k1", "2026-12-22"), cls("k0", "2026-12-15"), opd("o1", "2026-12-21"), opd("o2", "2026-12-23"), cls("k9", "2026-12-26")],
    clinic_attendance: [came("k1", "a"), came("k0", "a"), came("k0", "b"), came("o1", "a"), came("o1", "b", false)],
    clinic_opd_assignments: [day("v1", "a", "2026-12-21"), day("v2", "b", "2026-12-21"), day("v3", "a", "2026-12-23")],
    clinic_case_logs: [{ id: "l1", assignment_id: "v1", user_id: "a", cohort_id: "c1", date: "2026-12-21", cases: 3, absent: false }],
    assignments: [{ id: "t1", lesson_id: "l", due_at: "2026-12-22T12:00:00Z", is_published: true }, { id: "t9", lesson_id: "l", due_at: "2026-12-26T12:00:00Z", is_published: true }],
    lessons: [{ id: "l", course_id: "k", status: null }],
    courses: [{ id: "k", is_published: true }],
    lesson_cohorts: [{ lesson_id: "l", cohort_id: "c1" }],
    submissions: [{ assignment_id: "t1", user_id: "a" }],
  });
  h.db = db;
  h.roster.mockResolvedValue({ cohorts: [{ id: "c1", name: "c1" }], rows: [person("a", "Asha"), person("b", "Bela")] });
});

describe("this week", () => {
  it("six lines with the names behind them; nothing still to come or not marked is counted", async () => {
    const r = await loadThisWeek(0, NOW);
    expect([r.from, r.to, r.failed]).toEqual(["2026-12-21", "2026-12-27", []]);
    const line = (k: string) => r.lines.find((x) => x.key === k)!;
    expect(r.lines.map((x) => x.key)).toEqual(["class", "opd", "cases", "work", "help", "waiting"]);
    expect(line("class")).toMatchObject({ value: "50%", was: "Week before: 100%", people: [{ name: "Bela", note: "Missed 1 class" }] });
    expect(line("opd")).toMatchObject({ value: "1 of 2", people: [{ name: "Asha", note: "Not approved yet" }, { name: "Bela", note: "Absent" }] });
    expect(line("cases")).toMatchObject({ value: "3", people: [{ name: "Asha", note: "3 cases" }] });
    expect(line("work")).toMatchObject({ value: "1 of 2", people: [{ name: "Bela", note: "1 not sent" }] });
    expect(line("waiting").value).toBe("3"); // two doubts and one OPD day to mark
  });

  it("an earlier week has only what happened in it", async () => {
    const r = await loadThisWeek(1, NOW);
    expect(r.from).toBe("2026-12-14");
    expect(r.lines.map((x) => [x.key, x.value])).toEqual([["class", "100%"], ["opd", "None yet"], ["cases", "0"], ["work", "None due"]]);
  });
});
