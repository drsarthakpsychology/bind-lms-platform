import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { addDays, weekday } from "../time";
import { blockedDates, approvedDates, type RangeRow } from "./away-ranges";
import { checkPlan } from "./check";
import { nextInput, planOpd } from "./plan";
import { RULES, day, pileUpCohort, randomCohort, sessionsFor, student } from "./testkit";
import type { EngineInput, EngineOutput, PlannedDay } from "./types";

/**
 * Owner rule (20 Dec): the planner only picks from students who can come that
 * day. A student is never given a day on a date they said they cannot come:
 * their own dates away, admin blocks, approved stretches of days away (and
 * stretches still waiting for the admin), approved leave, holidays, cancelled
 * sessions, or a time of day they did not choose.
 *
 * Days an admin pinned or added by hand, and days already logged or attended,
 * are never touched by the planner (the admin decides those).
 */

type Bad = { seed: number; userId: string; date: string; batch: string; why: string };

/** Every day of the plan that breaks the student's availability. */
function availabilityBreaks(input: EngineInput, out: EngineOutput, seed: number): Bad[] {
  const students = new Map(input.students.map((s) => [s.userId, s]));
  const cannotPlan = new Set(out.cannotPlan.map((c) => c.userId));
  const holidays = new Set(input.holidays ?? []);
  const cancelled = new Set((input.cancelled ?? []).map((c) => `${c.date}|${c.batch}`));
  const sessions = new Map(input.sessions.map((s) => [`${s.date}|${s.batch}`, s]));
  const holdEnd = addDays(input.today, Math.max(0, Math.floor(input.rules.holdDays)));
  const bad: Bad[] = [];
  const flag = (d: PlannedDay, why: string) => bad.push({ seed, userId: d.userId, date: d.date, batch: d.batch, why });
  for (const d of out.schedule) {
    const s = students.get(d.userId);
    // Someone the planner does not know, or cannot plan: their days are left exactly as they are.
    if (!s || cannotPlan.has(d.userId)) continue;
    // Pinned, admin, logged or attended: never touched by the planner.
    if (d.state === "kept" && (d.pinned || d.used)) continue;
    const sess = sessions.get(`${d.date}|${d.batch}`);
    if (s.away.includes(d.date)) flag(d, "away");
    if ((s.leave ?? []).includes(d.date)) flag(d, "leave");
    if (holidays.has(d.date)) flag(d, "holiday");
    if (cancelled.has(`${d.date}|${d.batch}`)) flag(d, "cancelled");
    if (!sess || !sess.open || weekday(d.date) === 0) flag(d, "no session");
    if (d.state !== "kept") {
      // A new or moved day: always in the time of day the student chose, and they must be active.
      if (s.shift !== "both" && s.shift !== d.batch) flag(d, "time of day");
      if (s.status !== "active") flag(d, `status ${s.status}`);
      if (d.date < s.startDate) flag(d, "before start");
    } else if (d.date > holdEnd && s.shift !== "both" && s.shift !== d.batch && s.status !== "needs_details") {
      // A kept day in the wrong time of day is only left inside the hold window (and reported to the admin).
      // A student whose details are not complete keeps their earlier days as they are (only dates they
      // cannot come are taken off); they get no new day until the details are complete.
      flag(d, "time of day (kept outside the hold window)");
    }
    const last = [s.endDate, input.rules.cohortEnd].filter((x): x is string => !!x).sort()[0];
    if (last && d.date > last) flag(d, "after last date");
  }
  return bad;
}

