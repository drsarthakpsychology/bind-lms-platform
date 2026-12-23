import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const told = vi.hoisted(() => [] as { userIds: string[]; title: string; text: string }[]);
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async (n: (typeof told)[number]) => (told.push(n), 1), notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import type { ClinicBatch, ClinicPlaceBody } from "@/lib/app-api/contract";
import { makeTestDb } from "@/lib/app-api/test-db";
import { NO_FILTER, allDays, dayStop, freeSeats, pickList, placeWarnings, insteadOf, opensSession, sessionAt, weekDates } from "./place";
import { placeBoard, placeByHand } from "./place-by-hand";
import { liveEdit, repairPublished } from "./rounds";
import type { RoundPlan } from "./round-plan";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ROUND = "0d0d0d0d-0000-4000-8000-000000000001";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const u = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
/** Asha and Bela travel together (morning), Mira leads the morning, Esha the evening, Omi is not on the OPD list. */
const [A, B, M, E, O] = [u(1), u(2), u(3), u(4), u(5)] as [string, string, string, string, string];
const NAMES = new Map([[A, "Asha"], [B, "Bela"], [M, "Mira"], [E, "Esha"], [O, "Omi"]]);
const TM = "7ea00000-0000-4000-8000-000000000001";
const TE = "7ea00000-0000-4000-8000-000000000002";
/** Wednesday 11 Nov 2026 in India. */
const NOW = Date.parse("2026-11-11T05:30:00Z");
const MORNINGS = ["2026-11-10", "2026-11-13", "2026-11-17", "2026-11-20"];
const EVENINGS = ["2026-11-10", "2026-11-13", "2026-11-16", "2026-11-19"];
const EMPTY = "2026-11-24";
const HOLIDAY = "2026-11-25";
const LEAVE = "2026-11-26";

