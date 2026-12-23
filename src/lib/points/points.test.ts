import { describe, expect, it } from "vitest";
import { allTime, countDays, daysOf, NO_FACTS, PART, PART_KEYS, POINTS_TABLE, tally, WEEK_MAX, weekPoints, type Fact, type WeekPoints, type Weeks } from "./rules";
import { boardRows, improvement, improvedScores, rank, teamScores, weekScores } from "./board";
import { daysInARow, streakOf } from "./streak";

const W = "2026-12-21"; // a Monday
const wp = (total: number, mask = 0): WeekPoints => ({ questions: total, days: 0, cases: 0, attendance: 0, total, mask });
const weeksOf = (x: Record<string, Record<string, number>>): Weeks => new Map(Object.entries(x).map(([w, p]) => [w, new Map(Object.entries(p).map(([u, t]) => [u, wp(t)]))]));

describe("points of a week", () => {
  it("adds to 100 and the sheet says the same limits", () => {
    expect(WEEK_MAX).toBe(100);
    expect(POINTS_TABLE.map((r) => [r.key, r.max])).toEqual(PART_KEYS.map((k) => [k, PART[k].max]));
  });
  it("nobody wins by tapping easy things", () => {
    expect(weekPoints({ ...NO_FACTS, easy: 700 }).total).toBe(10);
    expect(weekPoints({ ...NO_FACTS, easy: 700, medium: 300 }).total).toBe(35);
  });
  it("each part stops at its own limit", () => {
    expect(weekPoints({ hard: 50, medium: 50, easy: 50, days: 0b1111111, cases: 9, attended: 9 })).toMatchObject({ questions: 35, days: 25, cases: 20, attendance: 20, total: 100 });
    expect(weekPoints({ hard: 2, medium: 1, easy: 3, days: 0b101, cases: 1, attended: 1 }).total).toBe(8 + 2 + 3 + 10 + 10 + 10);
  });
  it("bad numbers earn nothing", () => expect(weekPoints({ hard: NaN, medium: -4, easy: Infinity, days: 0, cases: -1, attended: 0 }).total).toBe(0));
});

describe("week edges", () => {
  const right = (day: string): Fact => ({ kind: "right", user: "a", day, level: 3 });
  it("Sunday belongs to the week before Monday", () => {
    const w = tally([right("2026-12-20"), right("2026-12-21")], "2026-12-23");
    expect([...w.keys()].sort()).toEqual(["2026-12-14", W]);
    expect(w.get("2026-12-14")!.get("a")).toMatchObject({ questions: 4, days: 5, mask: 1 << 6 });
    expect(w.get(W)!.get("a")).toMatchObject({ questions: 4, days: 5, mask: 1 });
  });
  it("a day still to come earns nothing yet, a year change is one week", () => {
    expect(tally([{ kind: "attended", user: "a", day: "2026-12-26" }], "2026-12-23").size).toBe(0);
    expect([...tally([right("2026-12-31"), right("2027-01-01")], "2027-01-02").keys()]).toEqual(["2026-12-28"]);
  });
  it("an accepted case is points but not a study day; a class is both", () => {
    const w = tally([{ kind: "cases", user: "a", day: W, n: 2 }, { kind: "attended", user: "b", day: W }], "2026-12-23").get(W)!;
    expect(w.get("a")).toMatchObject({ cases: 20, days: 0, mask: 0 });
    expect(w.get("b")).toMatchObject({ attendance: 10, days: 5, mask: 1 });
  });
  it("all time is every week added up", () => {
    expect(allTime(weeksOf({ [W]: { a: 40 }, "2026-12-14": { a: 30, b: 9 } }), "a")).toBe(70);
    expect([...daysOf(new Map([[W, new Map([["a", wp(5, 0b1000001)]])]]), "a")]).toEqual([W, "2026-12-27"]);
    expect(countDays(0b1000001)).toBe(2);
  });
});

