import { makeWhy, PLANNER_ON_LINE, step1DatesOf } from "@/clinic/admin/round";

const round = { startDate: "2026-12-22", endDate: "2027-02-22", status: "closed" };

describe("round dates fall back to the round", () => {
  it("uses the round's dates when step 1 has none", () => {
    expect(step1DatesOf({ startDate: null, endDate: null }, round)).toEqual({ start: "2026-12-22", end: "2027-02-22" });
  });
  it("keeps step 1's dates when set, and ignores a cancelled round", () => {
    expect(step1DatesOf({ startDate: "2027-01-01", endDate: "2027-03-01" }, round)).toEqual({ start: "2027-01-01", end: "2027-03-01" });
    expect(step1DatesOf({ startDate: null, endDate: null }, { ...round, status: "cancelled" })).toEqual({ start: null, end: null });
  });
});

describe("Make says why it is off", () => {
  const ok = { open: false, noLeads: false, days: 3, start: "2027-01-04", end: "2027-02-28" };
  it("is null when Make can run", () => expect(makeWhy(ok)).toBeNull());
  it("names each reason", () => {
    expect(makeWhy({ ...ok, open: true })).toMatch(/still open/);
    expect(makeWhy({ ...ok, noLeads: true })).toMatch(/no leads/);
    expect(makeWhy({ ...ok, days: 0 })).toMatch(/OPD day/);
    expect(makeWhy({ ...ok, end: "2027-01-01" })).toMatch(/before/);
  });
  it("planner line is plain", () => expect(PLANNER_ON_LINE).not.toMatch(/[–—]/));
});