type Row = Record<string, unknown>;
function world(o: { seats?: number; rows?: Record<string, Row[]> } = {}) {
  const v = (userId: string, date: string, batch: ClinicBatch) => ({ userId, date, batch, teamKey: batch === "morning" ? "m" : "e", guest: false });
  const p = (userId: string, batch: ClinicBatch) => ({ userId, batch, teamKey: batch === "morning" ? "m" : "e", gotTime: null, visits: 4, onTickedDay: 0, cases: 8, reasons: [] });
  const plan = {
    v: 1, seed: 1, visitsEach: 4,
    teams: [
      { key: "m", teamId: TM, name: "Morning One", batch: "morning", leadId: M, members: [M, A, B], days: MORNINGS },
      { key: "e", teamId: TE, name: "Evening One", batch: "evening", leadId: E, members: [E], days: EVENINGS },
    ],
    visits: [...[A, B, M].flatMap((x) => MORNINGS.map((d) => v(x, d, "morning"))), ...EVENINGS.map((d) => v(E, d, "evening"))],
    people: [p(A, "morning"), p(B, "morning"), p(M, "morning"), p(E, "evening")],
    short: [], stats: {},
  } as unknown as RoundPlan;
  const seats = o.seats ?? 3;
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [...NAMES].map(([id, name], i) => ({ id, name, roll_number: `R${i}`, role: "student", email: `s${i}@example.com` })),
      cohort_members: [...NAMES.keys()].map((user_id) => ({ cohort_id: COHORT, user_id, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_students: [...NAMES.keys()].map((user_id) => ({ cohort_id: COHORT, user_id, shift: user_id === E ? "evening" : "morning", on_list: user_id !== O, status: "active", updated_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_away: [{ cohort_id: COHORT, user_id: M, date: EMPTY, kind: "away" }, { cohort_id: COHORT, user_id: O, date: EMPTY, kind: "away" }],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: seats, evening: seats }])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [HOLIDAY], freeze_days: 7 }],
      clinic_opd_rounds: [{ id: ROUND, cohort_id: COHORT, name: "Round", status: "published", start_date: "2026-11-09", end_date: "2026-11-30", params: { seats: { morning: seats, evening: seats }, caseTarget: 8, casesPerVisit: 2, oneTeam: true }, plan, seed: 1, lead_ids: [M, E], locks: {}, edits: 0, created_at: "2026-11-01T00:00:00Z", published_at: "2026-11-08T00:00:00Z", notified_at: "2026-11-08T00:00:00Z" }],
      clinic_teams: plan.teams.map((t, position) => ({ id: t.teamId, cohort_id: COHORT, name: t.name, batch: t.batch, lead_id: t.leadId, position, status: "active", chat_link: null })),
      clinic_team_members: plan.teams.flatMap((t) => t.members.map((user_id) => ({ cohort_id: COHORT, user_id, team_id: t.teamId }))),
      clinic_opd_assignments: plan.visits.map((x, i) => ({ id: `a5a5a5a5-0000-4000-8000-0000000000${10 + i}`, cohort_id: COHORT, user_id: x.userId, date: x.date, batch: x.batch, state: "published", source: "new", kind: "regular", published_at: null, round_id: ROUND, team_id: x.batch === "morning" ? TM : TE })),
      clinic_opd_pairs: [A, B].map((user_id) => ({ cohort_id: COHORT, user_id, pair_id: "pair" })),
      clinic_leave_requests: [{ id: "1e000000-0000-4000-8000-000000000001", user_id: E, cohort_id: COHORT, kind: "leave", status: "approved", session_ids: ["5e000000-0000-4000-8000-000000000001"], created_at: "2026-11-05T00:00:00Z" }],
      clinic_sessions: [{ id: "5e000000-0000-4000-8000-000000000001", date: LEAVE, start_time: "17:00", end_time: "20:00", kind: "opd_evening", status: "scheduled", cohort_ids: [COHORT], title: "OPD" }],
      clinic_opd_events: [],
      ...o.rows,
    },
    [],
    { clinic_team_members: [["cohort_id", "user_id"]], clinic_opd_events: [["id"]] },
  );
  const t = () => db.tables as Record<string, Row[]>;
  const days = (x: string) => t().clinic_opd_assignments!.filter((a) => a.user_id === x).map((a) => `${a.date} ${a.batch}${a.kind === "extra" ? " extra" : ""}`).sort();
  const put = (b: Partial<Extract<ClinicPlaceBody, { action: "add" }>>) => placeByHand(db, ROUND, { action: "add", userIds: [E], date: EMPTY, batch: "evening", ...b }, ADMIN, NOW);
  const snap = () => JSON.stringify([t().clinic_opd_assignments, t().clinic_opd_rounds]);
  const refuses = async (b: Parameters<typeof put>[0], words: RegExp) => {
    const before = snap();
    await expect(put(b)).rejects.toThrow(words);
    expect(snap()).toBe(before);
    expect(told).toEqual([]);
  };
  return { db, t, days, put, snap, refuses };
}

beforeEach(() => void (told.length = 0));

