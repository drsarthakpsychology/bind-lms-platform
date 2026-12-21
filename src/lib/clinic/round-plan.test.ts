import { describe, expect, it } from "vitest";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { opdDays, type GenDay } from "./opd";
import {
  applyEdit,
  checkPlan,
  makeSchedule,
  makeScheduleWith,
  makeupOptions,
  mulberry32,
  planStats,
  roomCheck,
  suggestLeads,
  type RoundInput,
  type RoundPlan,
  type RoundStudent,
} from "./round-plan";
import { TEAM_RULE } from "./team-plan";
import { weekday } from "./time";

const RULE = { min: TEAM_RULE.min, target: TEAM_RULE.target, max: TEAM_RULE.max };
const SIDES: ClinicBatch[] = ["morning", "evening"];

/** Mon to Sat, morning and evening, `seats` each, 4 Jan to 28 Feb 2027. */
function window(seats = 7, from = "2027-01-04", to = "2027-02-28", weekdays = [1, 2, 3, 4, 5, 6]): GenDay[] {
  const row = { morning: seats, evening: seats };
  const s = Object.fromEntries(weekdays.map((d) => [String(d), row]));
  return opdDays({ seats: s, startDate: from, endDate: to, holidays: [], from });
}

const id = (i: number) => `u${String(i).padStart(3, "0")}`;

function student(i: number, over: Partial<RoundStudent> = {}): RoundStudent {
  return { userId: id(i), name: `Student ${i}`, joinedOn: null, timePref: "morning", weekdays: [], unavailable: [], submittedAt: `2026-12-1${i % 10}T10:00:${String(i % 60).padStart(2, "0")}Z`, lostBefore: 0, ...over };
}

/** Random cohort: `morningShare` of the answers say morning, some either, some never answered. */
function cohort(n: number, seed: number, opts: { morningShare?: number; days?: GenDay[]; noAnswer?: number } = {}): RoundInput {
  const rng = mulberry32(seed * 7919 + n);
  const days = opts.days ?? window();
  const dates = [...new Set(days.map((d) => d.date))];
  const students: RoundStudent[] = [];
  for (let i = 0; i < n; i++) {
    const r = rng();
    const none = rng() < (opts.noAnswer ?? 0.1);
    const timePref = none ? null : r < 0.15 ? "either" : rng() < (opts.morningShare ?? 0.55) ? "morning" : "evening";
    const weekdays = none ? [] : [1, 2, 3, 4, 5, 6].filter(() => rng() < 0.45);
    const unavailable = none ? [] : dates.filter(() => rng() < 0.08).slice(0, 8);
    const joinedOn = rng() < 0.05 ? dates[Math.floor(rng() * 10)]! : null;
    students.push(student(i, { timePref, weekdays, unavailable, joinedOn, submittedAt: none ? null : `2026-12-15T${String(Math.floor(rng() * 24)).padStart(2, "0")}:00:00Z`, lostBefore: rng() < 0.1 ? 1 : 0 }));
  }
  const by = (p: RoundStudent["timePref"] | "flex") => students.filter((s) => (p === "flex" ? s.timePref === "either" || s.timePref === null : s.timePref === p));
  const pick = (list: RoundStudent[]) => list.slice(0, Math.ceil(list.length / 6)).map((s) => s.userId);
  const leadIds = [...pick(by("morning")), ...pick(by("evening")), ...pick(by("flex"))];
  return { seed, students, leadIds, days, caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] };
}

function ok(input: RoundInput): RoundPlan {
  const r = makeSchedule(input);
  if (!r.ok) throw new Error(`${r.reason} ${r.batch ?? ""} ${r.more ?? ""}`);
  return r.plan;
}

