import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const told = vi.hoisted(() => [] as { userIds: string[]; title: string; text?: string; html?: string; batchId?: string }[]);
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async (n: (typeof told)[number]) => (told.push(n), 1), notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));
vi.mock("./round-notice", () => ({ opdNotice: async (n: { userId: string; title: string; text: string }) => (told.push({ userIds: [n.userId], title: n.title, text: n.text }), 1) }));

import type { ClinicBatch } from "@/lib/app-api/contract";
import { makeTestDb } from "@/lib/app-api/test-db";
import { completeCohort } from "./engine/ops";
import { certStandings } from "./certificate-attendance";
import { loadBundle, trackerRow, type Db } from "./data";
import { runDayClock } from "./day-clock";
import { saveDaySettings } from "./day-settings";
import { confirmCancelled, giveFreeSeat, listCancelled, listFreeSeats, undoCancelled, undoFreeSeat } from "./free-seats";
import { answerPartnerAsk, askPartners, myPartnerAsks } from "./partner-asks";
import { decidePapersMissing, papersMissing } from "./papers-missing";
import { myReflections, saveReflection } from "./reflections";
import { repairPublished } from "./rounds";
import type { RoundPlan } from "./round-plan";
import { answerSessionQuestion, openQuestion, sendDueQuestions, writeSessionQuestion } from "./session-question";
import { daysAhead, studentLeft } from "./student-left";
import { instant } from "./time";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ROUND = "0d0d0d0d-0000-4000-8000-000000000001";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const u = (n: number) => `11111111-1111-4111-8111-11111111111${n}`;
/** Asha and Bela travel together (morning), Mira leads the morning, Esha the evening. */
const [A, B, M, E] = [u(1), u(2), u(3), u(4)] as [string, string, string, string];
const NAMES = new Map([[A, "Asha"], [B, "Bela"], [M, "Mira"], [E, "Esha"]]);
const TM = "7ea00000-0000-4000-8000-000000000001";
const TE = "7ea00000-0000-4000-8000-000000000002";
/** Wednesday 11 Nov 2026. */
const at = (d: string, t: string) => instant(d, t);
const NOW = at("2026-11-11", "11:00");
const MORNINGS = ["2026-11-10", "2026-11-13", "2026-11-17", "2026-11-20"];
const EVENINGS = ["2026-11-10", "2026-11-13", "2026-11-16", "2026-11-19"];
const GONE = "2026-11-13";
const SES = "5e5e5e5e-0000-4000-8000-0000000000e1";
const CLASS = "5e5e5e5e-0000-4000-8000-0000000000e2";

type Row = Record<string, unknown>;
type World = Db & { tables: Record<string, Row[]>; unique: Record<string, string[][]>; missing: Set<string> };
const dayId = (user: string, date: string) => `a5a5a5a5-${user.slice(-4)}-4000-8000-0000${date.replaceAll("-", "")}`;
const caseId = (n: number) => `ca5eca5e-0000-4000-8000-00000000000${n}`;

