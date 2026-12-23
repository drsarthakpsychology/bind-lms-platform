import { describe, expect, it } from "vitest";
import { opdDays, type GenDay } from "./opd";
import { checkPlan, makeSchedule, regiveDays, repairPlan, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { TEAM_RULE } from "./team-plan";

const RULE = { min: TEAM_RULE.min, target: TEAM_RULE.target, max: TEAM_RULE.max };

/** Mon to Sat, morning and evening, `seats` each, 22 Dec 2026 to 22 Feb 2027 (Cohort 2's period). */
function period(seats: number): GenDay[] {
  const row = { morning: seats, evening: seats };
  return opdDays({ seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), row])), startDate: "2026-12-22", endDate: "2027-02-22", holidays: [], from: "2026-12-22" });
}

const id = (i: number) => `u${String(i).padStart(3, "0")}`;
const student = (i: number, over: Partial<RoundStudent> = {}): RoundStudent => ({ userId: id(i), name: `Student ${i}`, joinedOn: null, timePref: i % 3 === 0 ? "evening" : "morning", weekdays: [], unavailable: [], submittedAt: "2026-12-20T10:00:00Z", lostBefore: 0, ...over });

/** Cohort 2's shape: 54 on the list (all answered), 10 leads, one travel pair, 7 cases at 2 a visit. */
function cohort2(seats: number, over: (s: RoundStudent) => RoundStudent = (s) => s): RoundInput {
  const students = Array.from({ length: 54 }, (_, i) => over(student(i)));
  const morning = students.filter((s) => s.timePref === "morning").map((s) => s.userId);
  const evening = students.filter((s) => s.timePref === "evening").map((s) => s.userId);
  return { seed: 4129493324, students, leadIds: [...morning.slice(0, 6), ...evening.slice(0, 4)], days: period(seats), caseTarget: 7, casesPerVisit: 2, rule: RULE, usedNames: [], together: [[id(10), id(11)]] };
}

function made(input: RoundInput): RoundPlan {
  const r = makeSchedule(input);
  if (!r.ok) throw new Error(r.reason);
  return r.plan;
}

const teamOf = (plan: RoundPlan, u: string) => plan.teams.find((t) => t.members.includes(u))!;

describe("partial-team attendance (a team does not have to fit a session)", () => {
  it("2 seats per session with teams of 5 to 6: individual students still get days, never whole teams", () => {
    const input = cohort2(2);
    const plan = made(input);
    // Teams are bigger than a session, but that is fine: students attend individually, a session holds at most 2.
    expect(plan.teams.some((t) => t.members.length > 2)).toBe(true);
    expect(plan.visits.length).toBeGreaterThan(0);
    // No session goes over its 2 seats, and no hard problem remains.
    expect(checkPlan(plan, input).filter((p) => p.hard)).toEqual([]);
  });

  it("Give days again with 7 seats keeps every team, lead and member and gives everyone 4 visits", () => {
    const input = cohort2(2);
    const plan = made(input);
    const again = regiveDays(plan, { ...input, days: period(7) });
    expect(again.teams.map((t) => [t.key, t.name, t.batch, t.leadId, t.members])).toEqual(plan.teams.map((t) => [t.key, t.name, t.batch, t.leadId, t.members]));
    expect(again.visitsEach).toBe(4);
    expect(again.people.every((p) => p.visits === 4)).toBe(true);
    expect(checkPlan(again, { ...input, days: period(7) }).filter((p) => p.hard)).toEqual([]);
  });

  it("travel partners share a team; students not on the list are never placed", () => {
    const input = cohort2(7);
    const plan = made(input);
    expect(teamOf(plan, id(10)).key).toBe(teamOf(plan, id(11)).key);
    expect(plan.people).toHaveLength(54);
    expect(plan.people.some((p) => p.userId === "off-list")).toBe(false);
  });
});