/** The seven hard rules, checked here on their own (not through checkPlan). */
function hardRules(plan: RoundPlan, input: RoundInput): string[] {
  const bad: string[] = [];
  const byId = new Map(input.students.map((s) => [s.userId, s]));
  const fixed = new Set((input.fixedVisits ?? []).map((f) => `${f.userId}|${f.date}|${f.batch}`));
  // 1
  for (const v of plan.visits) {
    const s = byId.get(v.userId)!;
    if (fixed.has(`${v.userId}|${v.date}|${v.batch}`)) continue;
    if (s.unavailable.includes(v.date)) bad.push(`away ${v.userId} ${v.date}`);
    if (s.joinedOn && v.date < s.joinedOn) bad.push(`before join ${v.userId} ${v.date}`);
  }
  // 2
  const leadsSeen = new Map<string, number>();
  for (const t of plan.teams) {
    if (!t.leadId) {
      bad.push(`no lead ${t.key}`);
      continue;
    }
    leadsSeen.set(t.leadId, (leadsSeen.get(t.leadId) ?? 0) + 1);
    if (!t.members.includes(t.leadId)) bad.push(`lead not member ${t.key}`);
  }
  for (const l of new Set(input.leadIds)) if (leadsSeen.get(l) !== 1) bad.push(`lead ${l} leads ${leadsSeen.get(l) ?? 0}`);
  // 3
  const teamOf = new Map<string, (typeof plan.teams)[number]>();
  for (const t of plan.teams) for (const m of t.members) {
    if (teamOf.has(m)) bad.push(`two teams ${m}`);
    teamOf.set(m, t);
  }
  for (const v of plan.visits) if (!fixed.has(`${v.userId}|${v.date}|${v.batch}`) && teamOf.get(v.userId)!.batch !== v.batch) bad.push(`batch ${v.userId} ${v.date}`);
  for (const p of plan.people) if (teamOf.get(p.userId)!.batch !== p.batch) bad.push(`person batch ${p.userId}`);
  // 4
  for (const b of SIDES) {
    const ns = plan.teams.filter((t) => t.batch === b).map((t) => t.members.length);
    if (ns.length && Math.max(...ns) - Math.min(...ns) > 1) bad.push(`sizes ${b} ${ns.join(",")}`);
    if (ns.some((n) => n > RULE.max)) bad.push(`over max ${b}`);
  }
  // 5
  const seats = new Map(input.days.map((d) => [`${d.date}|${d.batch}`, d.seats]));
  const used = new Map<string, number>();
  for (const v of plan.visits) used.set(`${v.date}|${v.batch}`, (used.get(`${v.date}|${v.batch}`) ?? 0) + 1);
  for (const [k, n] of used) if (n > (seats.get(k) ?? 0)) bad.push(`seats ${k} ${n}`);
  // 6
  const once = new Set<string>();
  for (const v of plan.visits) {
    if (once.has(`${v.userId}|${v.date}`)) bad.push(`twice ${v.userId} ${v.date}`);
    once.add(`${v.userId}|${v.date}`);
  }
  // 7
  const have = new Set(plan.visits.map((v) => `${v.userId}|${v.date}|${v.batch}`));
  for (const f of fixed) if (!have.has(f)) bad.push(`fixed moved ${f}`);
  // everyone placed
  for (const s of input.students) if (!teamOf.has(s.userId)) bad.push(`not placed ${s.userId}`);
  return bad;
}

const shuffled = <T,>(list: readonly T[], seed: number) => {
  const rng = mulberry32(seed);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

const membership = (plan: RoundPlan) => plan.teams.map((t) => [...t.members].sort().join(",")).sort();

describe("mulberry32", () => {
  it("is repeatable and stays in [0, 1)", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(mulberry32(43)()).not.toBe(xs[0]);
  });
});

describe("makeSchedule: same input, same plan", () => {
  it("gives a deep-equal plan for the same seed, also with the input shuffled", () => {
    const input = cohort(66, 5);
    const a = ok(input);
    const b = ok(structuredClone(input));
    expect(b).toEqual(a);
    const c = ok({ ...input, students: shuffled(input.students, 1), leadIds: shuffled(input.leadIds, 2), days: shuffled(input.days, 3) });
    expect(c).toEqual(a);
  });

  it("gives other teams for another seed", () => {
    const input = cohort(66, 5);
    expect(membership(ok({ ...input, seed: 6 }))).not.toEqual(membership(ok(input)));
  });
});

