import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import type { ClinicBatch } from "@/lib/app-api/contract";
import { makeTestDb } from "@/lib/app-api/test-db";
import { decideChange, moveTogether } from "./change-requests";
import type { GenDay } from "./opd";
import { applyEdit, planStats, repairPlan, type PlanPerson, type PlanVisit, type RoundInput, type RoundPlan, type RoundStudent } from "./round-plan";
import { liveEdit } from "./rounds";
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
    const next = moveTogether(plan, input, [A, B], "e", FROM);
    expect(daysOf(next, A)).toEqual(daysOf(next, B));
    expect(daysOf(next, A)).toHaveLength(4);
    expect(daysOf(next, A)[0]).toBe(`${PAST} morning`);
    for (const d of ahead(next, A)) expect(next.visits.filter((v) => `${v.date} ${v.batch}` === d).length).toBeLessThanOrEqual(3);
  });

  it("only one of the partners came before: that one never comes without the other", () => {
    const { input, plan } = made(false);
    const next = moveTogether(plan, input, [A, B], "e", FROM);
    expect([daysOf(next, A).length, daysOf(next, B).length]).toEqual([4, 4]);
    expect(ahead(next, B)).toEqual(expect.arrayContaining(ahead(next, A)));
  });
});

describe("the live schedule", () => {
  function world() {
    const { plan } = made();
    const team = (id: string, name: string, batch: ClinicBatch, lead: string, position: number) => ({ id, cohort_id: COHORT, name, batch, lead_id: lead, position, status: "active", chat_link: null });
    const db = makeTestDb(
      {
        cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
        profiles: [A, B, ML, EL].map((id, i) => ({ id, name: `Student ${i}`, roll_number: `R${i}`, role: "student", email: `s${i}@example.com` })),
        cohort_members: [A, B, ML, EL].map((user_id) => ({ cohort_id: COHORT, user_id, added_at: "2026-11-01T00:00:00Z" })),
        clinic_opd_settings: [{ cohort_id: COHORT, seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 3, evening: 3 }])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
        clinic_opd_rounds: [{ id: ROUND, cohort_id: COHORT, name: "Round", status: "published", start_date: "2026-11-09", end_date: "2026-11-30", params: { seats: { morning: 3, evening: 3 }, caseTarget: 8, casesPerVisit: 2, oneTeam: true }, plan, seed: 1, lead_ids: [ML, EL], locks: {}, edits: 0, created_at: "2026-11-01T00:00:00Z", published_at: "2026-11-08T00:00:00Z" }],
        clinic_teams: [team(TM, "Morning One", "morning", ML, 0), team(TE, "Evening One", "evening", EL, 1)],
        clinic_team_members: [[A, TM], [B, TM], [ML, TM], [EL, TE]].map(([user_id, team_id]) => ({ cohort_id: COHORT, user_id, team_id })),
        clinic_opd_assignments: plan.visits.map((v, i) => ({ id: `a5a5a5a5-0000-4000-8000-0000000000${10 + i}`, cohort_id: COHORT, user_id: v.userId, date: v.date, batch: v.batch, state: "published", source: "new", published_at: null, round_id: ROUND, team_id: v.batch === "morning" ? TM : TE })),
        clinic_travel_pairs: [],
        clinic_day_requests: [{ id: "0a000000-0000-4000-8000-000000000001", cohort_id: COHORT, user_id: A, weekday: null, kind: "batch", round_id: ROUND, from_date: null, to_batch: "evening", reason: null, status: "pending", created_at: "2026-11-11T01:00:00Z" }],
        clinic_opd_events: [],
        clinic_sessions: [],
      },
      [],
      { clinic_team_members: [["cohort_id", "user_id"]], clinic_opd_events: [["id"]] },
    );
    const t = () => db.tables as Record<string, Record<string, unknown>[]>;
    const check = () => {
      const live = t().clinic_opd_assignments!.filter((a) => a.user_id === A).map((a) => `${a.date} ${a.batch}`).sort();
      expect(live).toHaveLength(4);
      expect(live[0]).toBe(`${PAST} morning`);
      expect(live.slice(1).every((d) => d.endsWith("evening"))).toBe(true);
      expect(daysOf(t().clinic_opd_rounds![0]!.plan as RoundPlan, A)).toEqual(live);
    };
    return { db, t, check };
  }

  it("the admin's own Move", async () => {
    const w = world();
    await liveEdit(w.db, ROUND, { action: "move", userId: A, toTeamId: TE, notify: false }, ADMIN, NOW);
    w.check();
  });

  it("a request to move to the evening, approved", async () => {
    const w = world();
    await decideChange(w.db, w.t().clinic_day_requests![0] as unknown as DayRequestRow, { decision: "approve" } as Parameters<typeof decideChange>[2], ADMIN, NOW);
    w.check();
  });
});