describe("a day with nobody", () => {
  it("is on the board, open and empty; closed days are not", async () => {
    const { db } = world();
    const b = await placeBoard(db, ROUND, NOW);
    expect(sessionAt(b, EMPTY, "evening")).toMatchObject({ seats: 3, people: [] });
    expect(b.sessions.some((s) => s.date === HOLIDAY || s.date < "2026-11-11")).toBe(false);
  });

  it("an extra visit: on that day, told once, the other days stay, and Undo takes it off", async () => {
    const { db, days, put, t } = world();
    const r = await put({});
    expect(days(E)).toEqual([...EVENINGS.map((d) => `${d} evening`), `${EMPTY} evening extra`]);
    expect(told).toMatchObject([{ userIds: [E], title: "Your OPD days changed" }]);
    expect(told[0]!.text).toContain("24 Nov");
    expect(r.told).toMatch(/^Esha comes on .*24 Nov.*extra visit/);
    expect(sessionAt(r.board, EMPTY, "evening")!.people).toMatchObject([{ name: "Esha", off: true }]);
    expect(t().clinic_sessions!.some((s) => s.date === EMPTY && s.kind === "opd_evening")).toBe(true);
    for (const x of r.undo) await placeByHand(db, ROUND, x, ADMIN, NOW);
    expect(days(E)).toEqual(EVENINGS.map((d) => `${d} evening`));
  });

  it("an extra visit is never trimmed or moved by the schedule, and keeps its seat", async () => {
    const { db, days, put } = world({ seats: 1 });
    await put({});
    await repairPublished(db, COHORT, ADMIN, NOW);
    expect(days(E)).toContain(`${EMPTY} evening extra`);
    await liveEdit(db, ROUND, { action: "visit", userId: E, fromDate: EVENINGS[1]!, toDate: "2026-11-23", notify: false }, ADMIN, NOW);
    expect(days(E)).toContain(`${EMPTY} evening extra`);
    expect(freeSeats(sessionAt(await placeBoard(db, ROUND, NOW), EMPTY, "evening"))).toBe(0);
  });

  it("instead of another day: the day moves, both partners at once, and Undo puts it back", async () => {
    const { db, days, put, t } = world();
    const r = await put({ userIds: [A, B], batch: "morning", instead: { [A]: MORNINGS[1]!, [B]: MORNINGS[1]! } });
    expect(days(A)).toEqual([MORNINGS[0], MORNINGS[2], MORNINGS[3], EMPTY].map((d) => `${d} morning`));
    expect(days(B)).toEqual(days(A));
    expect((t().clinic_opd_rounds![0]!.plan as RoundPlan).visits.filter((v) => v.userId === A).map((v) => v.date)).toContain(EMPTY);
    expect(told.map((n) => n.userIds[0])).toEqual([A, B]);
    for (const x of r.undo) await placeByHand(db, ROUND, x, ADMIN, NOW);
    expect(days(A)).toEqual(MORNINGS.map((d) => `${d} morning`));
    expect(days(B)).toEqual(days(A));
  });
});

describe("hard stops: nothing is saved and nobody is told, whatever he said yes to", () => {
  const ok = ["time", "partner", "list", "fourth"] as const;
  it("away", () => world().refuses({ userIds: [M], batch: "morning", ok: [...ok] }, /Mira: away or on leave/));
  it("away, also for a student not on the OPD list", () => world().refuses({ userIds: [O], batch: "morning", ok: [...ok] }, /Omi: away or on leave/));
  it("on leave", () => world().refuses({ date: LEAVE, ok: [...ok] }, /Esha: away or on leave/));
  it("same student twice a day, also in the other half of the day", () => world({ seats: 7 }).refuses({ date: EVENINGS[1]!, batch: "morning", ok: [...ok] }, /Esha: already comes this day, in the evening/));
  it("more than the seats", () => world({ seats: 1 }).refuses({ userIds: [A, B], batch: "morning" }, /Only 1 place is free\. You picked 2/));
  it("a full session", () => world().refuses({ date: MORNINGS[1]!, batch: "morning", ok: [...ok] }, /This session is full/));
  it("never above 4 students, also with more seats", async () => {
    const w = world({ seats: 7 });
    await w.put({ date: MORNINGS[1]!, batch: "morning", userIds: [O], ok: [...ok] });
    const [E2, F] = ["2026-11-23", "morning"] as const;
    told.length = 0;
    await w.refuses({ date: E2, batch: F, userIds: [A, B, M, E, O], ok: [...ok] }, /Only 4 places are free\. You picked 5/);
  });
  it("OPD closed that day", () => world().refuses({ date: HOLIDAY, ok: [...ok] }, /no OPD in the evening that day/));
  it("OPD called off that day", async () => {
    const w = world();
    w.t().clinic_sessions!.push({ id: "5e000000-0000-4000-8000-000000000002", date: EMPTY, start_time: "17:00", end_time: "20:00", kind: "opd_evening", status: "cancelled", cohort_ids: [COHORT], title: "OPD" });
    await w.refuses({ ok: [...ok] }, /no OPD in the evening that day/);
  });
  it("a day that is over", () => world().refuses({ date: "2026-11-10", ok: [...ok] }, /That day is over/));
  it("today: open until the session starts", async () => {
    const TODAY = "2026-11-11";
    const w = world();
    expect((await placeBoard(w.db, ROUND, NOW)).sessions.filter((s) => s.date === TODAY).map((s) => s.batch)).toEqual(["evening"]);
    await w.refuses({ date: TODAY, batch: "morning", ok: [...ok] }, /session has started/);
    // Instead of a later day, and back again with Undo.
    const r = await w.put({ date: TODAY, instead: { [E]: EVENINGS[2]! } });
    expect(w.days(E)).toEqual([EVENINGS[0], TODAY, EVENINGS[1], EVENINGS[3]].map((d) => `${d} evening`));
    for (const x of r.undo) await placeByHand(w.db, ROUND, x, ADMIN, NOW);
    expect(w.days(E)).toEqual(EVENINGS.map((d) => `${d} evening`));
    await w.put({ date: TODAY });
    expect(w.days(E)).toContain(`${TODAY} evening extra`);
  });
  it("a student who is not in this batch", () => world().refuses({ userIds: [u(9)], ok: [...ok] }, /not in this batch/));
  it("the day given up is over or has cases logged", async () => {
    await world().refuses({ instead: { [E]: EVENINGS[0]! } }, /no such day to replace/);
    const w = world({ rows: { clinic_case_logs: [{ id: "10600000-0000-4000-8000-000000000001", assignment_id: "a5a5a5a5-0000-4000-8000-000000000023", user_id: E, cohort_id: COHORT, date: EVENINGS[1], cases: 2, absent: false, note: null }] } });
    await w.refuses({ instead: { [E]: EVENINGS[1]! } }, /no such day to replace/);
  });
  it("a day of the schedule is not taken off as an extra", async () => {
    const w = world();
    await expect(placeByHand(w.db, ROUND, { action: "off", userIds: [E], date: EVENINGS[1]! }, ADMIN, NOW)).rejects.toThrow(/not an extra visit/);
    expect(w.days(E)).toHaveLength(4);
  });
});