describe("makeSchedule: hard rules over many seeds", () => {
  for (const n of [66, 83]) {
    it(`holds every hard rule for ${n} students over 200 seeds`, () => {
      for (let seed = 1; seed <= 200; seed++) {
        const input = cohort(n, seed, { morningShare: seed % 3 === 0 ? 0.8 : seed % 3 === 1 ? 0.3 : 0.55 });
        const plan = ok(input);
        expect(hardRules(plan, input), `seed ${seed}`).toEqual([]);
        expect(checkPlan(plan, input).filter((p) => p.hard), `seed ${seed}`).toEqual([]);
        expect(plan.stats.awayClashes).toBe(0);
        expect(plan.people).toHaveLength(n);
      }
    });
  }

  it("holds the rules with uneven splits, no answers, a fully away student and too few days", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const days = seed % 2 ? window(7, "2027-01-04", "2027-01-17", [1, 3, 5]) : window(14);
      const input = cohort(seed % 2 ? 66 : 83, seed, { morningShare: 0.9, noAnswer: 0.3, days });
      const allDates = [...new Set(days.map((d) => d.date))];
      input.students[seed % input.students.length] = { ...input.students[seed % input.students.length]!, unavailable: allDates };
      const plan = ok(input);
      expect(hardRules(plan, input), `seed ${seed}`).toEqual([]);
      const away = plan.people.find((p) => p.userId === input.students[seed % input.students.length]!.userId)!;
      expect(away.visits).toBe(0);
      expect(plan.short.some((s) => s.userId === away.userId)).toBe(plan.visitsEach > 0);
    }
  });
});

describe("visits", () => {
  it("gives everyone 4 visits when there is room", () => {
    const input = cohort(66, 11);
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    const plan = ok(input);
    expect(plan.visitsEach).toBe(4);
    expect(plan.people.every((p) => p.visits === 4 && p.cases === 8)).toBe(true);
    expect(plan.short).toEqual([]);
    expect(plan.stats.cases).toMatchObject({ visits: 4, min: 4, max: 4, below: [] });
  });

  it("gives everyone the same lower number when there are too few OPD days", () => {
    // Two weeks of Mon, Wed, Fri: 6 sessions a side, seats for one team each.
    const input = cohort(66, 12, { days: window(7, "2027-01-04", "2027-01-17", [1, 3, 5]) });
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    const plan = ok(input);
    expect(plan.visitsEach).toBeLessThan(4);
    const counts = new Set(plan.people.map((p) => p.visits));
    expect([...counts]).toEqual([plan.visitsEach]);
  });

  it("gives a make-up day with another team to a student away on a team day", () => {
    const input = cohort(40, 13);
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    const first = ok(input);
    const someone = first.people.find((p) => !first.teams.some((t) => t.leadId === p.userId))!;
    const team = first.teams.find((t) => t.key === someone.teamKey)!;
    const awayOn = team.days[0]!;
    input.students = input.students.map((s) => (s.userId === someone.userId ? { ...s, unavailable: [awayOn] } : s));
    const plan = ok(input);
    const me = plan.people.find((p) => p.userId === someone.userId)!;
    expect(plan.visits.some((v) => v.userId === me.userId && v.date === awayOn)).toBe(false);
    expect(me.visits).toBe(plan.visitsEach);
  });
});

