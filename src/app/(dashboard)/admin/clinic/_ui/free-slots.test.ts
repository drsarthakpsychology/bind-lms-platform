import { describe, expect, it } from "vitest";

import { eligibleStudentsFor, freeSlotsOf, freeSlotsWithEligible, shiftFit, shiftFitWhy, type FreeSlotStudent } from "./board-logic";

// 2026-12-21 is a Monday, so 22 Tue, 23 Wed, 24 Thu, 25 Fri, 26 Sat, 27 Sun.
const S = (over: Partial<FreeSlotStudent> = {}): FreeSlotStudent => ({
  userId: "u1",
  name: "Asha",
  roll: "V-01",
  status: "active",
  shift: "both",
  startDate: "2026-12-01",
  endDate: "2027-01-31",
  away: [],
  assignedDates: new Set<string>(),
  ...over,
});

describe("free seats", () => {
  it("keeps open sessions from tomorrow on with seats left, and skips today, past, closed, full and Sunday", () => {
    const sessions = [
      { date: "2026-12-21", batch: "morning" as const, seats: 2, open: true }, // past
      { date: "2026-12-22", batch: "morning" as const, seats: 2, open: true }, // today
      { date: "2026-12-23", batch: "morning" as const, seats: 2, open: true }, // free 1
      { date: "2026-12-23", batch: "evening" as const, seats: 2, open: false }, // closed
      { date: "2026-12-24", batch: "morning" as const, seats: 2, open: true }, // full
      { date: "2026-12-25", batch: "morning" as const, seats: 3, open: true }, // free 2
      { date: "2026-12-27", batch: "morning" as const, seats: 3, open: true }, // Sunday
    ];
    const used = new Map<string, number>([
      ["2026-12-23|morning", 1],
      ["2026-12-24|morning", 2],
    ]);
    const out = freeSlotsOf({ today: "2026-12-22", sessions, used });
    expect(out.map((s) => `${s.date}|${s.batch}`)).toEqual(["2026-12-23|morning", "2026-12-25|morning"]);
    expect(out[0]).toMatchObject({ seats: 2, used: 1, free: 1 });
    expect(out[1]).toMatchObject({ seats: 3, used: 0, free: 3 });
  });

  it("ranks by time of day: exact first, then either, then the other time; ties by name", () => {
    const students = [
      S({ userId: "u1", name: "Asha", shift: "both" }),
      S({ userId: "u2", name: "Meera", shift: "morning" }),
      S({ userId: "u3", name: "Ravi", shift: "evening" }),
      S({ userId: "u4", name: "Neha", shift: "morning" }),
    ];
    const seat = { date: "2026-12-23", batch: "morning" as const };
    expect(eligibleStudentsFor(seat, students).map((s) => s.name)).toEqual(["Meera", "Neha", "Asha", "Ravi"]);
    expect(eligibleStudentsFor({ date: "2026-12-23", batch: "evening" }, students).map((s) => s.name)).toEqual(["Ravi", "Asha", "Meera", "Neha"]);
  });

  it("only active students inside their window, not away, not already assigned, can fill a seat", () => {
    const seat = { date: "2026-12-23", batch: "morning" as const };
    const students = [
      S({ userId: "ok", name: "Fine" }),
      S({ userId: "hold", name: "Hold", status: "on_hold" }),
      S({ userId: "withdrawn", name: "Gone", status: "withdrawn" }),
      S({ userId: "late", name: "Starts later", startDate: "2026-12-30" }),
      S({ userId: "done", name: "Ended", endDate: "2026-12-20" }),
      S({ userId: "away", name: "Away", away: ["2026-12-23"] }),
      // Approved leave is merged into `away` by the server before this is called.
      S({ userId: "leave", name: "Leave", away: ["2026-12-23"] }),
      S({ userId: "busy", name: "Already in", assignedDates: new Set(["2026-12-23"]) }),
    ];
    expect(eligibleStudentsFor(seat, students).map((s) => s.name)).toEqual(["Fine"]);
  });

  it("says why a student fits in plain words", () => {
    expect(shiftFit("morning", "morning")).toBe(2);
    expect(shiftFit("both", "morning")).toBe(1);
    expect(shiftFit("evening", "morning")).toBe(0);
    expect(shiftFit(null, "morning")).toBe(0);
    expect(shiftFitWhy("morning")).toBe("Prefers mornings");
    expect(shiftFitWhy("both")).toBe("Either time of day");
    expect(shiftFitWhy("evening")).toBe("Prefers evenings");
    expect(shiftFitWhy(null)).toBe("Time of day not set");
  });

  it("builds the full answer: slots with their eligible students", () => {
    const out = freeSlotsWithEligible({
      today: "2026-12-22",
      sessions: [
        { date: "2026-12-23", batch: "morning", seats: 2, open: true },
        { date: "2026-12-23", batch: "evening", seats: 2, open: true },
      ],
      used: new Map([["2026-12-23|morning", 1]]),
      students: [S({ userId: "u1", name: "Asha", shift: "morning" }), S({ userId: "u2", name: "Ravi", shift: "evening" })],
    });
    expect(out.today).toBe("2026-12-22");
    expect(out.slots.map((s) => `${s.date}|${s.batch}`)).toEqual(["2026-12-23|morning", "2026-12-23|evening"]);
    expect(out.slots[0].eligible.map((s) => s.name)).toEqual(["Asha", "Ravi"]);
    expect(out.slots[1].eligible.map((s) => s.name)).toEqual(["Ravi", "Asha"]);
  });
});
