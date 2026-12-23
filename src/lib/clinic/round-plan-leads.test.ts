import { describe, expect, it, vi } from "vitest";
import { opdDays, type GenDay } from "./opd";
import { checkPlan, leadCheckLines, leadEstimate, makeSchedule, moreLeadsText, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { TEAM_RULE } from "./team-plan";

// Many seeds: slower than 20 seconds when the machine is busy.
vi.setConfig({ testTimeout: 120_000 });

/**
 * Teams around leads, end to end through the real scheduler (owner, 21 Dec
 * 2026: "I have selected 10 leads, but it still shows me that I need to add
 * one more"; "when you assign people, you also assign them in a group with
 * these leads"). The cohort looks like Cohort 2 that day: 65 students on the
 * OPD list, 13 said morning, 2 evening, 1 either, 49 not answered yet, 10
 * leads (4 said morning, 6 not answered), and students who travel together.
 */

const RULE = { min: TEAM_RULE.min, target: TEAM_RULE.target, max: TEAM_RULE.max };
const id = (i: number) => `s${String(i).padStart(3, "0")}`;

function days(n = 7): GenDay[] {
  const row = { morning: n, evening: n };
  const seats = Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), row]));
  return opdDays({ seats, startDate: "2027-01-04", endDate: "2027-03-27", holidays: [], from: "2027-01-04" });
}

function person(i: number, timePref: RoundStudent["timePref"]): RoundStudent {
  return { userId: id(i), name: `Student ${i}`, joinedOn: null, timePref, weekdays: [], unavailable: [], submittedAt: timePref ? `2026-12-21T0${i % 10}:00:00Z` : null, lostBefore: 0 };
}

/** 0..12 morning, 13..14 evening, 15 either, 16..64 not answered. */
function cohort2(over: Partial<RoundInput> = {}): RoundInput {
  const students = Array.from({ length: 65 }, (_, i) => person(i, i < 13 ? "morning" : i < 15 ? "evening" : i === 15 ? "either" : null));
  // Leads: 4 who said morning, 6 who have not answered.
  const leadIds = [id(0), id(1), id(2), id(3), id(20), id(21), id(22), id(23), id(24), id(25)];
  const together = [
    [id(0), id(40)], // a lead and a student who has not answered
    [id(41), id(42), id(43)], // three who have not answered
    [id(5), id(44)], // said morning, and not answered
    [id(13), id(45)], // said evening, and not answered
  ];
  return { seed: 20261221, students, leadIds, days: days(), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [], together, ...over };
}

function made(input: RoundInput): RoundPlan {
  const r = makeSchedule(input);
  if (!r.ok) throw new Error(`not made: ${r.reason} ${r.batch ?? ""}`);
  return r.plan;
}

/** Every rule of "teams around leads", as plain failures. */
function teamRules(plan: RoundPlan, input: RoundInput, maxSize: number): string[] {
  const bad: string[] = [];
  const leads = new Set(input.leadIds);
  const byId = new Map(input.students.map((s) => [s.userId, s]));
  const teamOf = new Map<string, string>();
  for (const t of plan.teams) {
    if (!t.leadId || !leads.has(t.leadId)) bad.push(`${t.name}: no picked lead`);
    if (t.members.filter((m) => leads.has(m)).length !== 1) bad.push(`${t.name}: ${t.members.filter((m) => leads.has(m)).length} leads`);
    if (t.leadId && !t.members.includes(t.leadId)) bad.push(`${t.name}: lead not in team`);
    if (t.members.length < RULE.min || t.members.length > maxSize) bad.push(`${t.name}: ${t.members.length} students`);
    const lead = t.leadId ? byId.get(t.leadId) : undefined;
    if (lead && (lead.timePref === "morning" || lead.timePref === "evening") && lead.timePref !== t.batch) bad.push(`${t.name}: lead asked for ${lead.timePref}, team is ${t.batch}`);
    for (const m of t.members) {
      if (teamOf.has(m)) bad.push(`${m}: in two teams`);
      teamOf.set(m, t.key);
    }
  }
  for (const s of input.students) if (!teamOf.has(s.userId)) bad.push(`${s.userId}: in no team`);
  for (const l of leads) if (!plan.teams.some((t) => t.leadId === l)) bad.push(`${l}: lead without a team`);
  for (const p of plan.people) {
    const t = plan.teams.find((x) => x.key === teamOf.get(p.userId));
    if (t && t.batch !== p.batch) bad.push(`${p.userId}: listed ${p.batch}, team ${t.batch}`);
  }
  for (const g of input.together ?? []) if (new Set(g.map((u) => teamOf.get(u))).size !== 1) bad.push(`travel group ${g.join("+")} split`);
  for (const b of ["morning", "evening"] as const) {
    const ns = plan.teams.filter((t) => t.batch === b).map((t) => t.members.length);
    if (ns.length && Math.max(...ns) - Math.min(...ns) > 1) bad.push(`${b} sizes ${Math.min(...ns)} to ${Math.max(...ns)}`);
  }
  for (const p of checkPlan(plan, input).filter((x) => x.hard)) bad.push(`hard: ${p.text}`);
  return bad;
}