describe("availability guarantee: the planner never gives a day a student cannot come", () => {
  for (const [label, gen, seeds] of [
    ["random cohorts", (s: number) => randomCohort(s), 400],
    ["crowded cohorts", (s: number) => randomCohort(s, { tight: true }), 400],
    ["overbooked pile-ups", (s: number) => pileUpCohort(s), 600],
  ] as const) {
    it(`on ${label}, also when run again on its own result`, () => {
      const found: Bad[] = [];
      for (let seed = 1; seed <= seeds; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        found.push(...availabilityBreaks(input, out, seed));
        const next = nextInput(input, out);
        found.push(...availabilityBreaks(next, planOpd(next), seed));
      }
      expect(found.slice(0, 5)).toEqual([]);
    });
  }

  it("takes a student off a day that became a day away, leave, holiday or cancelled session, and gives the seat to someone who can come", () => {
    const today = "2027-01-04"; // Monday
    const sessions = sessionsFor(today, 14, { morning: 1 });
    const input: EngineInput = {
      today,
      seed: 1,
      rules: { ...RULES, holdDays: 0, noticeDays: 0 },
      sessions,
      holidays: ["2027-01-07"],
      cancelled: [{ date: "2027-01-08", batch: "morning" }],
      students: [
        student("away", { required: 1, away: ["2027-01-05"] }),
        student("leave", { required: 1, leave: ["2027-01-06"] }),
        student("hol", { required: 1, away: ["2027-01-05", "2027-01-06"] }),
        student("cancel", { required: 1, away: ["2027-01-05", "2027-01-06"] }),
        student("free", { required: 4 }),
      ],
      current: [day("a", "away", "2027-01-05"), day("b", "leave", "2027-01-06"), day("c", "hol", "2027-01-07"), day("d", "cancel", "2027-01-08")],
    };
    const out = planOpd(input);
    expect(checkPlan(input, out)).toEqual([]);
    expect(availabilityBreaks(input, out, 0)).toEqual([]);
    const of = (u: string) => out.schedule.filter((d) => d.userId === u).map((d) => d.date);
    expect(of("away")).not.toContain("2027-01-05");
    expect(of("leave")).not.toContain("2027-01-06");
    expect(of("hol")).not.toContain("2027-01-07");
    expect(of("cancel")).not.toContain("2027-01-08");
    // Every student who lost a day got another one they can come to.
    for (const u of ["away", "leave", "hol", "cancel"]) expect(of(u)).toHaveLength(1);
  });

  it("never gives an evening to a morning only student, even when only evenings are free", () => {
    const today = "2027-01-04";
    const input: EngineInput = {
      today,
      seed: 3,
      rules: { ...RULES, holdDays: 0, noticeDays: 0 },
      sessions: sessionsFor(today, 14, { morning: 0, evening: 5 }),
      students: [student("m", { shift: "morning", required: 3 }), student("e", { shift: "evening", required: 2 })],
      current: [],
    };
    const out = planOpd(input);
    expect(out.schedule.filter((d) => d.userId === "m")).toEqual([]);
    expect(out.schedule.filter((d) => d.userId === "e").every((d) => d.batch === "evening")).toBe(true);
    expect(out.waiting.find((w) => w.userId === "m")?.code).toBe("shift_closed");
  });
});

describe("stretches of days away the planner keeps a student off", () => {
  const row = (over: Partial<RangeRow>): RangeRow => ({
    id: "r",
    cohort_id: "c",
    user_id: "u",
    from_date: "2027-01-04",
    to_date: "2027-01-10",
    status: "approved",
    reason: null,
    created_by: "u",
    decided_by: null,
    decided_at: null,
    created_at: "2027-01-01T00:00:00Z",
    ...over,
  });

  it("counts approved and waiting stretches, never declined or removed ones, and skips Sundays and the past", () => {
    const rows = [
      row({ id: "a", user_id: "u1", status: "approved" }),
      row({ id: "p", user_id: "u2", status: "pending" }),
      row({ id: "d", user_id: "u3", status: "declined" }),
      row({ id: "x", user_id: "u4", status: "removed" }),
    ];
    const m = blockedDates(rows, "2027-01-06");
    expect(m.get("u1")).toEqual(["2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09"]);
    expect(m.get("u2")).toEqual(["2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09"]);
    expect(m.has("u3")).toBe(false);
    expect(m.has("u4")).toBe(false);
    // Approved only stays as it was (the board still shows the waiting one as not approved).
    expect(approvedDates(rows, "2027-01-06").has("u2")).toBe(false);
  });
});
