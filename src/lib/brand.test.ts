import { describe, expect, it } from "vitest";
import { COHORT, BRAND, hasCohortStarted, cohortDeadlineText } from "./brand";

describe("cohort deadline copy", () => {
  it("names the date before the cohort start date", () => {
    const before = new Date("2026-08-19T12:00:00+05:30");
    expect(hasCohortStarted(before)).toBe(false);
    expect(cohortDeadlineText(before)).toBe(`Cohort One begins ${BRAND.cohortStart}`);
  });

  it("drops the stale date at end of day on the start date", () => {
    const onDay = new Date("2026-08-20T23:59:59+05:30");
    expect(hasCohortStarted(onDay)).toBe(true);
    expect(cohortDeadlineText(onDay)).toBe("Cohort One is by invitation");
  });

  it("the start day ends at midnight India time, not on the server's clock", () => {
    // 11 pm on 20 Aug in India is 17:30 UTC: still the start day.
    expect(hasCohortStarted(new Date("2026-08-20T17:30:00Z"))).toBe(false);
    // 1 am on 21 Aug in India is 19:30 UTC on 20 Aug: the start day is over.
    expect(hasCohortStarted(new Date("2026-08-20T19:30:00Z"))).toBe(true);
  });

  it("keeps the invitation framing after the cohort has started", () => {
    const after = new Date("2026-09-01T12:00:00+05:30");
    expect(hasCohortStarted(after)).toBe(true);
    expect(cohortDeadlineText(after)).toBe("Cohort One is by invitation");
  });

  it("COHORT.startDate is a real ISO date", () => {
    expect(COHORT.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(new Date(COHORT.startDate).getTime())).toBe(false);
  });
});