describe("warnings he can overrule in one tap", () => {
  it("a 4th student in a session", async () => {
    const w = world({ seats: 7 });
    await w.refuses({ userIds: [O], date: MORNINGS[1]!, batch: "morning", ok: ["list"] }, /That makes 4 students\. 3 is the usual number, 4 the most/);
    await w.put({ userIds: [O], date: MORNINGS[1]!, batch: "morning", ok: ["list", "fourth"] });
    expect(w.days(O)).toEqual([`${MORNINGS[1]} morning extra`]);
    told.length = 0;
    await w.refuses({ date: MORNINGS[1]!, batch: "morning", ok: ["time", "fourth"] }, /already comes|full/);
  });

  it("another time than asked", async () => {
    const w = world();
    await w.refuses({ batch: "morning" }, /Esha asked for the evening\. This is the morning/);
    await w.put({ batch: "morning", ok: ["time"] });
    expect(w.days(E)).toContain(`${EMPTY} morning extra`);
  });

  it("travel partner left out: says so and offers both", async () => {
    const w = world();
    await w.refuses({ userIds: [A], batch: "morning" }, /Asha travels with Bela, who is not picked/);
    const b = await placeBoard(w.db, ROUND, NOW);
    expect(placeWarnings(b, [A], EMPTY, "morning")).toMatchObject([{ code: "partner", add: B }]);
    expect(placeWarnings(b, [A, B], EMPTY, "morning")).toEqual([]);
    await w.put({ userIds: [A], batch: "morning", ok: ["partner"] });
    expect(w.days(A)).toContain(`${EMPTY} morning extra`);
    expect(w.days(B)).toHaveLength(4);
  });

  it("the partner is away: says why and does not offer them", async () => {
    const w = world();
    w.t().clinic_opd_away!.push({ cohort_id: COHORT, user_id: B, date: EMPTY, kind: "away" });
    const [warn] = placeWarnings(await placeBoard(w.db, ROUND, NOW), [A], EMPTY, "morning");
    expect(warn!.text).toBe("Asha travels with Bela, who cannot come: away or on leave this day.");
    expect(warn!.add).toBeUndefined();
  });

  it("not on the OPD list", async () => {
    const w = world();
    await w.refuses({ userIds: [O], date: "2026-11-23", batch: "morning" }, /Omi is not on the OPD list/);
    await w.put({ userIds: [O], date: "2026-11-23", batch: "morning", ok: ["list"] });
    expect(w.days(O)).toEqual(["2026-11-23 morning extra"]);
  });
});

