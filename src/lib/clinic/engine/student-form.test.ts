import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { weekday } from "../time";
import { windowOf, windowSet } from "./opd-window";
import { answerLocked, studentOpenDates } from "./student-form";
import { checkDates, lockBody } from "./students";
import { instant } from "../time";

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

  it("date only (no lock time column yet): open through the last day, locked after it; an unfilled student can fill", () => {
    const raw = { choices_lock_on: SETTINGS.choices_lock_on };
    expect(answerLocked(raw, instant("2026-12-21", "23:59"), true)).toBe(false);
    expect(answerLocked(raw, instant("2026-12-22", "00:01"), true)).toBe(true);
    expect(answerLocked(raw, instant("2026-12-22", "00:01"), false)).toBe(false);
    expect(answerLocked({ choices_lock_on: null }, instant("2027-01-01", "09:00"), true)).toBe(false);
  });

  it("date and time: open to the exact minute, locked right after (India time)", () => {
    const raw = { choices_lock_on: "2026-12-25", choices_lock_at: "2026-12-25T12:30:00+00:00" }; // 6:00 pm India
    expect(answerLocked(raw, instant("2026-12-25", "18:00"), true)).toBe(false);
    expect(answerLocked(raw, instant("2026-12-25", "18:00") + 1, true)).toBe(true);
    expect(answerLocked(raw, instant("2026-12-25", "18:01"), true)).toBe(true);
    expect(answerLocked(raw, instant("2026-12-25", "18:01"), false)).toBe(false);
    // The time wins over the date: an earlier time on the same day locks earlier than 23:59.
    expect(answerLocked(raw, instant("2026-12-25", "20:00"), true)).toBe(true);
  });

  it("lockBody: date and time keep the India date; a date alone means 23:59; no column keeps the date only", () => {
    const at = new Date(instant("2026-12-25", "18:00")).toISOString();
    expect(lockBody({ cohortId: "c", choicesLockAt: at }, true)).toMatchObject({ choicesLockAt: at, choicesLockOn: "2026-12-25" });
    expect(lockBody({ cohortId: "c", choicesLockOn: "2026-12-25" }, true).choicesLockAt).toBe(new Date(instant("2026-12-25", "23:59")).toISOString());
    const old = lockBody({ cohortId: "c", choicesLockAt: at }, false);
    expect(old.choicesLockOn).toBe("2026-12-25");
    expect("choicesLockAt" in old).toBe(false);
    expect(lockBody({ cohortId: "c", choicesLockAt: null }, true)).toMatchObject({ choicesLockAt: null, choicesLockOn: null });
  });

  it("checkDates: a moment that has passed is refused, an unchanged one is not", () => {
    const now = instant("2026-12-21", "12:00");
    const past = new Date(instant("2026-12-21", "11:00")).toISOString();
    expect(() => checkDates({ choicesLockAt: past }, {}, now)).toThrow(/still ahead/);
    expect(() => checkDates({ choicesLockAt: new Date(instant("2026-12-21", "12:01")).toISOString() }, {}, now)).not.toThrow();
    expect(() => checkDates({ choicesLockAt: past }, { choices_lock_at: past }, now)).not.toThrow();
    expect(() => checkDates({ choicesLockOn: "2026-12-21" }, {}, now)).not.toThrow(); // 23:59 today is still ahead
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