function world(settings: Row = {}, rows: Record<string, Row[]> = {}): World {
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
  const db = makeTestDb({
    cohorts: [{ id: COHORT, name: "Cohort 2", status: "active", completed_at: null, created_at: "2026-10-01T00:00:00Z" }],
    profiles: [...[...NAMES].map(([id, name], i) => ({ id, name, roll_number: `R${i}`, role: "student", status: "active", email: `s${i}@example.com` })), { id: ADMIN, name: "Owner", role: "admin", status: "active", email: "o@example.com" }],
    cohort_members: [...NAMES.keys()].map((user_id) => ({ cohort_id: COHORT, user_id, added_at: "2026-11-01T00:00:00Z" })),
    clinic_opd_students: [...NAMES.keys()].map((user_id) => ({ cohort_id: COHORT, user_id, shift: user_id === E ? "evening" : "morning", on_list: true, status: "active", updated_at: "2026-11-01T00:00:00Z" })),
    clinic_opd_settings: [{ cohort_id: COHORT, seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 3, evening: 3 }])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7, doc_grace_days: 2, reflections_on: false, reflection_days: 2, reflections_from: null, cert_needs_reflections: false, papers_auto: false, papers_auto_from: null, papers_message_day: null, papers_card_day: null, ask_partner: false, session_seats: 4, ...settings }],
    clinic_opd_rounds: [{ id: ROUND, cohort_id: COHORT, name: "Round", status: "published", start_date: "2026-11-09", end_date: "2026-11-30", params: { seats: { morning: 3, evening: 3 }, caseTarget: 8, casesPerVisit: 2, oneTeam: true }, plan, seed: 1, lead_ids: [M, E], locks: {}, edits: 0, created_at: "2026-11-01T00:00:00Z", published_at: "2026-11-08T00:00:00Z", notified_at: "2026-11-08T00:00:00Z" }],
    clinic_teams: plan.teams.map((t, position) => ({ id: t.teamId, cohort_id: COHORT, name: t.name, batch: t.batch, lead_id: t.leadId, position, status: "active", chat_link: null })),
    clinic_team_members: plan.teams.flatMap((t) => t.members.map((user_id) => ({ cohort_id: COHORT, user_id, team_id: t.teamId }))),
    clinic_opd_assignments: plan.visits.map((x) => ({ id: dayId(x.userId, x.date), cohort_id: COHORT, user_id: x.userId, date: x.date, batch: x.batch, state: "published", source: "new", kind: "regular", published_at: null, round_id: ROUND, team_id: x.batch === "morning" ? TM : TE })),
    clinic_opd_pairs: [A, B].map((user_id) => ({ cohort_id: COHORT, user_id, pair_id: "pair" })),
    clinic_case_quotas: [...NAMES.keys()].map((user_id) => ({ cohort_id: COHORT, user_id, base: 8 })),
    ...rows,
  }) as unknown as World;
  db.unique.clinic_opd_assignments = [["cohort_id", "user_id", "date"]];
  db.unique.clinic_reflections = [["case_id"]];
  return db;
}
const days = (db: World, who: string) => db.tables.clinic_opd_assignments!.filter((a) => a.user_id === who).map((a) => `${a.date} ${a.batch}`).sort();
const planDays = (db: World, who: string) => (db.tables.clinic_opd_rounds![0]!.plan as RoundPlan).visits.filter((v) => v.userId === who).map((v) => v.date).sort();

beforeEach(() => void (told.length = 0));