describe("picking students", () => {
  it("search, filters and order", async () => {
    const b = await placeBoard(world().db, ROUND, NOW);
    const names = (q: string, f = NO_FILTER, date = EMPTY) => pickList(b, date, q, f).map((p) => p.name);
    expect(names("")).toEqual(["Asha", "Bela", "Esha", "Mira", "Omi"]);
    expect(names("bel")).toEqual(["Bela"]);
    expect(names("r3")).toEqual(["Esha"]);
    expect(names("", { ...NO_FILTER, time: "evening" })).toEqual(["Esha"]);
    expect(names("", { ...NO_FILTER, free: true }, EVENINGS[2]!)).toEqual(["Omi"]);
    // Nothing logged and 3 days ahead: 6 cases of 8.
    expect(names("", { ...NO_FILTER, behind: true })).toEqual(["Asha", "Bela", "Esha", "Mira"]);
    expect(dayStop(b.people.find((p) => p.userId === M)!, EMPTY)).toBe("Away or on leave this day");
  });

  it("extra or instead, chosen for him: extra when behind or with no day left, else the next day", async () => {
    const b = await placeBoard(world().db, ROUND, NOW);
    expect(insteadOf(b, [E, O])).toEqual({});
    const fine = { ...b, people: b.people.map((p) => ({ ...p, behind: false })) };
    expect(insteadOf(fine, [A, B, O])).toEqual({ [A]: MORNINGS[1], [B]: MORNINGS[1] });
    // What he changed wins, and a travel partner follows.
    expect(insteadOf(fine, [A, B], { [A]: MORNINGS[3]! })).toEqual({ [A]: MORNINGS[3], [B]: MORNINGS[3] });
    expect(insteadOf(fine, [A], { [A]: "extra" })).toEqual({});
    expect(insteadOf(b, [E], { [E]: EVENINGS[2]! })).toEqual({ [E]: EVENINGS[2] });
  });

  it("one goes instead and one as an extra, in one save", async () => {
    const w = world();
    const r = await w.put({ userIds: [A, B], batch: "morning", instead: { [A]: MORNINGS[1]! } });
    expect(w.days(A)).toHaveLength(4);
    expect(w.days(B)).toHaveLength(5);
    expect(r.told).toMatch(/Extra visit: Bela\..*Instead of .*13 Nov.*: Asha\./);
    for (const x of r.undo) await placeByHand(w.db, ROUND, x, ADMIN, NOW);
    expect(w.days(A)).toEqual(w.days(B));
  });

  it("the week, and what a tap opens", () => {
    expect(weekDates("2026-11-11")).toEqual(["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14"]);
    expect(weekDates("2026-11-15")[0]).toBe("2026-11-16");
    const s = (date: string, batch: ClinicBatch, n = 0) => ({ date, batch, seats: 3, people: n ? [{ userId: A, name: "Asha" }] : [] });
    const live = [s("2026-11-10", "morning", 1), s("2026-11-11", "morning", 1), s("2026-11-13", "morning", 1)];
    const all = allDays(live, { sessions: [s("2026-11-11", "evening"), s("2026-11-13", "morning")] }, "2026-11-11");
    // Past and started from the live days; coming days from the board.
    expect(all.map((x) => `${x.date} ${x.batch} ${x.people.length}`)).toEqual(["2026-11-10 morning 1", "2026-11-11 morning 1", "2026-11-11 evening 0", "2026-11-13 morning 0"]);
    expect(all.map((x) => opensSession(x, "2026-11-11"))).toEqual([true, true, false, false]);
  });

  it("the app uses the same rules", () => {
    const rest = (f: string) => readFileSync(f, "utf8").split("\n").slice(1).join("\n");
    expect(rest("apps/mobile/src/clinic/place.ts")).toBe(rest("src/lib/clinic/place.ts"));
  });
});