describe("repairPlan: the published schedule repairs itself", () => {
  const input = cohort2(8);
  const plan = made(input);
  const from = "2026-12-22";
  const member = plan.teams[0]!.members.find((m) => m !== plan.teams[0]!.leadId && m !== id(10) && m !== id(11))!;
  const first = plan.visits.find((v) => v.userId === member)!;
  const away = (u: string, dates: string[]) => ({ ...input, students: input.students.map((s) => (s.userId === u ? { ...s, unavailable: [...s.unavailable, ...dates] } : s)) });

  it("nothing changed: same plan, no moves", () => {
    const r = repairPlan(plan, input, from);
    expect(r.changed).toBe(false);
    expect(r.plan).toBe(plan);
  });

  it("a leave on a day moves it to the next free day of the same time of day, later, same team, nobody else moves", () => {
    const next = away(member, [first.date]);
    const r = repairPlan(plan, next, from);
    expect(r.moves).toHaveLength(1);
    const m = r.moves[0]!;
    expect(m).toMatchObject({ userId: member, from: first.date, batch: first.batch });
    expect(m.to! > first.date).toBe(true);
    expect(r.plan.visits.filter((v) => v.userId === member)).toHaveLength(plan.visits.filter((v) => v.userId === member).length);
    expect(r.plan.visits.some((v) => v.userId === member && v.date === first.date)).toBe(false);
    expect(teamOf(r.plan, member).key).toBe(teamOf(plan, member).key);
    const others = (p: RoundPlan) => p.visits.filter((v) => v.userId !== member).map((v) => `${v.userId}|${v.date}`).sort();
    expect(others(r.plan)).toEqual(others(plan));
    expect(checkPlan(r.plan, next).filter((p) => p.hard)).toEqual([]);
  });

  it("days before `from` and logged days never move", () => {
    const next = away(member, [first.date]);
    expect(repairPlan(plan, next, "2027-03-01").changed).toBe(false);
    expect(repairPlan(plan, next, from, new Set([`${member}|${first.date}`])).changed).toBe(false);
  });

  it("travel partners who lose the same day move together", () => {
    const day = plan.visits.find((v) => v.userId === id(10) && plan.visits.some((w) => w.userId === id(11) && w.date === v.date))!;
    const r = repairPlan(plan, { ...input, students: input.students.map((s) => (s.userId === id(10) || s.userId === id(11) ? { ...s, unavailable: [day.date] } : s)) }, from);
    const to = r.moves.map((m) => m.to);
    expect(r.moves).toHaveLength(2);
    expect(to[0]).toBeTruthy();
    expect(to[0]).toBe(to[1]);
  });

  it("one partner loses a shared day: both move to the same new day; when none fits both, the other keeps theirs", () => {
    const both = made({ ...input, oneTeam: true });
    const at = (p: RoundPlan, u: string) => p.visits.filter((v) => v.userId === u).map((v) => v.date);
    expect(at(both, id(10))).toEqual(at(both, id(11)));
    const day = at(both, id(10))[0]!;
    const facts = away(id(10), [day]);
    const r = repairPlan(both, { ...facts, oneTeam: true }, from);
    expect(r.moves.map((m) => m.userId).sort()).toEqual([id(10), id(11)]);
    expect(at(r.plan, id(10))).toEqual(at(r.plan, id(11)));
    expect(at(r.plan, id(10))).not.toContain(day);
    expect(r.plan.visits.filter((v) => v.userId === id(10))).toHaveLength(4);
    // The other partner can come on no other day than the ones they have.
    const stuck = { ...facts, students: facts.students.map((s) => (s.userId === id(11) ? { ...s, unavailable: input.days.map((d) => d.date).filter((d) => !at(both, id(11)).includes(d)) } : s)) };
    const k = repairPlan(both, { ...stuck, oneTeam: true }, from);
    expect(k.moves.map((m) => m.userId)).toEqual([id(10)]);
    expect(at(k.plan, id(11))).toEqual(at(both, id(11)));
  });

  it("a day missed in the past gives no new day by itself", () => {
    const after = "2027-01-10";
    const missed = plan.visits.filter((v) => v.date < after);
    expect(missed.length).toBeGreaterThan(0);
    // Nobody logged a case: nothing moves and nothing is added.
    expect(repairPlan(plan, input, after).changed).toBe(false);
    const again = regiveDays(plan, input, after);
    expect(again.people.every((p) => p.visits <= 4)).toBe(true);
  });

  it("taken off the OPD list: out of the team and the days, a lead leaves the team without a lead", () => {
    const lead = plan.teams[0]!.leadId!;
    const r = repairPlan(plan, { ...input, students: input.students.filter((s) => s.userId !== member && s.userId !== lead) }, from);
    expect(r.dropped.sort()).toEqual([member, lead].sort());
    expect(r.plan.visits.some((v) => v.userId === member || v.userId === lead)).toBe(false);
    expect(r.plan.teams[0]!.members.includes(member)).toBe(false);
    expect(r.plan.teams[0]!.leadId).toBeNull();
    expect(r.plan.people.some((p) => p.userId === member)).toBe(false);
  });

  it("no free later day: the day goes on needsDay, is told once, and is tried again next time", () => {
    const later = [...new Set(input.days.map((d) => d.date))].filter((d) => d >= first.date);
    const r = repairPlan(plan, away(member, later), from);
    const lostDays = plan.visits.filter((v) => v.userId === member && v.date >= first.date).length;
    expect(r.moves).toHaveLength(lostDays);
    expect(r.moves.every((m) => m.userId === member && m.to === null)).toBe(true);
    expect(r.plan.needsDay?.some((n) => n.userId === member)).toBe(true);
    const again = repairPlan(r.plan, away(member, later), from);
    expect(again.changed).toBe(false);
    // The dates away are taken back: the day comes back on the next repair.
    const back = repairPlan(r.plan, input, from);
    expect(back.moves.some((m) => m.userId === member && m.to)).toBe(true);
    expect(back.plan.needsDay).toBeUndefined();
  });

  it("cases logged: later days past what is still needed go, the earliest stay, and nobody else gets them", () => {
    const mine = plan.visits.filter((v) => v.userId === member).sort((a, b) => (a.date < b.date ? -1 : 1));
    // 4 cases logged of 7 at 2 a visit: 2 more visits needed, so the last of 4 later days go.
    const r = repairPlan(plan, input, from, new Set(), new Map([[member, 4]]));
    expect(r.trimmed.map((t) => t.date)).toEqual(mine.slice(2).map((v) => v.date));
    expect(r.plan.visits.filter((v) => v.userId === member).map((v) => v.date)).toEqual(mine.slice(0, 2).map((v) => v.date));
    expect(r.plan.visits.length).toBe(plan.visits.length - 2);
    // All 7 done: no later day left; nothing to do the next time.
    const all = repairPlan(plan, input, from, new Set(), new Map([[member, 7]]));
    expect(all.plan.visits.some((v) => v.userId === member)).toBe(false);
    expect(repairPlan(all.plan, input, from, new Set(), new Map([[member, 7]])).changed).toBe(false);
  });
});