describe("reflections: two numbers, and the old one never moves", () => {
  /** Two accepted cases on 10 Nov, and one PDF waiting for 13 Nov. */
  const cases = (settings: Row = {}) =>
    world({ reflections_on: true, reflections_from: "2026-11-13", ...settings }, {
      clinic_case_logs: [{ id: "log1", assignment_id: dayId(A, "2026-11-10"), user_id: A, cohort_id: COHORT, date: "2026-11-10", cases: 2, absent: false, note: null }],
      clinic_case_records: [1, 2, 3].map((n) => ({ id: caseId(n), cohort_id: COHORT, user_id: A, source: "opd", completion: "completed", assignment_id: dayId(A, n < 3 ? "2026-11-10" : GONE), slot: n < 3 ? n : 1, case_date: n < 3 ? "2026-11-10" : GONE })),
      clinic_case_papers: [3].map((n) => ({ id: `p${n}`, case_id: caseId(n), cohort_id: COHORT, user_id: A, kind: "case", status: "submitted" })),
    });
  const write = (n: number, clientId = "client-0001", more: Row = {}) => ({ caseId: caseId(n), clientId, answers: { surprised: "The calm", differently: "Sleep", hard: "Silence" }, ...more }) as Parameters<typeof saveReflection>[2];

  it("accepted and complete are apart; planner numbers and certificate are the same before and after", async () => {
    const db = cases();
    const now = at("2026-11-14", "10:00");
    const numbers = async () => [(await certStandings(db, [A], now)).get(A), trackerRow(await loadBundle(db, COHORT), { userId: A, name: "Asha", roll: null }, "2026-11-14", now).cases];
    const before = await numbers();
    const first = await myReflections(db, A, null, now);
    expect(first.counts).toEqual({ accepted: 2, complete: 0, missing: 2 });
    expect(first.cases.map((c) => [c.caseId, c.state, c.accepted])).toEqual([[caseId(3), "todo", false], [caseId(1), "old", true], [caseId(2), "old", true]]);
    expect((await saveReflection(db, A, write(1), now)).counts).toEqual({ accepted: 2, complete: 1, missing: 1 });
    // One on a case not accepted yet adds to neither number.
    expect((await saveReflection(db, A, write(3), now)).counts).toEqual({ accepted: 2, complete: 1, missing: 1 });
    expect(await numbers()).toEqual(before);
  });

  it("the certificate looks at it only when the switch is on", async () => {
    const now = at("2026-11-14", "10:00");
    const db = cases();
    db.tables.clinic_case_quotas!.find((q) => q.user_id === A)!.base = 2;
    db.tables.clinic_opd_assignments = db.tables.clinic_opd_assignments!.filter((a) => a.user_id !== A || a.date === "2026-11-10");
    expect((await certStandings(db, [A], now)).get(A)).toMatchObject({ ready: true });
    await saveDaySettings(db, { cohortId: COHORT, certificateWaits: true }, ADMIN, now);
    expect((await certStandings(db, [A], now)).get(A)).toMatchObject({ ready: false, cases: { done: 2, needed: 2 }, reflections: { done: 0, needed: 2 } });
    await saveReflection(db, A, write(1), now);
    await saveReflection(db, A, write(2, "client-0002"), now);
    expect((await certStandings(db, [A], now)).get(A)).toMatchObject({ ready: true, reflections: { done: 2, needed: 2 } });
  });

  it("due at the end of the second day after the OPD, late still taken and marked, the phone's time counts", async () => {
    const late = at("2026-11-16", "00:10");
    const one = await saveReflection(cases(), A, write(3), late);
    expect(one.case).toMatchObject({ state: "written", dueAt: new Date(at("2026-11-16", "00:00")).toISOString(), written: { late: true } });
    // Written in time without internet, arrived late.
    const two = await saveReflection(cases(), A, write(3, "client-0001", { writtenAt: new Date(at("2026-11-15", "22:00")).toISOString() }), late);
    expect(two.case.written).toMatchObject({ late: false });
  });

  it("sent twice counts once; needs all three; a patient's detail is stopped; nobody else's case", async () => {
    const db = cases();
    const now = at("2026-11-14", "10:00");
    await Promise.all([saveReflection(db, A, write(3), now), saveReflection(db, A, write(3), now)]);
    expect(db.tables.clinic_reflections).toHaveLength(1);
    await expect(saveReflection(db, A, { ...write(1), answers: { surprised: "x", differently: " ", hard: "y" } }, now)).rejects.toThrow(/all three/);
    await expect(saveReflection(db, A, { ...write(1), answers: { surprised: "Call 9876543210", differently: "a", hard: "b" } }, now)).rejects.toMatchObject({ details: { patientDetails: ["phone"] } });
    await expect(saveReflection(db, B, write(1), now)).rejects.toThrow(/not found/);
  });

  it("off, or before the database step: nothing to show", async () => {
    expect(await myReflections(cases({ reflections_on: false }), A, null, NOW)).toMatchObject({ ready: false, cases: [] });
    const db = cases();
    db.missing.add("clinic_reflections");
    expect((await myReflections(db, A, null, NOW)).ready).toBe(false);
  });
});

describe("a cancelled OPD", () => {
  const cancelled = () => world({}, { clinic_sessions: [{ id: SES, title: "OPD Morning", kind: "opd_morning", date: GONE, start_time: "11:00:00", end_time: "14:00:00", cohort_ids: [COHORT], status: "cancelled", compulsory: false }] });

  it("suggests a new day for each, the pair on the same one, and moves nobody by itself", async () => {
    const db = cancelled();
    const [item] = (await listCancelled(db, COHORT, true, NOW)).items;
    expect(item!.people.map((p) => p.name)).toEqual(["Asha", "Bela", "Mira"]);
    const [a, b] = item!.people;
    expect(a!.suggest).toEqual({ date: "2026-11-14", batch: "morning", free: expect.any(Number) });
    expect(b!.suggest!.date).toBe(a!.suggest!.date);
    expect(days(db, A)).toContain(`${GONE} morning`);
  });

  it("one yes moves them, days and plan together, and Undo puts back exactly the same rows", async () => {
    const db = cancelled();
    const rows = () => db.tables.clinic_opd_assignments!.map(({ id, user_id, date, batch, kind, team_id, round_id }) => ({ id, user_id, date, batch, kind, team_id, round_id })).sort((x, y) => String(x.id).localeCompare(String(y.id)));
    const before = rows();
    const { items } = await listCancelled(db, COHORT, true, NOW);
    const picks = items[0]!.people.map((p) => ({ userId: p.userId, date: p.suggest!.date, batch: p.suggest!.batch }));
    const r = await confirmCancelled(db, { cohortId: COHORT, sessionId: SES, picks }, ADMIN, NOW);
    expect(r.next.items).toEqual([]);
    for (const p of picks) {
      expect(days(db, p.userId)).toContain(`${p.date} morning`);
      expect(days(db, p.userId)).toHaveLength(4);
      expect(planDays(db, p.userId)).toEqual(days(db, p.userId).map((d) => d.slice(0, 10)));
    }
    expect(told.filter((n) => n.title === "Your new OPD day")).toHaveLength(3);
    await undoCancelled(db, { cohortId: COHORT, undoId: r.undoId }, ADMIN, NOW);
    expect(rows()).toEqual(before);
    expect(planDays(db, A)).toEqual(MORNINGS);
    await expect(undoCancelled(db, { cohortId: COHORT, undoId: r.undoId }, ADMIN, NOW)).rejects.toThrow(/already/);
  });

  it("one bad pick: nobody moves", async () => {
    const db = cancelled();
    const picks = [{ userId: A, date: "2026-11-14", batch: "morning" as const }, { userId: M, date: "2026-11-17", batch: "morning" as const }];
    await expect(confirmCancelled(db, { cohortId: COHORT, sessionId: SES, picks }, ADMIN, NOW)).rejects.toThrow(/Nothing was changed/);
    expect(days(db, A)).toEqual(MORNINGS.map((d) => `${d} morning`));
  });
});

