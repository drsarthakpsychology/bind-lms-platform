import { describe, expect, it } from "vitest";
import { ONE_TEAM, sessionStats } from "./one-team";
import { opdDays, type GenDay } from "./opd";
import { checkPlan, makeSchedule, makeupOptions, applyEdit, regiveDays, repairPlan, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { TEAM_RULE } from "./team-plan";

const id = (i: number) => `u${String(i).padStart(3, "0")}`;
const period = (to = "2027-02-22", from = "2026-12-24"): GenDay[] =>
  opdDays({ seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 4, evening: 4 }])), startDate: from, endDate: to, holidays: [], from });
const student = (i: number, over: Partial<RoundStudent> = {}): RoundStudent => ({ userId: id(i), name: `Student ${i}`, joinedOn: null, timePref: i < 39 ? "morning" : "evening", weekdays: [], unavailable: [], submittedAt: "2026-12-20T10:00:00Z", lostBefore: 0, ...over });

/** Cohort 2's shape: 39 morning students in 7 teams, 15 evening in 3, 8 cases at 2 a visit, one travel pair, some with many days away. */
function input(seed = 7, days = period()): RoundInput {
  const dates = [...new Set(days.map((d) => d.date))];
  const students = Array.from({ length: 54 }, (_, i) => student(i, { unavailable: i % 5 === 0 ? dates.filter((_, k) => (k + i) % 3 === 0) : i % 7 === 0 ? dates.slice(0, 20) : [] }));
  return { seed, students, leadIds: [0, 1, 2, 3, 4, 5, 6, 39, 40, 41].map(id), days, caseTarget: 8, casesPerVisit: 2, rule: { ...TEAM_RULE }, usedNames: [], together: [[id(20), id(21)]], oneTeam: true };
}
function made(x: RoundInput): RoundPlan {
  const r = makeSchedule(x);
  if (!r.ok) throw new Error(r.reason);
  return r.plan;
}
const stats = (p: RoundPlan, from?: string) => {
  const own = new Map(p.teams.flatMap((t) => t.members.map((m) => [m, t.key] as const)));
  return sessionStats(p.visits, (u) => own.get(u) ?? null, from);
};
const datesOf = (p: RoundPlan, u: string) => p.visits.filter((v) => v.userId === u).map((v) => v.date);

describe("one team per session", () => {
  it("everyone gets 4 visits, one team in every session, 3 students in most, never alone, never on a day away", () => {
    for (const seed of [1, 2, 3]) {
      const x = input(seed);
      const p = made(x);
      expect(p.short).toEqual([]);
      expect(p.people.every((q) => q.visits === 4)).toBe(true);
      expect(checkPlan(p, x).filter((q) => q.hard)).toEqual([]);
      const s = stats(p);
      expect(s.mixed).toEqual([]);
      const n = (k: number) => (s.sizes.morning[k] ?? 0) + (s.sizes.evening[k] ?? 0);
      expect(n(1)).toBe(0);
      expect(n(5)).toBe(0);
      expect(n(3)).toBeGreaterThan(s.sessions * 0.7);
      // Travel partners come on the same days.
      expect(datesOf(p, id(20))).toEqual(datesOf(p, id(21)));
    }
  });

  it("the same input gives the same plan", () => {
    expect(made(input(9))).toEqual(made(structuredClone(input(9))));
  });

  it("too few days for 3: a 4th student comes, nobody is short", () => {
    // 42 morning days for 156 morning visits: at 3 each only 126 fit.
    const x = { ...input(4, period("2027-02-10")), students: Array.from({ length: 54 }, (_, i) => student(i)) };
    const p = made(x);
    expect(p.short).toEqual([]);
    const s = stats(p);
    expect(s.sizes.morning[4]).toBeGreaterThan(0);
    expect(s.sizes.morning[ONE_TEAM.most + 1]).toBeUndefined();
    expect(s.mixed).toEqual([]);
  });

  it("a visit is never dropped to keep the rule: teams share a session when they must", () => {
    // Two teams of two and only 4 days, everyone needs 4 visits: both teams must come every day.
    const students = [0, 1, 2, 3].map((i) => student(i));
    const p = made({ ...input(1), students, leadIds: [id(0), id(1)], together: [], days: period("2026-12-28") });
    expect(p.short).toEqual([]);
    expect(stats(p).mixed).toHaveLength(4);
  });

  it("no room at all: the student is reported short, not dropped quietly", () => {
    const x = input(2);
    const all = [...new Set(x.days.map((d) => d.date))];
    x.students = x.students.map((s) => (s.userId === id(10) ? { ...s, unavailable: all.slice(2) } : s));
    const p = made(x);
    expect(p.short).toEqual([{ userId: id(10), missing: 2 }]);
    expect(p.people.find((q) => q.userId === id(10))!.reasons).toContain("short");
  });
});

describe("keep days up to a date, redo the rest", () => {
  const x = input(5);
  const mixed = made({ ...x, oneTeam: false });

  it("kept days stay and count towards the 4; later days follow the rule; teams and leads stay", () => {
    const keep = "2026-12-31";
    const next = regiveDays(mixed, x, keep);
    const key = (p: RoundPlan) => p.visits.filter((v) => v.date <= keep).map((v) => `${v.userId}|${v.date}|${v.batch}`).sort();
    expect(key(next)).toEqual(key(mixed));
    expect(next.people.every((q) => q.visits === 4)).toBe(true);
    expect(stats(next, "2027-01-01").mixed).toEqual([]);
    expect(stats(mixed, "2027-01-01").mixed.length).toBeGreaterThan(0);
    expect(next.teams.map((t) => [t.key, t.name, t.leadId, t.members])).toEqual(mixed.teams.map((t) => [t.key, t.name, t.leadId, t.members]));
  });

  it("a lost day goes to the student's own team, not to another team's session", () => {
    const p = regiveDays(mixed, x, "2026-12-23");
    const v = p.visits.find((q) => q.date > "2027-01-05" && q.date < "2027-01-20")!;
    const y = { ...x, students: x.students.map((s) => (s.userId === v.userId ? { ...s, unavailable: [...s.unavailable, v.date] } : s)) };
    const r = repairPlan(p, y, "2026-12-24");
    expect(r.moves).toHaveLength(1);
    expect(r.moves[0]).toMatchObject({ guest: false });
    expect(stats(r.plan).mixed).toEqual([]);
    // A move by hand keeps working on such a plan.
    const o = makeupOptions(p, x, v.userId, v.date)[0]!;
    expect(applyEdit(p, x, { action: "visit", userId: v.userId, fromDate: v.date, toDate: o.date, toBatch: o.batch })).not.toBe(p);
  });
});