describe("time of day", () => {
  const base = (): RoundInput => {
    // 10 morning, 2 evening, one lead each side: morning holds 7, so 3 move.
    const students = [
      ...Array.from({ length: 10 }, (_, i) => student(i, { timePref: "morning", submittedAt: `2026-12-15T10:${String(i).padStart(2, "0")}:00Z` })),
      student(20, { timePref: "evening" }),
      student(21, { timePref: "evening" }),
    ];
    return { seed: 1, students, leadIds: [id(0), id(20)], days: window(), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] };
  };

  it("moves the students who answered latest when a side is full", () => {
    const plan = ok(base());
    const moved = plan.people.filter((p) => p.gotTime === false).map((p) => p.userId);
    expect(moved).toEqual([id(7), id(8), id(9)]);
    expect(plan.people.filter((p) => p.reasons.includes("time_full")).map((p) => p.userId)).toEqual(moved);
    expect(plan.stats.time).toEqual({ asked: 12, got: 9 });
  });

  it("protects students who lost last time", () => {
    const input = base();
    input.students = input.students.map((s) => (s.userId === id(9) ? { ...s, lostBefore: 1 } : s));
    const moved = ok(input).people.filter((p) => p.gotTime === false).map((p) => p.userId);
    expect(moved).toEqual([id(6), id(7), id(8)]);
  });

  it("never moves a lead or a locked student", () => {
    const input = base();
    input.leadIds = [id(9), id(20)];
    input.locks = { [id(8)]: `lead:${id(9)}` };
    const plan = ok(input);
    const moved = plan.people.filter((p) => p.gotTime === false).map((p) => p.userId);
    expect(moved).not.toContain(id(9));
    expect(moved).not.toContain(id(8));
    expect(moved).toHaveLength(3);
  });

  it("sends either to the lighter side", () => {
    const students = [
      ...Array.from({ length: 6 }, (_, i) => student(i, { timePref: "morning" })),
      student(10, { timePref: "evening" }),
      student(11, { timePref: "either" }),
      student(12, { timePref: "either" }),
    ];
    const plan = ok({ seed: 3, students, leadIds: [id(0), id(10)], days: window(), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] });
    expect(plan.people.find((p) => p.userId === id(11))!.batch).toBe("evening");
    expect(plan.people.find((p) => p.userId === id(12))!.batch).toBe("evening");
    expect(plan.people.find((p) => p.userId === id(11))!.gotTime).toBeNull();
  });

  it("places a student who never answered", () => {
    const students = [...Array.from({ length: 6 }, (_, i) => student(i)), student(9, { timePref: null, submittedAt: null, weekdays: [] })];
    const plan = ok({ seed: 3, students, leadIds: [id(0)], days: window(), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] });
    const p = plan.people.find((x) => x.userId === id(9))!;
    expect(p.reasons).toContain("no_answer");
    expect(p.visits).toBe(4);
    expect(plan.stats.noAnswer).toBe(1);
  });

  it("asks for more leads when both sides are full", () => {
    const students = Array.from({ length: 16 }, (_, i) => student(i));
    const r = makeSchedule({ seed: 1, students, leadIds: [id(0), id(1)], days: window(), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] });
    expect(r).toEqual({ ok: false, reason: "more_leads", batch: "morning", more: 1, students: 16, leads: 2, biggest: 8 });
  });

  it("refuses with no students, no days, or a lead who is not a student", () => {
    const base0 = { seed: 1, leadIds: [], caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] };
    expect(makeSchedule({ ...base0, students: [], days: window() })).toEqual({ ok: false, reason: "no_students" });
    expect(makeSchedule({ ...base0, students: [student(1)], leadIds: [id(1)], days: [] })).toEqual({ ok: false, reason: "no_days" });
    expect(makeSchedule({ ...base0, students: [student(1)], leadIds: ["x"], days: window() })).toEqual({ ok: false, reason: "bad_lead" });
  });
});