describe("free seats", () => {
  it("4 seats to begin with, names until 9 pm the evening before, one seat never goes twice", async () => {
    const db = world({}, { clinic_attendance: [], clinic_case_logs: [{ id: "l", assignment_id: dayId(E, "2026-11-10"), user_id: E, cohort_id: COHORT, date: "2026-11-10", cases: 0, absent: true, note: null }] });
    const seat = async (now: number) => (await listFreeSeats(db, COHORT, true, 14, now)).items.find((s) => s.date === "2026-11-17" && s.batch === "morning")!;
    expect(await seat(NOW)).toMatchObject({ seats: 4, free: 1, freed: false });
    // Esha missed her OPD: she comes first, though she asked for evenings.
    expect((await seat(NOW)).suggestions[0]).toMatchObject({ userId: E, owed: true });
    expect((await seat(at("2026-11-16", "21:00"))).suggestions).toEqual([]);
    const give = (userId: string) => giveFreeSeat(db, { cohortId: COHORT, date: "2026-11-17", batch: "morning", userIds: [userId] }, ADMIN, NOW);
    const r = await give(E);
    await expect(give(E)).rejects.toThrow(/full|free/);
    expect(days(db, E)).toContain("2026-11-17 morning");
    await undoFreeSeat(db, { cohortId: COHORT, undo: r.undo }, ADMIN, NOW);
    expect(days(db, E)).toEqual(EVENINGS.map((d) => `${d} evening`));
  });

  it("a student ends: coming days are free, the partner is told, the day that is over stays", async () => {
    const db = world();
    const ahead = await daysAhead(db, A, NOW);
    Object.assign(db.tables.profiles!.find((p) => p.id === A)!, { status: "blocked", block_reason: "[removed]" });
    await studentLeft(db, ahead, ADMIN, NOW);
    expect(days(db, A)).toEqual(["2026-11-10 morning"]);
    expect(days(db, B)).toEqual(MORNINGS.map((d) => `${d} morning`));
    expect(told.filter((n) => n.userIds[0] === B && /does not come to OPD/.test(n.title))).toHaveLength(1);
    expect((await listFreeSeats(db, COHORT, true, 14, NOW)).items.filter((s) => s.freed).map((s) => s.date)).toEqual(MORNINGS.slice(1));
  });
});

