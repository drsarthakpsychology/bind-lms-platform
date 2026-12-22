import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildEngineInput, type OpdBundle, type OpdSettingsRow, type OpdStudentRow } from "./opd-store";
import { countsTogether, extraRefusal, slotHasRoom, studentInterest, usedOf } from "./extras";

const C = "11111111-1111-1111-1111-111111111111";
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
// Mon 4 Jan 2027, 10:00 India time.
const NOW = Date.parse("2027-01-04T04:30:00Z");

describe("extra days: pure rules", () => {
  it("counts together by default, separate only when switched off", () => {
    expect(countsTogether(undefined)).toBe(true);
    expect(countsTogether(null)).toBe(true);
    expect(countsTogether(true)).toBe(true);
    expect(countsTogether(false)).toBe(false);
  });

  it("a slot has room when used is below capacity", () => {
    expect(slotHasRoom(7, 0)).toBe(true);
    expect(slotHasRoom(7, 6)).toBe(true);
    expect(slotHasRoom(7, 7)).toBe(false);
  });

  it("counts only the same date and time of day", () => {
    const allocations = [
      { date: "2027-01-10", batch: "morning" as const },
      { date: "2027-01-10", batch: "morning" as const },
      { date: "2027-01-10", batch: "evening" as const },
    ];
    expect(usedOf({ date: "2027-01-10", batch: "morning" }, allocations)).toBe(2);
    expect(usedOf({ date: "2027-01-10", batch: "evening" }, allocations)).toBe(1);
    expect(usedOf({ date: "2027-01-11", batch: "morning" }, allocations)).toBe(0);
  });

  it("interest: interested, then withdrawn; a decided row never changes", () => {
    expect(studentInterest(null, true)).toBe("interested");
    expect(studentInterest("interested", true)).toBe("interested");
    expect(studentInterest("interested", false)).toBe("withdrawn");
    expect(studentInterest("accepted", false)).toBeNull();
    expect(studentInterest("declined", false)).toBeNull();
    expect(studentInterest("withdrawn", true)).toBe("interested");
  });

  it("allocation refusals, in the database function's order", () => {
    const ok = { today: "2027-01-04", date: "2027-01-11", member: true, active: true, awayDates: new Set<string>(), holidays: new Set<string>(), hasDay: false, hasSlot: true, room: true };
    expect(extraRefusal(ok)).toBeNull();
    expect(extraRefusal({ ...ok, member: false })).toBe("not_member");
    expect(extraRefusal({ ...ok, active: false })).toBe("not_active");
    expect(extraRefusal({ ...ok, date: "2027-01-03" })).toBe("past");
    expect(extraRefusal({ ...ok, holidays: new Set(["2027-01-11"]) })).toBe("holiday");
    expect(extraRefusal({ ...ok, awayDates: new Set(["2027-01-11"]) })).toBe("away");
    expect(extraRefusal({ ...ok, hasDay: true })).toBe("conflict");
    expect(extraRefusal({ ...ok, hasSlot: false })).toBe("no_slot");
    expect(extraRefusal({ ...ok, room: false })).toBe("full");
    // Sunday 2027-01-10 is a Sunday.
    expect(extraRefusal({ ...ok, date: "2027-01-10" })).toBe("sunday");
  });
});

describe("extra days: count together or stay separate", () => {
  const settings: OpdSettingsRow = {
    cohort_id: C,
    seats: { "1": { morning: 2, evening: 1 }, "2": { morning: 2 } },
    start_date: "2027-01-04",
    end_date: "2027-02-27",
    holidays: [],
    engine_mode: "auto",
    hold_days: 2,
    notice_days: 2,
    change_budget: 2,
    min_gain_days: 2,
    max_per_week: 6,
    bump: "high_only",
    expected_cases_per_visit: "2.00",
    engine_seed: "1",
    plan_version: 0,
    dirty_at: null,
    last_applied_hash: null,
  };
  const profile = (user_id: string, over: Partial<OpdStudentRow> = {}): OpdStudentRow => ({
    user_id,
    status: "active",
    duration_key: "1m",
    duration_weeks: null,
    shift: "morning",
    start_override: null,
    end_override: null,
    ...over,
  });
  const bundle = (over: Partial<OpdBundle> = {}): OpdBundle => ({
    cohortId: C,
    settings,
    startRules: [],
    members: [
      { user_id: A, added_at: "2026-12-01T00:00:00Z" },
      { user_id: B, added_at: "2026-12-01T00:00:00Z" },
    ],
    profiles: [profile(A, { extra_cases_count: false }), profile(B)],
    staff: [],
    away: [],
    leave: {},
    quotas: [
      { user_id: A, base: 4, extras: 0 },
      { user_id: B, base: 4, extras: 0 },
    ],
    assignments: [
      { id: "reg-a", user_id: A, date: "2027-01-12", batch: "morning", origin: "engine", pinned: false },
      { id: "extra-a", user_id: A, date: "2027-01-14", batch: "morning", origin: "admin", pinned: true, kind: "extra", extra_id: "e1" },
      { id: "extra-b", user_id: B, date: "2027-01-14", batch: "morning", origin: "admin", pinned: true, kind: "extra", extra_id: "e1" },
    ],
    logs: [
      { assignment_id: "extra-a", user_id: A, cases: 2, absent: false },
      { assignment_id: "extra-b", user_id: B, cases: 2, absent: false },
    ],
    records: [
      { user_id: A, source: "opd", completion: "completed", assignment_id: "extra-a" },
      { user_id: B, source: "opd", completion: "completed", assignment_id: "extra-b" },
    ],
    attended: new Set(),
    events: [],
    cancelled: [],
    teams: {},
    ...over,
  });

  it("a student switched to separate keeps extra cases out of done; the default counts them", () => {
    const input = buildEngineInput(bundle(), NOW);
    const a = input.students.find((s) => s.userId === A)!;
    const b = input.students.find((s) => s.userId === B)!;
    // A's extra case stays separate: done 0 and no per-visit estimate from the extra visit.
    expect(a.done).toBe(0);
    expect(a.expectedCasesPerVisit).toBeNull();
    // B counts together: the extra case and visit count into done and the per-visit average.
    expect(b.done).toBe(1);
    expect(b.expectedCasesPerVisit).toBe(1);
  });

  it("an extra day is still in the planner's current days before loadCohort filters it", () => {
    const input = buildEngineInput(bundle(), NOW);
    expect(input.current.map((d) => d.id)).toContain("extra-a");
  });
});