describe("the board", () => {
  const scores = new Map(Object.entries({ a: 90, b: 80, c: 80, d: 70, e: 60, f: 50, g: 40, h: 30, i: 20, z: 0 }));
  it("the same score shares a place and zero is not listed", () => {
    expect(rank(scores).map((r) => [r.id, r.rank])).toEqual([["a", 1], ["b", 2], ["c", 2], ["d", 4], ["e", 5], ["f", 6], ["g", 7], ["h", 8], ["i", 9]]);
  });
  it("shows the first three, me and my neighbours, and no place in the lower half", () => {
    const rows = boardRows(rank(scores), "h", (id) => ({ name: id }));
    expect(rows.map((r) => [r.rank, r.name, r.me, Boolean(r.gap)])).toEqual([[1, "a", false, false], [2, "b", false, false], [2, "c", false, false], [null, "g", false, true], [null, "h", true, false], [null, "i", false, false]]);
  });
  it("the person with the fewest points is never given a place or called last", () => {
    const me = boardRows(rank(scores), "i", (id) => ({ name: id })).find((r) => r.me)!;
    expect(me.rank).toBeNull();
  });
  it("someone with no points sees only the first three; a big tie at the top stays short", () => {
    expect(boardRows(rank(scores), "z", (id) => ({ name: id }))).toHaveLength(3);
    expect(boardRows(rank(new Map(Array.from({ length: 30 }, (_, i) => [`p${i}`, 100]))), "nobody", (id) => ({ name: id }))).toHaveLength(5);
  });
  it("scores of a week that has none are zero", () => expect([...weekScores(new Map(), W, ["a"]).values()]).toEqual([0]));
});

describe("most improved", () => {
  const past = (n: number, id = "a") => ({ "2026-12-14": { [id]: n }, "2026-12-07": { [id]: n } });
  it("needs two past weeks with points", () => {
    expect(improvement(weeksOf({ [W]: { a: 90 }, "2026-12-14": { a: 10 } }), W, "a")).toBeNull();
  });
  it("strong and new students have the same chance", () => {
    const strong = improvement(weeksOf({ [W]: { a: 90 }, ...past(85) }), W, "a")!;
    const weak = improvement(weeksOf({ [W]: { a: 50 }, ...past(25) }), W, "a")!;
    expect(strong.score).toBe(33);
    expect(weak.score).toBe(33);
    expect(weak.gain).toBe(25);
  });
  it("a week away does not lower the usual week, so slacking first does not pay", () => {
    expect(improvement(weeksOf({ [W]: { a: 60 }, "2026-12-14": {}, "2026-12-07": { a: 40 }, "2026-11-30": { a: 60 } }), W, "a")).toMatchObject({ usual: 50, gain: 10, score: 20 });
  });
  it("a small wobble or a lower week is not on the board", () => {
    expect(improvedScores(weeksOf({ [W]: { a: 43 }, ...past(40) }), W, ["a"]).get("a")).toBe(0);
    expect(improvement(weeksOf({ [W]: { a: 10 }, ...past(40) }), W, "a")!.score).toBe(0);
    expect(improvement(weeksOf({ [W]: { a: 100 }, ...past(95) }), W, "a")!.score).toBe(50);
  });
});

describe("OPD teams", () => {
  const weeks = weeksOf({ [W]: { a: 60, b: 60, c: 60, d: 90, e: 90 } });
  const t = (id: string, members: string[]) => ({ id, name: id, members });
  it("average a member, members with no points count, size does not matter", () => {
    const s = teamScores(weeks, W, [t("small", ["a", "b", "c"]), t("big", ["d", "e", "x", "y"])]);
    expect(Object.fromEntries(s)).toEqual({ small: 60, big: 45 });
  });
  it("tiny teams and a lone team are not shown", () => {
    expect(teamScores(weeks, W, [t("small", ["a", "b", "c"]), t("two", ["d", "e"])]).size).toBe(0);
  });
});

describe("days in a row with a rest day", () => {
  const s = (...d: string[]) => new Set(d.map((x) => `2026-12-${x}`));
  const T = "2026-12-23"; // Wednesday
  it("one missed day a week is forgiven and does not add to the count", () => {
    expect(daysInARow(s("20", "21", "23"), T)).toBe(3);
    expect(daysInARow(s("21", "22"), T)).toBe(2); // today still open
  });
  it("two missed days in one week start again, one on each side of Monday does not", () => {
    expect(daysInARow(s("14", "15", "18", "19", "20", "21", "22", "23"), T)).toBe(6);
    expect(daysInARow(s("18", "19", "22", "23"), T)).toBe(4); // Sunday 20 and Monday 21: two weeks
  });
  it("nothing done is zero, and a long gap ends it", () => {
    expect(daysInARow(new Set(), T)).toBe(0);
    expect(daysInARow(s("10", "11"), T)).toBe(0);
  });
  it("the week strip: done, rest, today, later", () => {
    const r = streakOf(s("19", "20", "22"), T);
    expect(r.week.map((d) => d.state)).toEqual(["rest", "done", "today", "later", "later", "later", "later"]);
    expect(r).toMatchObject({ days: 3, todayDone: false, restLeft: false });
    expect(streakOf(s("23"), T).week[0].state).toBe("later"); // before the first day ever nothing was missed
  });
});