describe("the travel partner", () => {
  const leave = (on: boolean) => world({ ask_partner: on }, { clinic_opd_away: [{ cohort_id: COHORT, user_id: A, date: GONE, kind: "away" }] });

  it("switch off: both move, as today. On: the other keeps the day and is asked once", async () => {
    const off = leave(false);
    await repairPublished(off, COHORT, ADMIN, NOW);
    expect(days(off, B)).not.toContain(`${GONE} morning`);
    expect(off.tables.clinic_partner_asks ?? []).toEqual([]);

    const on = leave(true);
    await repairPublished(on, COHORT, ADMIN, NOW);
    expect(days(on, A)).not.toContain(`${GONE} morning`);
    expect(days(on, B)).toContain(`${GONE} morning`);
    expect(on.tables.clinic_partner_asks).toHaveLength(1);
    await repairPublished(on, COHORT, ADMIN, NOW);
    expect(on.tables.clinic_partner_asks).toHaveLength(1);
  });

  it("alone keeps the day; move goes to the partner's day; a second, other answer is refused", async () => {
    const db = leave(true);
    await repairPublished(db, COHORT, ADMIN, NOW);
    const [ask] = (await myPartnerAsks(db, B, NOW)).asks;
    expect(ask).toMatchObject({ partner: "Asha", canMove: true });
    const r = await answerPartnerAsk(db, B, ask!.id, "move", NOW);
    expect(r).toMatchObject({ result: "moved", day: ask!.partnerDay });
    expect(days(db, B)).toEqual(days(db, A));
    await expect(answerPartnerAsk(db, B, ask!.id, "alone", NOW)).rejects.toThrow(/already/);

    const two = leave(true);
    await repairPublished(two, COHORT, ADMIN, NOW);
    const [q] = (await myPartnerAsks(two, B, NOW)).asks;
    expect(await answerPartnerAsk(two, B, q!.id, "alone", NOW)).toMatchObject({ result: "stays" });
    expect(days(two, B)).toContain(`${GONE} morning`);
    expect((await myPartnerAsks(two, B, NOW)).asks).toEqual([]);
  });

  it("a failure to ask never stops the schedule", async () => {
    const db = leave(true);
    db.missing.add("clinic_partner_asks");
    await askPartners(db, COHORT, [{ userId: A, from: GONE, to: null, batch: "morning", teamKey: null, guest: false }], db.tables.clinic_opd_rounds![0]!.plan as RoundPlan, [[A, B]], NOW);
    expect(told).toEqual([]);
  });
});

