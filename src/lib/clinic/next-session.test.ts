import { describe, expect, it } from "vitest";
import { dateChips, lastSessionOf, nextDate, nextSessionDraft, nextTitle, nextWeekday } from "./next-session";

describe("Add next session: the title", () => {
  it("moves the last number on by one", () => {
    expect(nextTitle("DAY 2")).toBe("DAY 3");
    expect(nextTitle("Day 9")).toBe("Day 10");
    expect(nextTitle("Day 09")).toBe("Day 10");
    expect(nextTitle("Day 007")).toBe("Day 008");
    expect(nextTitle("Session 4 (online)")).toBe("Session 5 (online)");
    expect(nextTitle("Day 2 (Sunday)")).toBe("Day 3 (Sunday)");
    expect(nextTitle("Day 3 (12 Dec)")).toBe("Day 4 (12 Dec)");
    expect(nextTitle("Week 3 Day 2")).toBe("Week 4 Day 2");
  });
  it("copies a title with no series number at the start", () => {
    expect(nextTitle("Case formulation")).toBe("Case formulation");
    expect(nextTitle("Batch 2026")).toBe("Batch 2026");
    expect(nextTitle("Review (12 Dec)")).toBe("Review (12 Dec)");
    expect(nextTitle("12 Dec class")).toBe("12 Dec class");
    expect(nextTitle("Seminar on 2026 guidelines")).toBe("Seminar on 2026 guidelines");
    expect(nextTitle("")).toBe("");
  });
});

describe("Add next session: the date", () => {
  it("is 7 days after the last one, across months and years", () => {
    expect(nextDate("2026-12-13")).toBe("2026-12-20");
    expect(nextDate("2026-12-27")).toBe("2027-01-03");
    expect(nextDate("2028-02-24")).toBe("2028-03-02");
  });
  it("the next weekday is never today", () => {
    // 14 Dec 2026 is a Monday.
    expect(nextWeekday("2026-12-14", 0)).toBe("2026-12-20");
    expect(nextWeekday("2026-12-14", 1)).toBe("2026-12-21");
    expect(nextWeekday("2026-12-14", 2)).toBe("2026-12-15");
  });
  it("chips: Today, Tomorrow, and Next <weekday of the last session>", () => {
    expect(dateChips("2026-12-14", "2026-12-13")).toEqual([
      { label: "Today", date: "2026-12-14" },
      { label: "Tomorrow", date: "2026-12-15" },
      { label: "Next Sunday", date: "2026-12-20" },
    ]);
    expect(dateChips("2026-12-14")).toHaveLength(2);
  });
});

describe("Add next session: which session it copies", () => {
  const s = (date: string, over: Record<string, unknown> = {}) => ({ title: `T ${date}`, date, start: "10:00:00", end: "13:00:00", kind: "class", status: "scheduled" as const, slotId: null as string | null, ...over });
  it("the latest one day session that is on and not OPD", () => {
    const list = [s("2026-12-06"), s("2026-12-13"), s("2026-12-20", { status: "cancelled" }), s("2026-12-21", { kind: "opd_morning" }), s("2027-01-10", { slotId: "slot" })];
    expect(lastSessionOf(list)?.date).toBe("2026-12-13");
    expect(lastSessionOf([s("2027-01-10", { slotId: "slot" })])?.date).toBe("2027-01-10");
    expect(lastSessionOf([s("2026-12-13", { kind: "opd_evening" })])).toBeNull();
    expect(lastSessionOf([s("2026-12-13", { start: "09:00" }), s("2026-12-13", { start: "14:00", title: "Later" })])?.title).toBe("Later");
  });
  it("fills the form: next title, a week later, same times, one day", () => {
    expect(nextSessionDraft({ ...s("2026-12-13"), title: "DAY 2" })).toEqual({ title: "DAY 3", date: "2026-12-20", start: "10:00", end: "13:00", repeat: false });
  });
});