describe("teams", () => {
  it("keeps sizes within one inside a time of day and gives names", () => {
    const plan = ok(cohort(83, 21));
    for (const b of SIDES) {
      const s = plan.stats.sizes[b];
      expect(s.max - s.min).toBeLessThanOrEqual(1);
      expect(s.max).toBeLessThanOrEqual(7);
    }
    expect(new Set(plan.teams.map((t) => t.name)).size).toBe(plan.teams.length);
    expect(plan.teams[0]!.name).toBe("Team Cortex");
  });

  it("skips used names", () => {
    const plan = ok({ ...cohort(30, 2), usedNames: ["Team Cortex"] });
    expect(plan.teams.map((t) => t.name)).not.toContain("Team Cortex");
  });

  it("keepTeams keeps membership and puts a new student in the smallest team", () => {
    const input = cohort(30, 4, { morningShare: 1, noAnswer: 0 });
    input.students = input.students.map((s) => ({ ...s, timePref: "morning" }));
    const first = ok(input);
    const keepTeams = first.teams.map((t, i) => ({ teamId: `team-${i}`, name: t.name, batch: t.batch, leadId: t.leadId, members: t.members }));
    const later = { ...input, seed: 99, keepTeams, students: [...input.students, student(500, { timePref: "morning" })] };
    const plan = ok(later);
    for (const k of keepTeams) {
      const t = plan.teams.find((x) => x.key === k.teamId)!;
      expect(t.name).toBe(k.name);
      for (const m of k.members) expect(t.members).toContain(m);
    }
    const sizes = plan.teams.map((t) => t.members.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    expect(hardRules(plan, later)).toEqual([]);
  });

  it("locks survive a new seed", () => {
    const input = cohort(66, 8);
    const first = ok(input);
    const lockedUser = first.people.find((p) => !first.teams.some((t) => t.leadId === p.userId) && p.batch === "morning")!.userId;
    const target = first.teams.find((t) => t.batch === "morning" && !t.members.includes(lockedUser))!.key;
    for (const seed of [100, 101, 102]) {
      const plan = ok({ ...input, seed, locks: { [lockedUser]: target } });
      expect(plan.teams.find((t) => t.key === target)!.members).toContain(lockedUser);
      expect(plan.people.find((p) => p.userId === lockedUser)!.reasons).toContain("moved_by_hand");
    }
  });
});

describe("the swap phase", () => {
  const cost = (plan: RoundPlan, input: RoundInput) => {
    const byId = new Map(input.students.map((s) => [s.userId, s]));
    let c = 0;
    for (const t of plan.teams)
      for (const d of t.days)
        for (const m of t.members) {
          const s = byId.get(m)!;
          if (s.unavailable.includes(d)) c += 100;
          if (s.weekdays.length && !s.weekdays.includes(weekday(d))) c += 10;
        }
    return c;
  };

  it("never raises the total cost", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const input = cohort(66, seed);
      const plain = makeScheduleWith(input, { improve: false });
      const better = makeScheduleWith(input, { improve: true });
      if (!plain.ok || !better.ok) throw new Error("not ok");
      expect(cost(better.plan, input), `seed ${seed}`).toBeLessThanOrEqual(cost(plain.plan, input));
    }
  });

  it("beats the plain deal on a clustered cohort", () => {
    // Half tick only Mon and Tue, half only Fri and Sat; one Mon session and one Fri session a week.
    const days = window(7, "2027-01-04", "2027-02-28", [1, 5]).filter((d) => d.batch === "morning");
    const students = Array.from({ length: 24 }, (_, i) => student(i, { weekdays: i % 2 ? [1, 2] : [5, 6] }));
    const input: RoundInput = { seed: 7, students, leadIds: [id(0), id(1), id(2), id(3)], days, caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] };
    const plain = makeScheduleWith(input, { improve: false });
    const better = makeScheduleWith(input, { improve: true });
    if (!plain.ok || !better.ok) throw new Error("not ok");
    expect(cost(better.plan, input)).toBeLessThan(cost(plain.plan, input));
    expect(better.plan.stats.days.onTicked).toBeGreaterThan(plain.plan.stats.days.onTicked);
  });
});

describe("fixed visits and late joiners", () => {
  it("keeps fixed visits untouched and counts them", () => {
    const input = cohort(30, 31);
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    const first = ok(input);
    const u = first.people[3]!;
    const date = input.days.find((d) => d.batch === u.batch)!.date;
    const fixedVisits = [{ userId: u.userId, date, batch: u.batch }];
    const plan = ok({ ...input, fixedVisits });
    expect(plan.visits.filter((v) => v.userId === u.userId && v.date === date)).toHaveLength(1);
    expect(plan.people.find((p) => p.userId === u.userId)!.visits).toBe(plan.visitsEach);
    expect(hardRules(plan, { ...input, fixedVisits })).toEqual([]);
  });

  it("gives a late joiner no date before they joined", () => {
    const input = cohort(30, 32);
    input.students[5] = { ...input.students[5]!, joinedOn: "2027-02-01", unavailable: [] };
    const plan = ok(input);
    const mine = plan.visits.filter((v) => v.userId === input.students[5]!.userId);
    expect(mine.every((v) => v.date >= "2027-02-01")).toBe(true);
    expect(plan.people.find((p) => p.userId === input.students[5]!.userId)!.reasons).toContain("joined_late");
  });
});