describe("papers missing, by the clock", () => {
  const sent: string[] = [];
  const send = (async (n: { userIds: string[]; title: string; batchId?: string }) => {
    const key = `${n.batchId}:${n.userIds}`;
    if (sent.includes(key)) return { error: null, created: 0, emailed: 0, emailFailed: 0, batchId: null, alreadySent: true };
    sent.push(key);
    told.push(n);
    return { error: null, created: n.userIds.length, emailed: 0, emailFailed: 0, batchId: null };
  }) as unknown as Parameters<typeof runDayClock>[2];
  beforeEach(() => void (sent.length = 0));
  const ses = { id: SES, title: "OPD Evening", kind: "opd_evening", date: GONE, start_time: "17:00:00", end_time: "20:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false };
  const only = (settings: Row = {}) => {
    const db = world({ papers_auto: true, papers_auto_from: "2026-11-12", ...settings }, { clinic_sessions: [ses] });
    db.tables.clinic_opd_assignments = db.tables.clinic_opd_assignments!.filter((a) => a.user_id === E && String(a.date) <= GONE);
    return db;
  };

  it("message on day 2, card on day 4, nothing twice, nothing about days before the switch", async () => {
    const db = only();
    for (const d of ["2026-11-13", "2026-11-14", "2026-11-15", "2026-11-15", "2026-11-16", "2026-11-17", "2026-11-17"]) await runDayClock(db, at(d, "10:10"), send);
    expect(told.map((n) => [n.userIds[0], n.title])).toEqual([[E, "Send your OPD cases"], [ADMIN, "1 student has not sent OPD cases"]]);
    expect((await papersMissing(db, COHORT, true, at("2026-11-16", "10:00"))).items).toEqual([]);
    expect((await papersMissing(db, COHORT, true, at("2026-11-20", "10:00"))).items.map((i) => [i.userId, i.date])).toEqual([[E, GONE]]);
  });

  it("follows the batch's own last date, and his own numbers when he set them", async () => {
    const three = only({ doc_grace_days: 3 });
    await runDayClock(three, at("2026-11-15", "10:10"), send);
    expect(told).toEqual([]);
    await runDayClock(three, at("2026-11-16", "10:10"), send);
    expect(told).toHaveLength(1);
    await expect(saveDaySettings(only(), { cohortId: COHORT, papersCardDay: 2 }, ADMIN, NOW)).rejects.toThrow(/after the message/);
  });

  it("papers sent: no message and no card. More days: the card waits. Attendance and cases never change", async () => {
    const paid = only();
    paid.tables.clinic_case_records = [{ id: caseId(1), cohort_id: COHORT, user_id: E, source: "opd", completion: "completed", assignment_id: dayId(E, GONE), slot: 1, case_date: GONE }];
    paid.tables.clinic_case_papers = [{ id: "p", case_id: caseId(1), cohort_id: COHORT, user_id: E, kind: "case", status: "submitted" }];
    for (const d of ["2026-11-15", "2026-11-17"]) await runDayClock(paid, at(d, "10:10"), send);
    expect(told).toEqual([]);

    const db = only();
    const now = at("2026-11-17", "11:00");
    const r = await decidePapersMissing(db, { assignmentId: dayId(E, GONE), action: "more_days", days: 2 }, ADMIN, now);
    expect(r.next.items).toEqual([]);
    expect((await papersMissing(db, COHORT, true, at("2026-11-20", "11:00"))).items).toHaveLength(1);
    expect(db.tables.clinic_attendance ?? []).toEqual([]);
    expect(db.tables.clinic_case_logs ?? []).toEqual([]);
  });

  it("switches off: silent", async () => {
    await runDayClock(only({ papers_auto: false }), at("2026-11-15", "10:10"), send);
    expect(told).toEqual([]);
  });
});

describe("the question after a session", () => {
  const D = "2026-11-11";
  const make = () =>
    world({}, {
      clinic_sessions: [{ id: CLASS, title: "Case discussion", kind: "class", date: D, start_time: "11:00:00", end_time: "13:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: true, tracking_started_at: new Date(at(D, "11:00")).toISOString(), tracking_ended_at: new Date(at(D, "12:50")).toISOString() }],
      clinic_attendance: [{ id: "att", session_id: CLASS, user_id: A, in_at: new Date(at(D, "11:02")).toISOString(), out_at: new Date(at(D, "12:50")).toISOString() }],
    });
  const quiet = (async () => ({ error: null, created: 1 })) as unknown as Parameters<typeof sendDueQuestions>[2];

  it("only who was in is asked, until noon the next day, and attendance is not touched", async () => {
    const db = make();
    const before = JSON.stringify(db.tables.clinic_attendance);
    await writeSessionQuestion(db, CLASS, "What do you check first?", ADMIN, at(D, "13:00"), quiet);
    expect((await openQuestion(db, A, at(D, "13:10"))).open).toMatchObject({ sessionId: CLASS });
    expect((await openQuestion(db, B, at(D, "13:10"))).open).toBeNull();
    await answerSessionQuestion(db, A, CLASS, { clientId: "client-0001", answer: "Attention" }, at(D, "13:10"));
    // The skip that waited on the phone does not take it away.
    expect(await answerSessionQuestion(db, A, CLASS, { clientId: "client-0002", skip: true }, at(D, "13:11"))).toMatchObject({ answer: "Attention" });
    expect((await openQuestion(db, A, at(D, "13:12"))).open).toBeNull();
    await expect(answerSessionQuestion(db, A, CLASS, { clientId: "client-0003", answer: "Late" }, at("2026-11-12", "12:00"))).rejects.toThrow(/closed/);
    await expect(answerSessionQuestion(db, B, CLASS, { clientId: "client-0004", answer: "x" }, at(D, "13:10"))).rejects.toThrow(/no question/);
    expect(JSON.stringify(db.tables.clinic_attendance)).toBe(before);
  });
});

describe("ending a batch", () => {
  it("not while a paper waits that he can open; then it ends", async () => {
    const db = world({ engine_mode: "off" }, {
      clinic_case_records: [{ id: caseId(1), cohort_id: COHORT, user_id: A, source: "opd", completion: "completed", assignment_id: dayId(A, "2026-11-10"), slot: 1, case_date: "2026-11-10" }],
      clinic_case_papers: [{ id: "p", case_id: caseId(1), cohort_id: COHORT, user_id: A, kind: "case", status: "submitted" }],
    });
    const end = () => completeCohort(db, { id: ADMIN, role: "admin" } as Parameters<typeof completeCohort>[1], COHORT, { complete: true }, NOW);
    await expect(end()).rejects.toMatchObject({ details: { reason: "papers_waiting", count: 1 } });
    expect(db.tables.cohorts![0]!.status).toBe("active");
    db.tables.clinic_case_papers![0]!.status = "approved";
    expect((await end()).status).toBe("ended");
  });
});

it("the app has the same types, word for word", () => {
  expect(readFileSync("apps/mobile/src/api/contract-day.ts", "utf8")).toBe(readFileSync("src/lib/app-api/contract-day.ts", "utf8"));
});
