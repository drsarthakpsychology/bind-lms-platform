import { describe, expect, it } from "vitest";
import { opdDatesOf } from "./round-logic";

const round = { startDate: "2026-12-22", endDate: "2027-02-22", status: "closed" };
describe("opdDatesOf", () => {
  it("uses the round's dates when step 1 has none saved", () => {
    expect(opdDatesOf({ ok: true, data: { startDate: null, endDate: null } }, round, "c1")).toMatchObject({ start: "2026-12-22", end: "2027-02-22" });
  });
  it("keeps step 1's dates when set", () => {
    expect(opdDatesOf({ ok: true, data: { startDate: "2027-01-01", endDate: "2027-03-01" } }, round, "c1")).toMatchObject({ start: "2027-01-01", end: "2027-03-01" });
  });
  it("ignores a cancelled round and an older server", () => {
    expect(opdDatesOf({ ok: true, data: { startDate: null, endDate: null } }, { ...round, status: "cancelled" }, "c1")).toMatchObject({ start: null, end: null });
    expect(opdDatesOf({ ok: true, data: {} }, round, "c1")).toBeUndefined();
  });
});