describe("teams around leads (Cohort 2, 21 Dec 2026)", () => {
  it("10 leads for 65 students makes 10 teams, each around one lead, with travel groups together", () => {
    const input = cohort2();
    const plan = made(input);
    expect(plan.teams).toHaveLength(10);
    expect(teamRules(plan, input, RULE.max)).toEqual([]);
    expect(plan.people).toHaveLength(65);
    // Not answered students are placed too.
    expect(plan.people.filter((p) => p.reasons.includes("no_answer"))).toHaveLength(49);
  });

  it("holds for many shuffles", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const input = cohort2({ seed });
      expect(teamRules(made(input), input, RULE.max), `seed ${seed}`).toEqual([]);
    }
  });

  it("the lead check before Make says what Make does: no lead missing, the numbers per time of day", () => {
    const input = cohort2();
    const people = input.students.map((s) => ({ userId: s.userId, timePref: s.timePref, answered: Boolean(s.submittedAt) }));
    const e = leadEstimate(people, input.leadIds, RULE.max);
    expect(e.over).toEqual([]);
    expect(e.sides.morning.students + e.sides.evening.students).toBe(65);
    expect(e.sides.morning.leads + e.sides.evening.leads).toBe(10);
    const plan = made({ ...input, together: [] });
    for (const b of ["morning", "evening"] as const) {
      expect(plan.teams.filter((t) => t.batch === b)).toHaveLength(e.sides[b].leads);
      expect(plan.people.filter((p) => p.batch === b)).toHaveLength(e.sides[b].students);
    }
    const lines = leadCheckLines(e, RULE.max);
    expect(lines.some((l) => l.alert)).toBe(false);
    expect(lines[0]!.text).toBe(`Morning ${e.sides.morning.leads} leads for ${e.sides.morning.students} students, Evening ${e.sides.evening.leads} leads for ${e.sides.evening.students} students.`);
    expect(lines.at(-1)!.text).toBe("49 have not answered yet, so these numbers will change.");
  });

  it("8 leads for 65 students makes 8 balanced teams instead of refusing", () => {
    const input = cohort2({ leadIds: [id(0), id(1), id(2), id(3), id(20), id(21), id(22), id(23)], days: days(12) });
    const plan = made(input);
    expect(plan.teams).toHaveLength(8);
    expect(teamRules(plan, input, 999)).toEqual([]);
    // No team-size refusal: the lead check reports nothing "over" anymore.
    const people = input.students.map((s) => ({ userId: s.userId, timePref: s.timePref, answered: Boolean(s.submittedAt) }));
    expect(leadEstimate(people, input.leadIds, RULE.max).over).toEqual([]);
    expect(leadCheckLines(leadEstimate(people, input.leadIds, RULE.max), RULE.max).some((l) => l.alert)).toBe(false);
  });

  it("the example in the brief reads as written", () => {
    expect(moreLeadsText({ batch: "morning", students: 43, leads: 6, more: 1, biggest: 8 }, 7)).toBe("Morning: 43 students, 6 leads. Teams of 7 at most need 7 morning leads. Pick 1 more morning lead, or make anyway and some teams get 8.");
  });

  it("a time of day with no lead keeps its students unplaced; Make anyway moves only those who did not ask for that time", () => {
    const students = Array.from({ length: 30 }, (_, i) => person(i, i < 24 ? "morning" : "evening"));
    const input: RoundInput = { seed: 7, students, leadIds: [id(0), id(1), id(2)], days: days(12), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [] };
    const r = makeSchedule(input);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.plan.teams.map((t) => t.batch)).toEqual(["morning", "morning", "morning"]);
      // The six evening students have no evening lead, so they are not placed (but reported, not lost).
      expect(r.plan.people.filter((p) => p.batch === "evening")).toHaveLength(6);
    }
    // Evening strictly evening (owner, 23 Dec 2026): Make anyway does not put them in the morning.
    const plan = made({ ...input, allowBig: true });
    expect(plan.teams.map((t) => t.batch)).toEqual(["morning", "morning", "morning"]);
    expect(plan.teams.reduce((n, t) => n + t.members.length, 0)).toBe(24);
    expect(plan.visits.every((v) => v.batch === "morning" && Number(v.userId.slice(1)) < 24)).toBe(true);
    const either = made({ ...input, allowBig: true, students: students.map((s) => (s.timePref === "evening" ? { ...s, timePref: "either" as const } : s)) });
    expect(either.teams.reduce((n, t) => n + t.members.length, 0)).toBe(30);
  });

  it("no lead at all is refused in plain words, also with Make anyway", () => {
    const input = cohort2({ leadIds: [], allowBig: true });
    const r = makeSchedule(input);
    expect(r.ok ? null : r.reason).toBe("no_leads");
  });
});