describe("checkPlan", () => {
  const made = () => {
    const input = cohort(40, 41);
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    return { input, plan: ok(input) };
  };

  it("finds nothing on a fresh plan", () => {
    const { input, plan } = made();
    expect(checkPlan(plan, input).filter((p) => p.hard)).toEqual([]);
  });

  it("catches a new leave clash", () => {
    const { input, plan } = made();
    const v = plan.visits[0]!;
    const later = { ...input, students: input.students.map((s) => (s.userId === v.userId ? { ...s, unavailable: [v.date] } : s)) };
    const probs = checkPlan(plan, later);
    expect(probs).toContainEqual(expect.objectContaining({ code: "away", hard: true, userId: v.userId, date: v.date }));
    expect(planStats(plan, later).awayClashes).toBe(1);
  });

  it("catches a seat overflow when seats are lowered", () => {
    const { input, plan } = made();
    const v = plan.visits[0]!;
    const later = { ...input, days: input.days.map((d) => (d.date === v.date && d.batch === v.batch ? { ...d, seats: 1 } : d)) };
    const used = plan.visits.filter((x) => x.date === v.date && x.batch === v.batch).length;
    if (used > 1) expect(checkPlan(plan, later)).toContainEqual(expect.objectContaining({ code: "seats", hard: true, date: v.date }));
  });

  it("flags a lead who left", () => {
    const { input, plan } = made();
    const lead = plan.teams[0]!.leadId!;
    const later = { ...input, students: input.students.filter((s) => s.userId !== lead), leadIds: input.leadIds.filter((l) => l !== lead) };
    expect(checkPlan(plan, later)).toContainEqual(expect.objectContaining({ code: "lead_gone", hard: true, teamKey: plan.teams[0]!.key }));
  });

  it("lists a new student as not placed", () => {
    const { input, plan } = made();
    const later = { ...input, students: [...input.students, student(900)] };
    expect(checkPlan(plan, later)).toContainEqual(expect.objectContaining({ code: "not_placed", hard: false, userId: id(900) }));
  });
});

describe("applyEdit", () => {
  const made = () => {
    const input = cohort(40, 51);
    input.students = input.students.map((s) => ({ ...s, unavailable: [], joinedOn: null }));
    return { input, plan: ok(input) };
  };

  it("move changes only that student's visits, and the stats", () => {
    const { input, plan } = made();
    const u = plan.people.find((p) => !plan.teams.some((t) => t.leadId === p.userId))!;
    const to = plan.teams.find((t) => t.key !== u.teamKey && t.batch === u.batch)!;
    const next = applyEdit(plan, input, { action: "move", userId: u.userId, toTeamKey: to.key });
    expect(next).not.toBe(plan);
    expect(next.visits.filter((v) => v.userId !== u.userId)).toEqual(plan.visits.filter((v) => v.userId !== u.userId));
    expect(next.teams.find((t) => t.key === to.key)!.members).toContain(u.userId);
    const me = next.people.find((p) => p.userId === u.userId)!;
    expect(me.teamKey).toBe(to.key);
    expect(me.reasons).toContain("moved_by_hand");
    expect(next.stats).toEqual(planStats(next, input));
    // No seat overflow, no two visits on a date
    expect(checkPlan(next, input).filter((p) => p.hard)).toEqual([]);
  });

  it("move to the other time of day puts the student on that side", () => {
    const { input, plan } = made();
    const u = plan.people.find((p) => p.batch === "morning" && !plan.teams.some((t) => t.leadId === p.userId))!;
    const to = plan.teams.find((t) => t.batch === "evening")!;
    const next = applyEdit(plan, input, { action: "move", userId: u.userId, toTeamKey: to.key });
    expect(next.people.find((p) => p.userId === u.userId)!.batch).toBe("evening");
    expect(next.visits.filter((v) => v.userId === u.userId).every((v) => v.batch === "evening")).toBe(true);
  });

  it("lead and swapLead", () => {
    const { input, plan } = made();
    const t = plan.teams[0]!;
    const member = t.members.find((m) => m !== t.leadId)!;
    const led = applyEdit(plan, input, { action: "lead", teamKey: t.key, userId: member });
    expect(led.teams[0]!.leadId).toBe(member);
    const [a, b] = plan.teams;
    const swapped = applyEdit(plan, input, { action: "swapLead", a: a!.key, b: b!.key });
    expect(swapped.teams[0]!.leadId).toBe(b!.leadId);
    expect(swapped.teams[1]!.leadId).toBe(a!.leadId);
    expect(swapped.teams[0]!.members).toContain(b!.leadId);
    expect(checkPlan(swapped, input).filter((p) => p.hard)).toEqual([]);
  });

  it("visit moves one date to a date with a free seat, and refuses an away date", () => {
    const { input, plan } = made();
    const v = plan.visits[0]!;
    const opts = makeupOptions(plan, input, v.userId, v.date);
    expect(opts.length).toBeGreaterThan(0);
    expect(opts[0]!.batch).toBe(v.batch);
    const next = applyEdit(plan, input, { action: "visit", userId: v.userId, fromDate: v.date, toDate: opts[0]!.date });
    expect(next.visits.some((x) => x.userId === v.userId && x.date === v.date)).toBe(false);
    expect(next.visits.some((x) => x.userId === v.userId && x.date === opts[0]!.date)).toBe(true);
    const awayInput = { ...input, students: input.students.map((s) => (s.userId === v.userId ? { ...s, unavailable: [opts[0]!.date] } : s)) };
    expect(applyEdit(plan, awayInput, { action: "visit", userId: v.userId, fromDate: v.date, toDate: opts[0]!.date })).toBe(plan);
  });

  it("returns the same plan for an edit that cannot be done", () => {
    const { input, plan } = made();
    expect(applyEdit(plan, input, { action: "move", userId: "nobody", toTeamKey: plan.teams[0]!.key })).toBe(plan);
    expect(applyEdit(plan, input, { action: "move", userId: plan.teams[0]!.leadId!, toTeamKey: plan.teams[1]!.key })).toBe(plan);
  });
});

