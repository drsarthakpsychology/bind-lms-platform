import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { weekday } from "../time";
import { windowOf, windowSet } from "./opd-window";
import { answerLocked, studentOpenDates } from "./student-form";

/**
 * Cohort 2 live (21 Dec 2026): settings start and end empty, seats {}, lock
 * date today, one closed round 22 Dec 2026 to 22 Feb 2027. Students saw only
 * "Morning or evening" and no calendar: the dates came from the round, but no
 * weekday had seats, so the student's open dates were empty.
 */
const SETTINGS = { start_date: null, end_date: null, choices_lock_on: "2026-12-21", engine_mode: "auto", notice_days: 1, seats: {}, holidays: [] };
const ROUND = { start_date: "2026-12-22", end_date: "2027-02-22", params: {} };

describe("Cohort 2 live state", () => {
  it("takes the OPD dates from the round when the settings have none", () => {
    const w = windowOf(SETTINGS, ROUND);
    expect(w).toEqual({ start: "2026-12-22", end: "2027-02-22", source: "round" });
    expect(windowSet(w)).toBe(true);
  });

  it("shows a calendar from 22 Dec to 22 Feb even with no seats set (Monday to Saturday)", () => {
    const dates = studentOpenDates({ seats: SETTINGS.seats, holidays: SETTINGS.holidays, from: "2026-12-22", to: "2027-02-22" });
    expect(dates.length).toBeGreaterThan(40);
    expect(dates[0]).toBe("2026-12-22");
    expect(dates[dates.length - 1]).toBe("2027-02-22");
    expect(dates.some((d) => weekday(d) === 0)).toBe(false);
  });

  it("keeps the lock date open on the day itself, and an unfilled student can fill after it", () => {
    expect(answerLocked(SETTINGS.choices_lock_on, "2026-12-21", true)).toBe(false);
    expect(answerLocked(SETTINGS.choices_lock_on, "2026-12-22", true)).toBe(true);
    expect(answerLocked(SETTINGS.choices_lock_on, "2026-12-22", false)).toBe(false);
    expect(answerLocked(null, "2027-01-01", true)).toBe(false);
  });
});

describe("studentOpenDates", () => {
  it("uses only weekdays with seats once any are set, and leaves out holidays", () => {
    const seats = { "1": { morning: 10, evening: 0 }, "3": { morning: 0, evening: 5 } };
    const dates = studentOpenDates({ seats, holidays: ["2026-12-28"], from: "2026-12-21", to: "2027-01-03" });
    expect(dates).toEqual(["2026-12-21", "2026-12-23", "2026-12-30"]);
  });
  it("leaves out holidays when no seats are set", () => {
    const dates = studentOpenDates({ seats: {}, holidays: ["2026-12-23"], from: "2026-12-21", to: "2026-12-27" });
    expect(dates).toEqual(["2026-12-21", "2026-12-22", "2026-12-24", "2026-12-25", "2026-12-26"]);
  });
  it("is empty for a bad window", () => {
    expect(studentOpenDates({ seats: {}, holidays: [], from: "2027-01-05", to: "2027-01-01" })).toEqual([]);
  });
});
