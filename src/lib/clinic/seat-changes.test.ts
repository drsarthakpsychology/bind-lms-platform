import { describe, expect, it } from "vitest";

import { applySeatChanges, seatChangeDates } from "./seat-changes";

const days = [
  { date: "2027-01-04", batch: "morning", seats: 6 },
  { date: "2027-01-04", batch: "evening", seats: 4 },
  { date: "2027-01-05", batch: "morning", seats: 6 },
  { date: "2027-01-11", batch: "morning", seats: 6 },
];

describe("students per day for some dates only", () => {
  it("no changes: the same days", () => {
    expect(applySeatChanges(days, [])).toBe(days);
    expect(applySeatChanges(days, undefined)).toBe(days);
  });
  it("a week changes morning only; evening keeps its number", () => {
    const out = applySeatChanges(days, [{ from: "2027-01-04", to: "2027-01-09", morning: 3, evening: null }]);
    expect(out.map((d) => d.seats)).toEqual([3, 4, 3, 6]);
  });
  it("0 takes the session out; the last change covering a date wins", () => {
    const out = applySeatChanges(days, [
      { from: "2027-01-04", to: "2027-01-04", morning: 0, evening: 0 },
      { from: "2027-01-01", to: "2027-01-31", morning: 8, evening: null },
    ]);
    expect(out.map((d) => `${d.date} ${d.batch} ${d.seats}`)).toEqual(["2027-01-04 morning 8", "2027-01-05 morning 8", "2027-01-11 morning 8"]);
  });
  it("never opens a day that has no session", () => {
    expect(applySeatChanges(days, [{ from: "2027-01-06", to: "2027-01-06", morning: 5, evening: 5 }])).toEqual(days);
  });
  it("words", () => {
    expect(seatChangeDates({ from: "a", to: "a" }, (d) => d.toUpperCase())).toBe("A");
    expect(seatChangeDates({ from: "a", to: "b" }, (d) => d)).toBe("a to b");
  });
});
