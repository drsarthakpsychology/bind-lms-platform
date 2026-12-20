import { describe, it, expect } from "vitest";
import { localDate, weekday } from "@/lib/clinic/time";
import { buildSchedule, toIcs } from "./calendar";

describe("buildSchedule", () => {
  it("generates weekly sessions on the given weekdays", () => {
    // Start Thursday 2026-08-20; sessions on Saturday(6) + Sunday(0) for 2 weeks.
    const sessions = buildSchedule({
      startDate: "2026-08-20",
      startTime: "09:00",
      weekdays: [6, 0],
      weeks: 2,
      title: "Cohort",
      durationMinutes: 90,
    });
    // Week 1: Sat 22nd, Sun 23rd. Week 2: Sat 29th, Sun 30th → 4 sessions.
    expect(sessions.length).toBe(4);
    expect(weekday(localDate(sessions[0].start))).toBe(6);
    expect(weekday(localDate(sessions[1].start))).toBe(0);
    expect(sessions.map((s) => localDate(s.start))).toEqual(["2026-08-22", "2026-08-23", "2026-08-29", "2026-08-30"]);
    // Durations are 90 minutes.
    expect(sessions[0].end.getTime() - sessions[0].start.getTime()).toBe(90 * 60_000);
  });

  it("handles a start date that is already a session day", () => {
    // Start on Saturday; only the Saturday of week 1 onward counts.
    const sessions = buildSchedule({
      startDate: "2026-08-22",
      startTime: "10:00",
      weekdays: [6],
      weeks: 1,
      title: "C",
      durationMinutes: 60,
    });
    expect(sessions.length).toBe(1);
    expect(localDate(sessions[0].start)).toBe("2026-08-22");
  });
});

describe("India time, whatever zone the server runs in", () => {
  it("9 am is 9 am in India (03:30 UTC), not 9 am on the server's clock", () => {
    const [first] = buildSchedule({ startDate: "2026-08-22", startTime: "09:00", weekdays: [6], weeks: 1, title: "C", durationMinutes: 90 });
    expect(first.start.toISOString()).toBe("2026-08-22T03:30:00.000Z");
    expect(toIcs([first], "C")).toContain("DTSTART:20260822T033000Z");
  });
  it("an early morning session keeps its India day", () => {
    const [first] = buildSchedule({ startDate: "2026-08-22", startTime: "02:00", weekdays: [6], weeks: 1, title: "C", durationMinutes: 60 });
    expect(localDate(first.start)).toBe("2026-08-22");
    expect(first.start.toISOString()).toBe("2026-08-21T20:30:00.000Z");
  });
  it("a bad date or time gives no sessions", () => {
    expect(buildSchedule({ startDate: "2026-02-30", startTime: "09:00", weekdays: [1], weeks: 1, title: "C", durationMinutes: 60 })).toEqual([]);
    expect(buildSchedule({ startDate: "2026-08-22", startTime: "9am", weekdays: [1], weeks: 1, title: "C", durationMinutes: 60 })).toEqual([]);
  });
});

describe("toIcs", () => {
  it("produces a valid VCALENDAR with VEVENTs", () => {
    const sessions = buildSchedule({
      startDate: "2026-08-20",
      startTime: "09:00",
      weekdays: [6],
      weeks: 1,
      title: "Cohort",
      durationMinutes: 60,
    });
    const ics = toIcs(sessions, "Cohort");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART");
  });
});
