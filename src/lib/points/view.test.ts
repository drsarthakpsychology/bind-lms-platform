import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null, createClient: async () => null }));

import type { WeekPoints, Weeks } from "./rules";
import { buildBoard, type BoardPeople } from "./view";

const W = "2026-12-21";
const LAST = "2026-12-14";
const wp = (total: number): WeekPoints => ({ questions: total, days: 0, cases: 0, attendance: 0, total, mask: 0 });
const weeksOf = (x: Record<string, Record<string, number>>): Weeks => new Map(Object.entries(x).map(([w, p]) => [w, new Map(Object.entries(p).map(([u, n]) => [u, wp(n)]))]));
const person = (id: string, cohortIds = ["c2"], extra = {}) => ({ id, fullName: `Full ${id}`, shortName: `${id.toUpperCase()} S.`, alias: null, title: null, look: null, cohortIds, ...extra });
const streak = { days: 0, todayDone: false, restLeft: true, week: [] };
const people = (o: Partial<BoardPeople> = {}): BoardPeople => ({ students: ["a", "b", "c", "d", "e", "f"].map((x) => person(x)), batches: [{ id: "c2", name: "Cohort 2" }], teams: [], hidden: [], canHide: true, ...o });
const board = (userId: string, weeks: Weeks, p = people()) => buildBoard({ userId, today: "2026-12-23", week: W, weeks, people: p, streak });
const week = { a: 90, b: 80, c: 70, d: 40, e: 30, f: 0 };

describe("the leaderboard one student sees", () => {
  it("my two numbers, the first three, me and my neighbours, and how far the next place is", () => {
    const d = board("e", weeksOf({ [W]: week, [LAST]: { e: 25 } }));
    expect(d.me).toMatchObject({ week: 30, weekMax: 100, allTime: 55 });
    expect(d.boards[0].rows).toEqual([
      { rank: 1, name: "A S.", points: 90, me: false },
      { rank: 2, name: "B S.", points: 80, me: false },
      { rank: 3, name: "C S.", points: 70, me: false },
      { rank: null, name: "D S.", points: 40, me: false },
      { rank: null, name: "E S.", points: 30, me: true },
    ]);
    expect(d.boards[0].line).toBe("10 points to the next place.");
    expect(d.weekLine).toBe("New week in 5 days");
  });

  it("no ids, no full names, no number of students, no last place anywhere in the answer", () => {
    const text = JSON.stringify(board("e", weeksOf({ [W]: week })));
    expect(text).not.toMatch(/Full |"(id|userId|total|rank)":"[a-f]"|last place/);
    expect(text).not.toContain("Full");
  });

  it("someone with no points is invited, not placed", () => {
    const d = board("f", weeksOf({ [W]: week }));
    expect(d.boards[0].rows).toHaveLength(3);
    expect(d.boards[0].line).toBe("Your first points this week put you on the board.");
  });

  it("a hidden name shows as a classmate to others, with no title or frame, and as itself to its owner", () => {
    const p = people({ hidden: ["a"], students: people().students.map((s) => (s.id === "a" ? { ...s, title: "First in Nov 2026", look: "frame-blue" } : s)) });
    const others = board("e", weeksOf({ [W]: week }), p).boards[0].rows[0];
    expect(others).toEqual({ rank: 1, name: "A classmate", points: 90, me: false });
    const own = board("a", weeksOf({ [W]: week }), p);
    expect(own.boards[0].rows[0]).toMatchObject({ name: "A S.", me: true, note: "First in Nov 2026" });
    expect(own.me.hidden).toBe(true);
  });

  it("running batches only, and never another batch's names", () => {
    const p = people({ students: [...people().students, person("old", ["c1"])] });
    const d = board("old", weeksOf({ [W]: { ...week, old: 95 } }), p);
    expect(d).toMatchObject({ batch: null, boards: [], winners: [] });
    expect(d.me.week).toBe(95);
    expect(JSON.stringify(board("a", weeksOf({ [W]: { ...week, old: 95 } }), p))).not.toContain("OLD");
  });

  it("a tiny batch is not shown; a board waits for three people with points", () => {
    expect(board("a", weeksOf({ [W]: week }), people({ students: ["a", "b", "c", "d"].map((x) => person(x)) })).boards).toEqual([]);
    expect(board("a", weeksOf({ [W]: { a: 9, b: 4 } })).boards[0]).toMatchObject({ rows: [], line: null });
  });

  it("OPD teams of this batch by average, my team marked; last week's winners by name", () => {
    const teams = [
      { id: "t1", batch: "c2", name: "Team Pons", members: ["a", "b", "f"] },
      { id: "t2", batch: "c2", name: "Team Cortex", members: ["c", "d", "e"] },
      { id: "t3", batch: "c1", name: "Team Old", members: ["x", "y", "z"] },
    ];
    const d = board("e", weeksOf({ [W]: week, [LAST]: { b: 60, c: 60, d: 10 } }), people({ teams }));
    expect(d.boards[2].rows.map((r) => [r.name, r.points, r.me])).toEqual([["Team Pons", 56.7, false], ["Team Cortex", 46.7, true]]);
    expect(d.winners).toEqual([{ id: "week", label: "Most points", names: ["B S.", "C S."] }, { id: "teams", label: "Best OPD team", names: ["Team Cortex"] }]);
    expect(JSON.stringify(d)).not.toContain("Team Old");
  });

  it("most improved says what is missing in plain words", () => {
    const past = { [LAST]: { a: 40 }, "2026-12-07": { a: 40 } };
    expect(board("a", weeksOf({ [W]: { a: 30 }, ...past })).boards[1].line).toBe("Your usual week is 40 points. 15 more points and you are on this board.");
    expect(board("a", weeksOf({ [W]: { a: 70 }, ...past })).boards[1]).toMatchObject({ rows: [{ rank: 1, points: 50, me: true }], line: "Your usual week is 40 points. This week you have 70." });
    expect(board("b", weeksOf({ [W]: { b: 70 } })).boards[1].line).toBe("You join here after two weeks with points.");
  });
});
