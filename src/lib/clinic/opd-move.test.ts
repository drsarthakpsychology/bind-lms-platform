import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import type { ClinicBatch } from "@/lib/app-api/contract";
import { makeTestDb } from "@/lib/app-api/test-db";
import { decideChange } from "./change-requests";
import { moveStudents } from "./move-together";
import type { GenDay } from "./opd";
import { applyEdit, planStats, repairPlan, type PlanPerson, type PlanVisit, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { editPreview, liveEdit } from "./rounds";
import type { DayRequestRow } from "./teams";

/** Moving to the other time of day after the first OPD day: 4 days stay 4, and the day already done stays in the plan. */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ROUND = "0d0d0d0d-0000-4000-8000-000000000001";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const u = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
const [A, B, ML, EL] = [u(1), u(2), u(3), u(4)] as [string, string, string, string];
const TM = "7ea00000-0000-4000-8000-000000000001";
const TE = "7ea00000-0000-4000-8000-000000000002";
/** Wednesday 11 Nov 2026 in India; tomorrow is the first day that can change. */
const NOW = Date.parse("2026-11-11T05:30:00Z");
const FROM = "2026-11-12";
const PAST = "2026-11-10";
const MORNINGS = [PAST, "2026-11-13", "2026-11-17", "2026-11-20"];
const EVENINGS = ["2026-11-10", "2026-11-13", "2026-11-16", "2026-11-19", "2026-11-23", "2026-11-26"];

const visit = (userId: string, date: string, batch: ClinicBatch, teamKey: string): PlanVisit => ({ userId, date, batch, teamKey, guest: false });
const person = (userId: string, batch: ClinicBatch, teamKey: string): PlanPerson => ({ userId, batch, teamKey, gotTime: null, visits: 4, onTickedDay: 0, cases: 8, reasons: [] });

function made(bPast = true) {
  const days: GenDay[] = [];
  for (let d = Date.parse(`${FROM}T00:00:00Z`); d <= Date.parse("2026-11-30T00:00:00Z"); d += 86_400_000) {
    const date = new Date(d).toISOString().slice(0, 10);
    if (new Date(d).getUTCDay()) for (const batch of ["morning", "evening"] as const) days.push({ date, batch, seats: 3 });
  }
  const student = (userId: string): RoundStudent => ({ userId, name: userId.slice(-1), joinedOn: null, timePref: null, weekdays: [], unavailable: [], submittedAt: "2026-11-01T00:00:00Z", lostBefore: 0 });
  const input: RoundInput = { seed: 1, students: [A, B, ML, EL].map(student), leadIds: [ML, EL], days, caseTarget: 8, casesPerVisit: 2, rule: { min: 3, target: 5, max: 8 }, usedNames: [], together: [[A, B]], oneTeam: true };
  const bDays = bPast ? MORNINGS : [...MORNINGS.slice(1), "2026-11-24"];
  const plan: RoundPlan = {
    v: 1,
    seed: 1,
    visitsEach: 4,
    teams: [
      { key: "m", teamId: TM, name: "Morning One", batch: "morning", leadId: ML, members: [ML, A, B], days: MORNINGS },
      { key: "e", teamId: TE, name: "Evening One", batch: "evening", leadId: EL, members: [EL], days: EVENINGS },
    ],
    visits: [...[A, ML].flatMap((x) => MORNINGS.map((d) => visit(x, d, "morning", "m"))), ...bDays.map((d) => visit(B, d, "morning", "m")), ...EVENINGS.slice(0, 4).map((d) => visit(EL, d, "evening", "e"))],
    people: [person(A, "morning", "m"), person(B, "morning", "m"), person(ML, "morning", "m"), person(EL, "evening", "e")],
    short: [],
    stats: null as unknown as RoundPlan["stats"],
  };
  plan.stats = planStats(plan, input);
  return { input, plan };
}
const both = (plan: RoundPlan, input: RoundInput) => {
  const r = moveStudents(plan, input, new Map([[A, "e"], [B, "e"]]), FROM, true);
  if (!r.ok) throw new Error(r.why);
  return r.plan;
};
const daysOf = (p: RoundPlan, x: string) => p.visits.filter((v) => v.userId === x).map((v) => `${v.date} ${v.batch}`).sort();
const ahead = (p: RoundPlan, x: string) => daysOf(p, x).filter((d) => d >= FROM);

describe("moving to the evening after the first OPD day", () => {
  it("one student: 4 stays 4, the day already done stays, the rest are evenings", () => {
    const { input, plan } = made();
    const next = applyEdit(plan, input, { action: "move", userId: A, toTeamKey: "e" }, FROM);
    expect(daysOf(next, A)).toHaveLength(4);
    expect(daysOf(next, A)[0]).toBe(`${PAST} morning`);
    expect(ahead(next, A).every((d) => d.endsWith("evening"))).toBe(true);
    expect(next.people.find((p) => p.userId === A)).toMatchObject({ batch: "evening", visits: 4 });
  });

  it("a day still owed is not given on top", () => {
    const { input, plan } = made();
    const owed: RoundPlan = { ...plan, visits: plan.visits.filter((v) => !(v.userId === A && v.date === "2026-11-13")), needsDay: [{ userId: A, date: "2026-11-13", batch: "morning" }] };
    const moved = applyEdit(owed, input, { action: "move", userId: A, toTeamKey: "e" }, FROM);
    expect(daysOf(repairPlan(moved, { ...input, together: [] }, FROM).plan, A)).toHaveLength(4);
  });

  it("travel partners: 4 each and the same evenings, 3 students at most", () => {
    const { input, plan } = made();
    const next = both(plan, input);
    expect(daysOf(next, A)).toEqual(daysOf(next, B));
    expect(daysOf(next, A)).toHaveLength(4);
    expect(daysOf(next, A)[0]).toBe(`${PAST} morning`);
    for (const d of ahead(next, A)) expect(next.visits.filter((v) => `${v.date} ${v.batch}` === d).length).toBeLessThanOrEqual(3);
  });

  it("only one of the partners came before: that one never comes without the other", () => {
    const { input, plan } = made(false);
    const next = both(plan, input);
    expect([daysOf(next, A).length, daysOf(next, B).length]).toEqual([4, 4]);
    expect(ahead(next, B)).toEqual(expect.arrayContaining(ahead(next, A)));
  });
});

type Row = Record<string, unknown>;
/** The published schedule. `own`: each student's team and days, when not as made above. `pairs`: who travels together. */
function world(o: { pairs?: string[][]; change?: (p: RoundPlan) => RoundPlan; rows?: Record<string, Row[]> } = {}) {
  const plan = (o.change ?? ((p: RoundPlan) => p))(made().plan);
  const team = (id: string, name: string, batch: ClinicBatch, position: number) => ({ id, cohort_id: COHORT, name, batch, lead_id: plan.teams.find((t) => t.teamId === id)!.leadId, position, status: "active", chat_link: null });
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [[A, "Asha"], [B, "Bela"], [ML, "Mira"], [EL, "Esha"]].map(([id, name], i) => ({ id, name, roll_number: `R${i}`, role: "student", email: `s${i}@example.com` })),
      cohort_members: [A, B, ML, EL].map((user_id) => ({ cohort_id: COHORT, user_id, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_settings: [{ cohort_id: COHORT, seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 3, evening: 3 }])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_opd_rounds: [{ id: ROUND, cohort_id: COHORT, name: "Round", status: "published", start_date: "2026-11-09", end_date: "2026-11-30", params: { seats: { morning: 3, evening: 3 }, caseTarget: 8, casesPerVisit: 2, oneTeam: true }, plan, seed: 1, lead_ids: [ML, EL], locks: {}, edits: 0, created_at: "2026-11-01T00:00:00Z", published_at: "2026-11-08T00:00:00Z" }],
      clinic_teams: [team(TM, "Morning One", "morning", 0), team(TE, "Evening One", "evening", 1)],
      clinic_team_members: plan.teams.flatMap((t) => t.members.map((user_id) => ({ cohort_id: COHORT, user_id, team_id: t.teamId }))),
      clinic_opd_assignments: plan.visits.map((v, i) => ({ id: `a5a5a5a5-0000-4000-8000-0000000000${10 + i}`, cohort_id: COHORT, user_id: v.userId, date: v.date, batch: v.batch, state: "published", source: "new", published_at: null, round_id: ROUND, team_id: v.batch === "morning" ? TM : TE })),
      clinic_opd_pairs: (o.pairs ?? []).flatMap((g, i) => g.map((user_id) => ({ cohort_id: COHORT, user_id, pair_id: `pair${i}` }))),
      clinic_day_requests: [{ id: "0a000000-0000-4000-8000-000000000001", cohort_id: COHORT, user_id: A, weekday: null, kind: "batch", round_id: ROUND, from_date: null, to_batch: "evening", reason: null, status: "pending", created_at: "2026-11-11T01:00:00Z" }],
      clinic_opd_events: [],
      clinic_sessions: [],
      ...o.rows,
    },
    [],
    { clinic_team_members: [["cohort_id", "user_id"]], clinic_opd_events: [["id"]] },
  );
  const t = () => db.tables as Record<string, Row[]>;
  const live = (x: string) => t().clinic_opd_assignments!.filter((a) => a.user_id === x).map((a) => `${a.date} ${a.batch}`).sort();
  const planNow = () => t().clinic_opd_rounds![0]!.plan as RoundPlan;
  const teamOf = (x: string) => t().clinic_team_members!.find((m) => m.user_id === x)?.team_id ?? null;
  /** 4 days each, the one already done first; the plan says the same; and nobody over 3 a session. */
  const check = (x: string, batch: ClinicBatch) => {
    const mine = live(x);
    expect(mine).toHaveLength(4);
    expect(mine.filter((d) => d >= FROM).every((d) => d.endsWith(batch))).toBe(true);
    expect(daysOf(planNow(), x)).toEqual(mine);
    for (const d of mine.filter((k) => k >= FROM)) expect(t().clinic_opd_assignments!.filter((a) => `${a.date} ${a.batch}` === d).length).toBeLessThanOrEqual(3);
  };
  const edit = (e: Parameters<typeof liveEdit>[2]) => liveEdit(db, ROUND, e, ADMIN, NOW);
  const snap = () => JSON.stringify([t().clinic_opd_assignments, t().clinic_team_members, t().clinic_teams, planNow()]);
  return { db, t, live, planNow, teamOf, check, edit, snap };
}
const later = (list: string[]) => list.filter((d) => d >= FROM);
/** Bela already comes in the evening, on days of her own (not the first days of the team). */
const belaEvening = (days: string[]) => (p: RoundPlan): RoundPlan => ({
  ...p,
  teams: p.teams.map((t) => ({ ...t, members: t.key === "e" ? [...t.members, B] : t.members.filter((m) => m !== B) })),
  visits: [...p.visits.filter((v) => v.userId !== B), ...days.map((d) => visit(B, d, "evening", "e"))],
  people: p.people.map((x) => (x.userId === B ? person(B, "evening", "e") : x)),
});
const BELA = [PAST, "2026-11-19", "2026-11-23", "2026-11-26"];

describe("the live schedule", () => {
  it("the admin's own Move", async () => {
    const w = world();
    expect((await w.edit({ action: "move", userId: A, toTeamId: TE, notify: false })).told).toBeUndefined();
    w.check(A, "evening");
    expect([w.live(A)[0], w.teamOf(B)]).toEqual([`${PAST} morning`, TM]);
  });

  it("a request to move to the evening, approved", async () => {
    const w = world();
    await decideChange(w.db, w.t().clinic_day_requests![0] as unknown as DayRequestRow, { decision: "approve" } as Parameters<typeof decideChange>[2], ADMIN, NOW);
    w.check(A, "evening");
  });
});

describe("travel partners stay together in every change by hand", () => {
  const pairs = [[A, B]];

  it("Move takes the partner along: same team, same days, and the admin is told", async () => {
    const w = world({ pairs });
    const out = await w.edit({ action: "move", userId: A, toTeamId: TE, notify: false });
    expect(out.told).toBe("Asha and Bela travel together, so both moved to Evening One, on the same days.");
    expect([w.teamOf(A), w.teamOf(B)]).toEqual([TE, TE]);
    expect(w.live(A)).toEqual(w.live(B));
    w.check(A, "evening");
    w.check(B, "evening");
  });

  it("Move with no room for both: refused in plain words, nothing changes", async () => {
    const w = world({ pairs, rows: { clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, holidays: [], late_minutes: 10, freeze_days: 7 }] } });
    (w.t().clinic_opd_rounds![0]!.params as Row).seats = { morning: 3, evening: 1 };
    const was = w.snap();
    await expect(w.edit({ action: "move", userId: A, toTeamId: TE, notify: false })).rejects.toThrow("travel together, and there are not enough days with room for all of them in Evening One. Nothing was changed.");
    expect(w.snap()).toBe(was);
  });

  it("Move when the partner leads a team: refused, nothing changes", async () => {
    const w = world({ pairs: [[A, ML]] });
    const was = w.snap();
    await expect(w.edit({ action: "move", userId: A, toTeamId: TE, notify: false })).rejects.toThrow("Asha travels with Mira, who leads Morning One. Pick a new lead for Morning One first.");
    expect(w.snap()).toBe(was);
  });

  it("into the team where the partner already is: the partner's days, by hand and by request", async () => {
    for (const byRequest of [false, true]) {
      const w = world({ pairs, change: belaEvening(BELA) });
      if (byRequest) await decideChange(w.db, w.t().clinic_day_requests![0] as unknown as DayRequestRow, { decision: "approve" } as Parameters<typeof decideChange>[2], ADMIN, NOW);
      else await w.edit({ action: "move", userId: A, toTeamId: TE, notify: false });
      expect(later(w.live(A))).toEqual(BELA.slice(1).map((d) => `${d} evening`));
      expect(later(w.live(B))).toEqual(later(w.live(A)));
      w.check(A, "evening");
    }
  });

  it("no free seat on a day of the partner: both get days they can share, and it is said", async () => {
    const full = (p: RoundPlan) => {
      const q = belaEvening(BELA)(p);
      // Mira and Esha both come on Bela's first evening ahead: 3 of 3.
      return { ...q, visits: [...q.visits.filter((v) => !(v.userId === ML && v.date === MORNINGS[3])), visit(ML, "2026-11-19", "evening", "e")] };
    };
    const w = world({ pairs, change: full });
    const out = await w.edit({ action: "move", userId: A, toTeamId: TE, notify: false });
    expect(later(w.live(A))).toEqual(later(w.live(B)));
    w.check(A, "evening");
    w.check(B, "evening");
    expect(out.told).toContain("The days of Bela changed too");
  });

  it("Swap lead: a lead's partner goes along, and everyone keeps 4 days", async () => {
    const w = world({ pairs: [[ML, B]] });
    const out = await w.edit({ action: "swapLead", a: TM, b: TE, notify: false });
    expect(w.t().clinic_teams!.map((t) => t.lead_id)).toEqual([EL, ML]);
    expect([ML, B, EL, A].map(w.teamOf)).toEqual([TE, TE, TM, TM]);
    expect(w.live(ML)).toEqual(w.live(B));
    for (const [x, b] of [[ML, "evening"], [B, "evening"], [EL, "morning"]] as const) w.check(x, b);
    expect(w.live(ML)[0]).toBe(`${PAST} morning`);
    expect(out.told).toContain("Bela moved to Evening One with Mira, because they travel together.");
  });

  it("Swap lead with nobody travelling: past days stay and count", async () => {
    const w = world();
    await w.edit({ action: "swapLead", a: TM, b: TE, notify: false });
    w.check(ML, "evening");
    w.check(EL, "morning");
    expect([w.live(ML)[0], w.live(EL)[0], w.teamOf(B)]).toEqual([`${PAST} morning`, `${PAST} evening`, TM]);
  });

  it("Remove, then Add: 4 days with the past one, the partner's days, and only the partner's team", async () => {
    const w = world({ pairs, change: belaEvening(BELA) });
    await w.edit({ action: "remove", userId: A, notify: false });
    expect(w.live(A)).toEqual([`${PAST} morning`]);
    await expect(w.edit({ action: "add", userId: A, toTeamId: TM, notify: false })).rejects.toThrow("Travel partners stay together, so pick that team.");
    await w.edit({ action: "add", userId: A, notify: false });
    expect(w.teamOf(A)).toBe(TE);
    w.check(A, "evening");
    expect(later(w.live(A))).toEqual(later(w.live(B)));
  });

  it("Remove, then Add with nobody travelling: the past day counts", async () => {
    const w = world();
    await w.edit({ action: "remove", userId: A, notify: false });
    await w.edit({ action: "add", userId: A, toTeamId: TM, notify: false });
    w.check(A, "morning");
  });

  it("one visit to another date: both come on the new date, or nothing changes", async () => {
    const w = world({ pairs });
    const out = await w.edit({ action: "visit", userId: A, fromDate: "2026-11-13", toDate: "2026-11-24", notify: false });
    expect(w.live(A)).toEqual(w.live(B));
    expect(w.live(A)).toContain("2026-11-24 morning");
    expect(out.told).toContain("Asha and Bela travel together, so both now come on");
    const x = world({ pairs, rows: { clinic_opd_round_prefs: [{ round_id: ROUND, cohort_id: COHORT, user_id: B, time_pref: "morning", weekdays: [], unavailable: ["2026-11-24"], submitted_at: "2026-11-01T00:00:00Z" }] } });
    const was = x.snap();
    await expect(x.edit({ action: "visit", userId: A, fromDate: "2026-11-13", toDate: "2026-11-24", notify: false })).rejects.toThrow("does not fit all of them");
    expect(x.snap()).toBe(was);
  });

  it("a draft: Move takes the partner along too", async () => {
    const w = world({ pairs });
    w.t().clinic_opd_rounds![0]!.status = "draft";
    const out = await editPreview(w.db, ROUND, { action: "move", userId: A, toTeamKey: "e" }, ADMIN, NOW);
    expect(out.told).toContain("both moved to Evening One");
    expect(daysOf(w.planNow(), A)).toEqual(daysOf(w.planNow(), B));
    expect(w.t().clinic_opd_rounds![0]!.locks).toEqual({ [A]: "e", [B]: "e" });
  });
});
