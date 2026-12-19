import { describe, expect, it } from "vitest";

import { planHandIn, planHandOut } from "./hand-mark";

const T = (hhmm: string) => `2026-11-16T${hhmm}:00.000Z`;
const ms = (hhmm: string) => Date.parse(T(hhmm));

describe("a hand check-in", () => {
  it("creates the check-in when there is none, and says it made it", () => {
    expect(planHandIn(null, ms("03:00"), false)).toEqual({ do: "set", made: true });
    expect(planHandIn({ in_at: null, out_at: null }, ms("03:00"), false)).toEqual({ do: "set", made: true });
  });

  it("never replaces the student's own scan when no time was chosen (the screen was a few seconds old)", () => {
    expect(planHandIn({ in_at: T("02:35"), out_at: null }, ms("03:00"), false)).toEqual({ do: "keep", made: false });
    // Even if the new time would be out of order, nothing is touched, so nothing is refused.
    expect(planHandIn({ in_at: T("02:35"), out_at: T("02:50") }, ms("03:00"), false)).toEqual({ do: "keep", made: false });
  });

  it("a time the admin typed is a correction: it replaces the time, but it did not make the check-in", () => {
    expect(planHandIn({ in_at: T("02:35"), out_at: null }, ms("02:30"), true)).toEqual({ do: "set", made: false });
  });

  it("refuses an in after the out", () => {
    expect(planHandIn({ in_at: T("02:35"), out_at: T("03:00") }, ms("03:30"), true)).toMatchObject({ do: "refuse", why: "in_after_out" });
  });
});

describe("a hand check-out", () => {
  it("needs a check-in first", () => {
    expect(planHandOut(null, ms("04:00"), false)).toMatchObject({ do: "refuse", why: "no_in" });
    expect(planHandOut({ in_at: null, out_at: null }, ms("04:00"), true)).toMatchObject({ do: "refuse", why: "no_in" });
  });

  it("creates the check-out when there is none, and says it made it", () => {
    expect(planHandOut({ in_at: T("02:35"), out_at: null }, ms("04:00"), false)).toEqual({ do: "set", made: true });
  });

  it("never replaces a check-out that is already there when no time was chosen", () => {
    expect(planHandOut({ in_at: T("02:35"), out_at: T("03:50") }, ms("04:00"), false)).toEqual({ do: "keep", made: false });
  });

  it("a typed time replaces it without making it; an out before the in is refused", () => {
    expect(planHandOut({ in_at: T("02:35"), out_at: T("03:50") }, ms("04:10"), true)).toEqual({ do: "set", made: false });
    expect(planHandOut({ in_at: T("02:35"), out_at: null }, ms("02:00"), true)).toMatchObject({ do: "refuse", why: "out_before_in" });
  });
});