describe("makeupOptions", () => {
  it("never offers a date the student has, cannot come, or with no free seat", () => {
    const input = cohort(40, 61);
    const plan = ok(input);
    const u = plan.people[0]!;
    const s = input.students.find((x) => x.userId === u.userId)!;
    const mine = new Set(plan.visits.filter((v) => v.userId === u.userId).map((v) => v.date));
    const date = [...mine][0]!;
    for (const o of makeupOptions(plan, input, u.userId, date)) {
      expect(mine.has(o.date)).toBe(false);
      expect(s.unavailable).not.toContain(o.date);
      expect(o.freeSeats).toBeGreaterThan(0);
    }
  });
});

describe("suggestLeads", () => {
  it("suggests about 11 for 66 (38 morning, 28 evening)", () => {
    expect(suggestLeads({ morning: 38, evening: 28, either: 0, none: 0 }, RULE)).toEqual({ morning: 6, evening: 5, total: 11, needed: 10 });
  });
  it("suggests about 14 for 83", () => {
    expect(suggestLeads({ morning: 42, evening: 41, either: 0, none: 0 }, RULE).total).toBe(14);
    expect(suggestLeads({ morning: 0, evening: 0, either: 40, none: 43 }, RULE).total).toBe(14);
  });
  it("splits either and none in proportion", () => {
    expect(suggestLeads({ morning: 20, evening: 10, either: 6, none: 0 }, RULE)).toEqual({ morning: 4, evening: 2, total: 6, needed: 6 });
    expect(suggestLeads({ morning: 0, evening: 0, either: 0, none: 0 }, RULE)).toEqual({ morning: 0, evening: 0, total: 0, needed: 0 });
  });
});

describe("roomCheck", () => {
  it("compares team-days needed with team-days there are", () => {
    const days = window(7, "2027-01-04", "2027-01-31", [1, 3, 5]);
    expect(roomCheck({ days, caseTarget: 7, casesPerVisit: 2 }, { morning: { count: 6, size: 7 }, evening: { count: 5, size: 6 } })).toEqual({ morning: { need: 24, have: 12 }, evening: { need: 20, have: 12 } });
    expect(roomCheck({ days: window(14, "2027-01-04", "2027-01-31", [1, 3, 5]), caseTarget: 7, casesPerVisit: 2 }, { morning: { count: 6, size: 7 }, evening: { count: 0, size: 0 } }).morning.have).toBe(24);
  });
});

describe("speed", () => {
  it("makes a schedule for 83 students in under 200 ms", () => {
    const input = cohort(83, 77);
    ok(input); // warm up
    const t0 = performance.now();
    ok({ ...input, seed: 78 });
    expect(performance.now() - t0).toBeLessThan(200);
  });
});
