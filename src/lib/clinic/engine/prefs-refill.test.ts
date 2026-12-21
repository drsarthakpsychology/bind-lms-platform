import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { missingOpdPrefs, opdListInUse, statusFor } from "../opd-store";
import { checkPlan } from "./check";
import { planOpd } from "./plan";
import { mustFillOf, sameName } from "./prefs-refill";
import { windowOf } from "./opd-window";
import { daysOf, RULES, sessionsFor, student } from "./testkit";
import type { EngineInput } from "./types";

const full = { status: "active" as const, duration_key: "2m" as const, duration_weeks: null, shift: "morning" as const };

describe("OPD preferences complete (the one rule)", () => {
  it("needs only the time of day; the internship length is the admin's", () => {
    expect(missingOpdPrefs(null, null)).toEqual(["shift"]);
    expect(missingOpdPrefs(full, null)).toEqual([]);
    expect(missingOpdPrefs({ ...full, shift: null }, null)).toEqual(["shift"]);
    expect(missingOpdPrefs({ ...full, duration_key: null }, null)).toEqual([]);
    expect(missingOpdPrefs({ ...full, duration_key: "other", duration_weeks: null }, null)).toEqual([]);
  });
  it("the older morning or evening pick counts for the time of day", () => {
    expect(missingOpdPrefs({ ...full, shift: null }, "evening")).toEqual([]);
  });
});

describe("planner status", () => {
  it("incomplete is needs_details (waiting for details), complete is active", () => {
    expect(statusFor({ ...full, shift: null }, null)).toBe("needs_details");
    expect(statusFor(full, null)).toBe("active");
  });
  it("taken off the OPD list is out of planning", () => {
    expect(statusFor({ ...full, on_list: false }, null)).toBe("withdrawn");
  });
  it("once the cohort uses a list, only ticked students are planned; before that, everyone as before", () => {
    expect(opdListInUse([{ on_list: null }, {}])).toBe(false);
    expect(opdListInUse([{ on_list: null }, { on_list: true }])).toBe(true);
    expect(statusFor({ ...full, on_list: null }, null, true)).toBe("withdrawn");
    expect(statusFor({ ...full, on_list: true }, null, true)).toBe("active");
    expect(statusFor({ ...full, on_list: null }, null, false)).toBe("active");
  });
  it("a student waiting for details or off the list gets no new days; the others are planned as usual", () => {
    const input: EngineInput = {
      today: "2027-01-01",
      seed: 3,
      rules: RULES,
      sessions: sessionsFor("2027-01-01", 30, { morning: 2 }),
      students: [student("A", { startDate: "2027-01-04", required: 4 }), student("W", { status: "needs_details", startDate: "2027-01-04", required: 4 }), student("X", { status: "withdrawn", startDate: "2027-01-04", required: 4 })],
      current: [],
    };
    const out = planOpd(input);
    expect(checkPlan(input, out)).toEqual([]);
    expect(daysOf(out.schedule, "A").length).toBeGreaterThan(0);
    expect(daysOf(out.schedule, "W")).toEqual([]);
    expect(daysOf(out.schedule, "X")).toEqual([]);
  });
});

describe("the pop-up rule", () => {
  it("asks only a student on the OPD list, active, able to set them, with something missing", () => {
    expect(mustFillOf({ ...full, shift: null, on_list: true }, null)).toEqual({ mustFill: true, missing: ["shift"] });
    expect(mustFillOf({ ...full, on_list: true }, null).mustFill).toBe(false);
    expect(mustFillOf({ ...full, shift: null, on_list: null }, null).mustFill).toBe(false);
    expect(mustFillOf({ ...full, shift: null, on_list: false }, null).mustFill).toBe(false);
    expect(mustFillOf(null, null).mustFill).toBe(false);
    expect(mustFillOf({ ...full, shift: null, on_list: true, status: "on_hold" }, null).mustFill).toBe(false);
    // No "pick once" any more: a saved-before student whose time was cleared is asked again.
    expect(mustFillOf({ ...full, shift: null, on_list: true, details_locked: true }, null).mustFill).toBe(true);
  });
  it("asks nobody before the OPD start and end dates are set; after the last day an unfilled student is still asked", () => {
    const want = { ...full, shift: null, on_list: true };
    expect(mustFillOf(want, null, { datesSet: false }).mustFill).toBe(false);
    expect(mustFillOf(want, null, { datesSet: true, locked: true }).mustFill).toBe(true);
    expect(mustFillOf(want, null, { datesSet: true, locked: false }).mustFill).toBe(true);
  });
  it("the typed cohort name ignores case and spacing", () => {
    expect(sameName(" cohort  2 ", "Cohort 2")).toBe(true);
    expect(sameName("Cohort 1", "Cohort 2")).toBe(false);
  });
});

describe("the OPD dates: one source", () => {
  it("the settings first; a round's dates (its changed dates first) only while the settings are empty", () => {
    expect(windowOf({ start_date: "2026-12-22", end_date: "2027-03-27" }, { start_date: "2027-01-01", end_date: "2027-02-01" })).toEqual({ start: "2026-12-22", end: "2027-03-27", source: "settings" });
    expect(windowOf({ start_date: null, end_date: null }, { start_date: "2026-12-22", end_date: "2027-03-20", params: { endDate: "2027-03-27" } })).toEqual({ start: "2026-12-22", end: "2027-03-27", source: "round" });
    expect(windowOf({ start_date: null, end_date: null }, null)).toEqual({ start: null, end: null, source: null });
    expect(windowOf({ start_date: "2026-12-22", end_date: null }, null)).toEqual({ start: "2026-12-22", end: null, source: null });
  });
});
