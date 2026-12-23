import { describe, expect, it, vi } from "vitest";
import { ONE_TEAM, sessionStats } from "./one-team";
import { opdDays, type GenDay } from "./opd";
import { checkPlan, makeSchedule, makeupOptions, applyEdit, regiveDays, repairPlan, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { TEAM_RULE } from "./team-plan";

// Many seeds: slower than 20 seconds when the machine is busy.
vi.setConfig({ testTimeout: 120_000 });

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
  it("everyone gets 4 visits, partners on the same days, 2 or 3 students, nearly always one team, never on a day away", () => {
    for (const seed of [1, 2, 3]) {
      const x = input(seed);
      const p = made(x);
      expect(p.short).toEqual([]);
      expect(p.people.every((q) => q.visits === 4)).toBe(true);
      expect(checkPlan(p, x).filter((q) => q.hard)).toEqual([]);
      const s = stats(p);
      // 156 morning visits need exactly 3 on each of 52 days, and teams of 5 or 6 do not divide by 3 with days away: a few days are shared.
      expect(s.mixed.length).toBeLessThanOrEqual(6);
      const n = (k: number) => (s.sizes.morning[k] ?? 0) + (s.sizes.evening[k] ?? 0);
      expect(n(1)).toBe(0);
      expect(n(4)).toBeLessThanOrEqual(3); // every seat at 3 is needed here, so each session of 2 needs a 4th elsewhere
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

describe("travel partners and time of day come first", () => {
  it("partners who can share few days share them all and are reported short, never sent apart", () => {
    const x = input(3);
    const all = [...new Set(x.days.map((d) => d.date))];
    // Three days in common only.
    x.students = x.students.map((s) => (s.userId === id(20) ? { ...s, unavailable: all.slice(20) } : s.userId === id(21) ? { ...s, unavailable: all.filter((_, i) => i < 17) } : s));
    const p = made(x);
    expect(datesOf(p, id(20))).toEqual(datesOf(p, id(21)));
    expect(datesOf(p, id(20))).toHaveLength(3);
    expect(p.short.map((q) => q.userId).sort()).toEqual([id(20), id(21)]);
  });

  it("partners stay together with the one team rule off, and across two teams kept as they are", () => {
    const off = made({ ...input(3), oneTeam: false });
    expect(datesOf(off, id(20))).toEqual(datesOf(off, id(21)));
    const x = input(3);
    const base = made({ ...x, together: [] });
    const teamOf = (u: string) => base.teams.find((t) => t.members.includes(u))!;
    const mate = base.teams.find((t) => t.batch === "morning" && t !== teamOf(id(20)))!.members[1]!;
    const p = regiveDays(base, { ...x, together: [[id(20), mate]] }, "2026-12-23");
    expect(datesOf(p, id(20))).toEqual(datesOf(p, mate));
    expect(p.people.find((q) => q.userId === mate)!.visits).toBe(4);
  });

  it("partners who asked for different times each keep their own, and the admin is told", () => {
    const x = { ...input(3), together: [[id(20), id(45)]] };
    const p = made(x);
    expect(p.people.find((q) => q.userId === id(20))!.batch).toBe("morning");
    expect(p.people.find((q) => q.userId === id(45))!.batch).toBe("evening");
    expect(checkPlan(p, x).find((q) => q.code === "apart")).toMatchObject({ hard: false });
    expect(p.visits.every((v) => v.batch === (Number(v.userId.slice(1)) < 39 ? "morning" : "evening"))).toBe(true);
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
    expect(stats(next, "2027-01-01").mixed.length).toBeLessThan(stats(mixed, "2027-01-01").mixed.length / 3);
    expect(next.teams.map((t) => [t.key, t.name, t.leadId, t.members])).toEqual(mixed.teams.map((t) => [t.key, t.name, t.leadId, t.members]));
  });

  it("a kept or logged session with more than 4 students is no problem; a new day in a full one still is", () => {
    const keep = "2026-12-31";
    // Five students already come on 29 Dec, by hand.
    const day = "2026-12-29";
    const five = mixed.teams.filter((t) => t.batch === "morning").flatMap((t) => t.members).filter((u) => !x.students.find((q) => q.userId === u)!.unavailable.includes(day)).slice(0, 5);
    const plan: RoundPlan = { ...mixed, visits: [...mixed.visits.filter((v) => v.date !== day && !(five.includes(v.userId) && v.date <= keep)), ...five.map((userId) => ({ userId, date: day, batch: "morning" as const, teamKey: mixed.teams.find((t) => t.members.includes(userId))!.key, guest: false }))] };
    const next = regiveDays(plan, x, keep);
    const fixedVisits = next.visits.filter((v) => v.date <= keep);
    expect(fixedVisits.filter((v) => v.date === day)).toHaveLength(5);
    expect(checkPlan(next, { ...x, fixedVisits }).filter((q) => q.hard)).toEqual([]);
    expect(checkPlan(next, { ...x, fixedVisits: fixedVisits.slice(0, -1).filter((v) => v.userId !== five[0]) }).some((q) => q.code === "seats")).toBe(true);
  });

  it("cases already logged count: no day is given that the repair would take off again", () => {
    const keep = "2026-12-26";
    const from = "2026-12-27";
    const v = mixed.visits.find((q) => q.date <= keep)!;
    const mine = mixed.visits.filter((q) => q.userId === v.userId && q.date <= keep);
    const logged = new Set([`${v.userId}|${v.date}`]);
    const done = new Map([[v.userId, 5]]); // 5 of 8 cases: 2 visits left, not 3
    const next = regiveDays(mixed, x, keep, { done, logged, from });
    expect(next.visits.filter((q) => q.userId === v.userId && q.date > keep)).toHaveLength(2);
    expect(next.short.map((q) => q.userId)).not.toContain(v.userId);
    expect(mine.length).toBeGreaterThan(0);
    const r = repairPlan(next, x, from, logged, done);
    expect(r.trimmed).toEqual([]);
    expect(r.changed).toBe(false);
  });

  it("a lost day goes to the student's own team, not to another team's session", () => {
    const p = regiveDays(mixed, x, "2026-12-23");
    const v = p.visits.find((q) => q.date > "2027-01-05" && q.date < "2027-01-20")!;
    const y = { ...x, students: x.students.map((s) => (s.userId === v.userId ? { ...s, unavailable: [...s.unavailable, v.date] } : s)) };
    const r = repairPlan(p, y, "2026-12-24");
    expect(r.moves).toHaveLength(1);
    expect(r.moves[0]).toMatchObject({ guest: false });
    expect(stats(r.plan).mixed.length).toBeLessThanOrEqual(stats(p).mixed.length);
    // A move by hand keeps working on such a plan.
    const o = makeupOptions(p, x, v.userId, v.date)[0]!;
    expect(applyEdit(p, x, { action: "visit", userId: v.userId, fromDate: v.date, toDate: o.date, toBatch: o.batch })).not.toBe(p);
  });
});
