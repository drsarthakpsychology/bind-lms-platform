import { describe, expect, it } from "vitest";
import { daysLeftInWeek, leagueWeek, monthClosesOn, monthLabel, monthOf, nextMonth, previousMonth, weekOf, weekdayIndex } from "./week";
import { difficultyOf } from "./points";
import { balanceOf, parseLook } from "./shop";


describe("league week", () => {
  it("starts on Monday (IST)", () => {
    expect(weekOf("2026-11-06")).toBe("2026-11-02"); // Friday → Monday
    expect(weekOf("2026-11-02")).toBe("2026-11-02");
    expect(weekOf("2026-11-08")).toBe("2026-11-02"); // Sunday
  });
  it("resets at 00:00 IST, not UTC", () => {
    // Sunday 18:29 UTC = Sunday 23:59 IST → still last week.
    expect(leagueWeek(new Date("2026-11-08T18:29:00Z"))).toBe("2026-11-02");
    // Sunday 18:30 UTC = Monday 00:00 IST → new week.
    expect(leagueWeek(new Date("2026-11-08T18:30:00Z"))).toBe("2026-11-09");
  });
  it("counts days left and names months", () => {
    expect(daysLeftInWeek("2026-11-02")).toBe(7);
    expect(daysLeftInWeek("2026-11-08")).toBe(1);
    expect(monthLabel("2026-11-01")).toBe("Nov 2026");
    expect(nextMonth("2026-12-01")).toBe("2027-01-01");
    expect(previousMonth("2026-01-01")).toBe("2025-12-01");
  });
});

describe("how hard a question is", () => {
  it("comes from what is known about it, and an unknown one is easy", () => {
    expect(difficultyOf({ pCorrect: 0.3 })).toBe(3);
    expect(difficultyOf({ pCorrect: 0.6 })).toBe(2);
    expect(difficultyOf({ rating: 1350 })).toBe(3);
    expect(difficultyOf(null)).toBe(1);
  });
});

describe("XP and looks", () => {
  it("reads saved looks", () => {
    expect(parseLook("frame-blue|title-fill|junk")).toEqual({ frame: "frame-blue", title: "title-fill" });
  });
  it("spends from Learn XP plus the ledger", () => {
    expect(balanceOf(500, [{ amount: 50 }, { amount: -60 }])).toBe(490);
    expect(balanceOf(10, [{ amount: -60 }])).toBe(0);
  });
});

describe("monthly rewards", () => {
  it("gives merit to the top 3 of each cohort, ties share, never for 0", async () => {
    const { meritWinners } = await import("./monthly");
    const w = meritWinners(
      new Map([["c1", ["a", "b", "c", "d", "e"]], ["c2", ["f", "g"]]]),
      new Map([["a", 90], ["b", 80], ["c", 70], ["d", 70], ["e", 10], ["f", 5]]),
    );
    expect([...w.keys()].sort()).toEqual(["a", "b", "c", "d", "f"]);
    expect(w.get("d")?.place).toBe(3);
  });
  it("the title names the month", async () => {
    const { monthTitle } = await import("./monthly");
    expect(monthTitle("Nov 2026")).toBe("First in Nov 2026");
  });
});

describe("when a month can be decided", () => {
  it("is the Monday after its last week, always from the 1st to the 7th of the next month", () => {
    expect(monthClosesOn("2026-12-01")).toBe("2027-01-04");
    expect(monthClosesOn("2026-11-01")).toBe("2026-12-07");
    // 1 February 2027 is a Monday.
    expect(monthClosesOn("2027-01-01")).toBe("2027-02-01");
    let m = "2026-01-01";
    for (let i = 0; i < 60; i++) {
      const d = monthClosesOn(m);
      expect(weekdayIndex(d)).toBe(0);
      expect(monthOf(d)).toBe(nextMonth(m));
      expect(Number(d.slice(8))).toBeLessThanOrEqual(7);
      m = nextMonth(m);
    }
  });
});
