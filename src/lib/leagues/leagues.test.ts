import { describe, expect, it } from "vitest";
import { daysLeftInWeek, leagueWeek, monthLabel, nextMonth, previousMonth, weekOf } from "./week";
import { difficultyOf } from "./points";
import { balanceOf, canRepair, lookString, parseLook, repairStreak } from "./shop";
import { emptyState } from "@/lib/learn/engine";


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

describe("shop", () => {
  it("parses and writes looks", () => {
    expect(parseLook("frame-blue|title-fill|junk")).toEqual({ frame: "frame-blue", title: "title-fill" });
    expect(lookString({ frame: null, title: "title-blue" })).toBe("title-blue");
    expect(lookString({ frame: null, title: null })).toBeNull();
  });
  it("spends from Learn XP plus the ledger", () => {
    expect(balanceOf(500, [{ amount: 50 }, { amount: -60 }])).toBe(490);
    expect(balanceOf(10, [{ amount: -60 }])).toBe(0);
  });
  it("repairs a streak lost in the last 2 days, once a week", () => {
    const streak = { count: 12, best: 12, lastDay: "2026-11-03", freezes: 0 };
    expect(canRepair(streak, "2026-11-04", false)).toMatchObject({ ok: false }); // still alive
    expect(canRepair(streak, "2026-11-06", false)).toEqual({ ok: true, count: 12 }); // missed 4th and 5th
    expect(canRepair(streak, "2026-11-07", false)).toMatchObject({ ok: false }); // missed 3 days
    expect(canRepair(streak, "2026-11-06", true)).toMatchObject({ ok: false });
    const s = repairStreak({ ...emptyState(), streak }, "2026-11-06");
    expect(s.streak.lastDay).toBe("2026-11-05");
    expect(s.streak.count).toBe(12);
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
