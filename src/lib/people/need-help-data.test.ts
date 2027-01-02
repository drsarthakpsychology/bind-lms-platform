import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

const h = vi.hoisted(() => ({ db: null as unknown, roster: vi.fn(), hidden: vi.fn(async () => new Set<string>(["robot"])) }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/roster-data", () => ({ loadRoster: h.roster }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: h.hidden }));
vi.mock("@/lib/analytics/activity", () => ({ loadActivity: async () => ({ rows: [] }) }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { loadNeedHelp } from "./need-help-data";

const NOW = Date.parse("2026-12-23T06:00:00Z");
const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const student = (id: string, cohorts: string[], over: Record<string, unknown> = {}) => ({ id, name: id, email: `${id}@x.in`, roll: null, blocked: false, account: "active", createdAt: ago(60), lastSeen: ago(1), cohorts: cohorts.map((c) => ({ id: c, name: c })), ...over });

let db: TestDb;
beforeEach(() => {
  db = makeTestDb({
    cohorts: [{ id: "c1" }, { id: "c2" }, { id: "old", status: "ended" }],
    cohort_members: ["both", "quiet", "late", "gone", "fine"].flatMap((u) => [{ user_id: u, cohort_id: "c1", added_at: ago(60) }, ...(u === "both" ? [{ user_id: u, cohort_id: "c2", added_at: ago(60) }] : [])]).concat([{ user_id: "past", cohort_id: "old", added_at: ago(90) }]),
    assignments: [
      { id: "a1", lesson_id: "l1", due_at: ago(3), is_published: true },
      { id: "a2", lesson_id: "l1", due_at: ago(-3), is_published: true },
    ],
    lessons: [{ id: "l1", course_id: "k", status: null }],
    courses: [{ id: "k", is_published: true }],
    lesson_cohorts: [{ lesson_id: "l1", cohort_id: "c1" }, { lesson_id: "l1", cohort_id: "c2" }],
    submissions: ["quiet", "gone", "fine"].map((u) => ({ assignment_id: "a1", user_id: u })),
  });
  h.db = db;
  h.roster.mockResolvedValue({
    cohorts: db.tables.cohorts.map((c) => ({ id: c.id, name: c.id })),
    rows: [
      student("both", ["c1", "c2"]),
      student("quiet", ["c1"], { lastSeen: ago(9) }),
      student("late", ["c1"]),
      student("gone", ["c1"], { blocked: true, lastSeen: ago(30) }),
      student("fine", ["c1"]),
      student("past", ["old"], { lastSeen: ago(30) }),
      student("robot", ["c1"], { lastSeen: ago(30) }),
    ],
  });
});

describe("students who need help", () => {
  it("lists running batches only, once each, with each reason, and never blocked or hidden people", async () => {
    const r = await loadNeedHelp(NOW);
    expect(r.unchecked).toEqual([]);
    expect(r.students.map((s) => [s.id, s.reasons.map((x) => x.label), s.cohorts])).toEqual([
      ["both", ["1 assignment not sent"], ["c1", "c2"]],
      ["late", ["1 assignment not sent"], ["c1"]],
      ["quiet", ["Not opened for 9 days"], ["c1"]],
    ]);
  });

  it("still answers when the hidden accounts cannot be read", async () => {
    h.hidden.mockRejectedValueOnce(new Error("down"));
    expect((await loadNeedHelp(NOW)).students.map((s) => s.id)).toEqual(expect.arrayContaining(["both", "late", "quiet"]));
  });

  it("flags low attendance against the batch's own rule and OPD days given but not done", async () => {
    db.tables.clinic_opd_settings = [{ cohort_id: "c1", attendance_min: 60, cases_per_visit: 2, late_minutes: 10, seats: {}, holidays: [] }];
    db.tables.clinic_sessions = [{ id: "s1", cohort_ids: ["c1"], date: "2026-12-20", start_time: "09:00:00", end_time: "10:00:00", kind: "class", status: "scheduled", compulsory: true, title: "Class" }];
    db.tables.clinic_attendance = [{ session_id: "s1", user_id: "fine", in_at: "2026-12-20T03:30:00Z", out_at: "2026-12-20T04:30:00Z" }];
    db.tables.clinic_opd_assignments = [{ id: "v1", cohort_id: "c1", user_id: "fine", date: "2026-12-19", batch: "morning", state: "published", kind: "core" }];
    const r = await loadNeedHelp(NOW);
    const of = (id: string) => r.students.find((s) => s.id === id)?.reasons.map((x) => x.label) ?? [];
    expect(of("late")).toContain("Attendance 0%, needs 60%");
    expect(of("fine")).toEqual(["2 OPD cases behind"]);
  });
});
