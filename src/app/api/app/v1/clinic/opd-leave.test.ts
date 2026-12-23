import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

// The real scheduler (src/lib/clinic/round-plan.ts, tested on its own) runs here too.

import { clearDeviceCache } from "@/lib/app-api/devices";
import { PUT as savePref } from "./opd/round/pref/route";
import { POST as openRound } from "./admin/opd/round/route";
import { PATCH as patchRound } from "./admin/opd/round/[id]/route";
import { POST as make } from "./admin/opd/round/[id]/make/route";
import { POST as publish } from "./admin/opd/round/[id]/publish/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
/** Monday 14 Dec 2026, 09:00 in India. */
const NOW = Date.parse("2026-12-14T03:30:00Z");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
const sid = (i: number) => (i === 0 ? STUDENT_ID : `5a5a5a5a-0000-4000-8000-${String(i).padStart(12, "0")}`);
/** Ten students: 0 to 6 had picked morning before, 7 to 9 evening. */
const ALL = Array.from({ length: 10 }, (_, i) => sid(i));
let T: { student: string; admin: string; view: string; other: string };
type Row = Record<string, unknown>;

function seed(missing: string[] = [], extra: Record<string, Row[]> = {}) {
  resetGuard(
    {
      profiles: [
        ...ALL.map((id, i) => (id === STUDENT_ID ? profileRow() : profileRow({ id, email: `s${i}@example.com`, name: `Student ${String(i).padStart(2, "0")}`, roll_number: `R${i}` }))),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID, sid(1)].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      cohort_members: ALL.map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_sessions: [],
      clinic_attendance: [],
      clinic_leave_allowances: [],
      clinic_leave_requests: [],
      clinic_opd_settings: [
        {
          cohort_id: COHORT,
          seats: Object.fromEntries([1, 2, 3, 4, 5].map((d) => [String(d), { morning: 7, evening: 7 }])),
          cases_per_visit: 2, start_date: "2026-11-16", end_date: "2026-12-31", late_minutes: 10, holidays: [], freeze_days: 7,
        },
      ],
      clinic_opd_prefs: ALL.filter((u) => u !== sid(9)).map((u, i) => ({ user_id: u, cohort_id: COHORT, batch: i < 7 ? "morning" : "evening" })),
      clinic_case_quotas: [],
      clinic_case_extras: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
      clinic_teams: [],
      clinic_team_members: [],
      clinic_day_requests: [],
      clinic_opd_rounds: [],
      clinic_opd_round_prefs: [],
      ...extra,
    },
    missing,
  );
  T = { student: tok("s"), admin: tok("a"), view: tok("v"), other: tok("o") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
  G.users[T.other] = { id: sid(1), email: "s1@example.com" };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const tables = () => G.db.tables as Record<string, Row[]>;

const OPEN = { cohortId: COHORT, startDate: "2026-12-21", endDate: "2027-01-29", closesOn: "2026-12-18", closesTime: "21:00" };
async function openR(t = T.admin, body: Row = OPEN) {
  return send(openRound, "/clinic/admin/opd/round", t, body);
}
const roundId = () => String(tables().clinic_opd_rounds![0]!.id);
const pref = (t: string, body: Row) => send(savePref, "/clinic/opd/round/pref", t, { roundId: roundId(), ...body }, "PUT");
const closeR = () => send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "close" }, "PATCH", { id: roundId() });
const leads = (ids: string[]) => send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "leads", leadIds: ids }, "PATCH", { id: roundId() });
const makeR = (body: Row = {}) => send(make, `/clinic/admin/opd/round/${roundId()}/make`, T.admin, body, "POST", { id: roundId() });
const publishR = (body: Row = {}) => send(publish, `/clinic/admin/opd/round/${roundId()}/publish`, T.admin, body, "POST", { id: roundId() });
const days = (u: string) =>
  tables()
    .clinic_opd_assignments!.filter((a) => a.user_id === u && a.state === "published")
    .map((a) => String(a.date))
    .sort();

/** Open, answer, close, leads 0 (morning) and 7 (evening), make, publish. */
async function published() {
  await openR();
  await pref(T.student, { timePref: "morning", weekdays: [1, 3], unavailable: ["2026-12-21"] });
  await closeR();
  await leads([STUDENT_ID, sid(7)]);
  expect((await makeR()).status).toBe(200);
  const r = await publishR();
  expect(r.status).toBe(200);
  return r;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed([], { clinic_opd_events: [], clinic_opd_away: [], clinic_opd_away_ranges: [], clinic_online_requests: [], clinic_leave_allowances: [{ user_id: sid(2), cohort_id: COHORT, allowance: 2 }] });
});
afterEach(() => vi.useRealTimers());

/**
 * OPD leave on a published schedule (owner, 23 Dec 2026): it waits for the admin, uses one leave,
 * takes the visit off that day (the schedule repairs itself), and Take back puts every day back.
 */
describe("OPD leave", () => {
  const db = () => G.db as never;
  const S = sid(2);
  const rowsOf = (u: string) => (tables().clinic_opd_assignments ?? []).filter((a) => a.user_id === u && a.state === "published").map((a) => ({ ...a })).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const planOf = (u: string) => (tables().clinic_opd_rounds![0]!.plan as { visits: { userId: string; date: string }[] }).visits.filter((v) => v.userId === u).map((v) => v.date).sort();
  const sessionOn = (date: string) => String(tables().clinic_sessions!.find((s) => s.date === date && s.kind === "opd_morning")!.id);
  const used = async () => (await import("@/lib/clinic/student")).getMyLeave(db(), S, COHORT, Date.now()).then((r) => r.balance);
  const ask = async (date: string) => (await import("@/lib/clinic/student")).requestLeave(db(), S, { cohortId: COHORT, sessionIds: [sessionOn(date)], reason: "Family function" }, Date.now());
  const decide = async (id: string, decision: "approve" | "decline" | "take_back", note?: string) => (await import("@/lib/clinic/requests")).decideRequest(db(), { source: "leave", id, decision, ...(note ? { note } : {}) }, ADMIN_ID, Date.now());

  it("waits, then approved: one leave used, the visit leaves that day and moves later; Take back restores the days, the leaves and the plan exactly", async () => {
    await published();
    const before = rowsOf(S);
    const planBefore = planOf(S);
    const day = String(before[0]!.date);
    const r = await ask(day);
    expect(r.status).toBe("pending");
    expect(rowsOf(S)).toEqual(before);
    expect(await used()).toMatchObject({ used: 0, pending: 1, left: 2 });

    expect((await decide(r.id, "approve")).status).toBe("approved");
    expect(days(S)).not.toContain(day);
    expect(days(S)).toHaveLength(before.length);
    expect(planOf(S)).toEqual(days(S));
    expect(await used()).toMatchObject({ used: 1, left: 1 });

    expect((await decide(r.id, "take_back")).status).toBe("waiting");
    // The very same rows (ids, team, round), the same plan, no leave used.
    expect(rowsOf(S)).toEqual(before);
    expect(planOf(S)).toEqual(planBefore);
    expect(await used()).toMatchObject({ used: 0, pending: 1, left: 2 });
    // The safety pass finds nothing to repair.
    const { repairPublished } = await import("@/lib/clinic/rounds");
    expect((await repairPublished(db(), COHORT, null, Date.now())).moved).toBe(0);
    // And it can be approved again.
    await decide(r.id, "approve");
    expect(days(S)).not.toContain(day);
  });

  it("declined with a reason: nothing moves, no leave used; marked Absent that day uses no leave either", async () => {
    await published();
    const before = rowsOf(S);
    const day = String(before[0]!.date);
    const r = await ask(day);
    await decide(r.id, "decline", "We need you that day");
    expect(rowsOf(S)).toEqual(before);
    expect(tables().clinic_leave_requests![0]).toMatchObject({ status: "rejected", decision_note: "We need you that day" });
    expect(await used()).toMatchObject({ used: 0 });
    vi.setSystemTime(Date.parse(`${day}T20:00:00Z`));
    expect(await used()).toMatchObject({ used: 0 }); // nobody marked it yet
    const s = tables().clinic_sessions!.find((x) => x.date === day && x.kind === `opd_${before[0]!.batch}`)!;
    (tables().clinic_attendance ??= []).push({ id: "abs", session_id: s.id, user_id: S, in_at: null, out_at: null });
    expect(await used()).toMatchObject({ used: 0 });
  });

  it("asked on the same day: it still waits; approved, that day is on leave", async () => {
    await published();
    const day = days(S)[0]!;
    vi.setSystemTime(Date.parse(`${day}T00:30:00Z`)); // 06:00 in India
    const r = await ask(day);
    expect(r.status).toBe("pending");
    await decide(r.id, "approve");
    const { getMyOpd } = await import("@/lib/clinic/student");
    const v = (await getMyOpd(db(), S, COHORT, Date.now())).visits.find((x) => x.date === day);
    expect(v?.state).toBe("on_leave");
    expect(await used()).toMatchObject({ used: 1, left: 1 });
  });

  it("cases already sent for the new day: Take back refuses, the approval stays", async () => {
    await published();
    const was = days(S);
    const day = was[0]!;
    const r = await ask(day);
    await decide(r.id, "approve");
    const added = rowsOf(S).find((a) => !was.includes(String(a.date)))!;
    tables().clinic_case_logs!.push({ id: "log1", assignment_id: added.id, user_id: S, cohort_id: COHORT, date: added.date, cases: 2, absent: false, note: null });
    await expect(decide(r.id, "take_back")).rejects.toThrow(/already sent/);
    expect(tables().clinic_leave_requests![0]!.status).toBe("approved");
    expect(days(S)).not.toContain(day);
  });

  it("a day with no OPD cannot be asked", async () => {
    await published();
    const other = tables().clinic_sessions!.find((s) => s.kind === "opd_evening" && !days(S).includes(String(s.date))) ?? tables().clinic_sessions!.find((s) => s.kind === "opd_evening")!;
    const { requestLeave } = await import("@/lib/clinic/student");
    await expect(requestLeave(db(), S, { cohortId: COHORT, sessionIds: [String(other.id)], reason: "Exam" }, Date.now())).rejects.toThrow("You have no OPD on that day");
  });

  it("after publish, days off cannot be saved alone; asking for them makes an OPD leave that waits", async () => {
    await published();
    Object.assign(tables().clinic_opd_settings![0]!, { engine_mode: "off" });
    const { addMyRange } = await import("@/lib/clinic/engine/away-ranges");
    const { saveAvailability } = await import("@/lib/clinic/engine/students");
    const day = days(S)[1]!;
    await expect(addMyRange(db(), S, { cohortId: COHORT, from: day, to: day }, Date.now())).rejects.toThrow("ask for OPD leave");
    await expect(saveAvailability(db(), S, { cohortId: COHORT, away: [day] }, Date.now())).rejects.toThrow("ask for OPD leave");
    expect(tables().clinic_opd_away).toEqual([]);
    const r = await addMyRange(db(), S, { cohortId: COHORT, from: day, to: day, reason: "Wedding", ask: true }, Date.now());
    expect(r.range).toBeNull();
    expect(tables().clinic_opd_away_ranges).toEqual([]);
    expect(tables().clinic_leave_requests).toHaveLength(1);
    expect(tables().clinic_leave_requests![0]).toMatchObject({ status: "pending", kind: "leave", session_ids: [sessionOn(day)] });
    expect(days(S)).toContain(day);
  });
});

/** What an independent review broke (23 Dec 2026): each one stays fixed. */
describe("changes to OPD days are safe to approve and to take back", () => {
  // The table's primary key, which the batch's lock rests on.
  beforeEach(() => void (G.db.unique.clinic_opd_events = [["id"]]));
  const db = () => G.db as never;
  const [A, B] = [sid(1), sid(2)];
  const all = () => (tables().clinic_opd_assignments ?? []).filter((a) => a.state === "published").map((a) => ({ ...a })).sort((x, y) => `${String(x.user_id)}${String(x.date)}`.localeCompare(`${String(y.user_id)}${String(y.date)}`));
  const rowsOf = (u: string) => all().filter((a) => a.user_id === u);
  const plan = () => JSON.parse(JSON.stringify(tables().clinic_opd_rounds![0]!.plan)) as { visits: { userId: string; date: string; batch: string }[]; teams: { teamId: string; batch: string; members: string[]; leadId: string | null }[]; needsDay?: unknown[] };
  const teamOf = (u: string) => tables().clinic_team_members!.find((m) => m.user_id === u)?.team_id;
  const batchOf = (u: string) => tables().clinic_teams!.find((t) => t.id === teamOf(u))?.batch;
  const link = () => void (tables().clinic_opd_pairs = [A, B].map((u) => ({ cohort_id: COHORT, user_id: u, pair_id: "70707070-0000-4000-8000-000000000001" })));
  const id = (n: number) => `d0d0d0d0-0000-4000-8000-00000000000${n}`;
  const askFor = (n: number, user: string, over: Row) => void tables().clinic_day_requests!.push({ id: id(n), cohort_id: COHORT, user_id: user, weekday: null, round_id: roundId(), from_date: null, to_batch: null, reason: null, status: "pending", created_at: new Date(NOW).toISOString(), ...over });
  const decide = async (source: "leave" | "change", rid: string, decision: "approve" | "take_back", more: { partners?: "together" } = {}) => (await import("@/lib/clinic/requests")).decideRequest(db(), { source, id: rid, decision, ...more }, ADMIN_ID, Date.now());
  const leaveFor = async (u: string, date: string) =>
    (await import("@/lib/clinic/student")).requestLeave(db(), u, { cohortId: COHORT, sessionIds: [String(tables().clinic_sessions!.find((s) => s.date === date && s.kind === `opd_${String(rowsOf(u).find((a) => a.date === date)!.batch)}`)!.id)], reason: "Family function" }, Date.now());
  const picture = () => ({ rows: all(), visits: plan().visits, teams: plan().teams.map((t) => ({ id: t.teamId, m: [...t.members].sort(), lead: t.leadId })), members: tables().clinic_team_members!.map((m) => `${String(m.user_id)}:${String(m.team_id)}`).sort(), leads: tables().clinic_teams!.map((t) => `${String(t.id)}:${String(t.lead_id)}`).sort() });

  it("a move to the evening takes the travel partner along, to one team with the same days; Take back restores every day, team and lead", async () => {
    link();
    await published();
    expect(teamOf(A)).toBe(teamOf(B));
    const before = picture();
    askFor(1, A, { kind: "batch", to_batch: "evening" });
    const { adminRequests, requestDecideSchema } = await import("@/lib/clinic/requests");
    expect((await adminRequests(db(), COHORT, true, NOW)).sections.opd.waiting[0]!.partners).toMatchObject({ names: "Student 02" });
    // Nobody can part them: not a call without the names seen (an older app), not "only this student".
    await expect(decide("change", id(1), "approve")).rejects.toThrow("Travel partners stay together");
    expect(requestDecideSchema.safeParse({ source: "change", id: id(1), decision: "approve", partners: "alone" }).success).toBe(false);
    expect(picture()).toEqual(before);
    expect(tables().clinic_day_requests![0]!.status).toBe("pending");

    const r = await decide("change", id(1), "approve", { partners: "together" });
    expect(r.message).toContain("together with Student 02");
    expect([batchOf(A), batchOf(B)]).toEqual(["evening", "evening"]);
    expect(teamOf(A)).toBe(teamOf(B));
    expect(days(A)).toEqual(days(B));
    expect(days(A)).toHaveLength(before.rows.filter((x) => x.user_id === A).length);
    expect(rowsOf(A).every((x) => x.batch === "evening")).toBe(true);

    expect((await decide("change", id(1), "take_back")).status).toBe("waiting");
    expect(picture()).toEqual(before);
    // And approving again still works.
    await decide("change", id(1), "approve", { partners: "together" });
    expect(teamOf(A)).toBe(teamOf(B));
  });

  it("a student whose partner is already in the evening only goes to the partner's team", async () => {
    await published();
    askFor(1, A, { kind: "batch", to_batch: "evening" });
    await decide("change", id(1), "approve");
    link();
    const mate = String(teamOf(A));
    tables().clinic_teams!.push({ ...tables().clinic_teams!.find((t) => t.id === mate)!, id: id(9), name: "Other evening team", lead_id: null, position: 9 });
    askFor(2, B, { kind: "batch", to_batch: "evening" });
    const { decideDayRequest } = await import("@/lib/clinic/day-requests");
    await expect(decideDayRequest(db(), id(2), { decision: "approve", apply: { toTeamId: id(9) } }, ADMIN_ID, Date.now())).rejects.toThrow("pick that team");
    await decide("change", id(2), "approve");
    expect(teamOf(B)).toBe(mate);
  });

  it("an old 'cannot come' request takes both partners off that day and says each still needs one; Take back gives the same days back", async () => {
    link();
    await published();
    const before = picture();
    const day = days(A)[0]!;
    expect(days(B)).toContain(day);
    askFor(1, A, { kind: "date", from_date: day });
    const r = await decide("change", id(1), "approve", { partners: "together" });
    expect(r.giveDay?.dates).toEqual([day]);
    expect(r.message).toContain("need a day");
    expect([...days(A), ...days(B)]).not.toContain(day);
    expect(plan().needsDay).toHaveLength(2);
    await decide("change", id(1), "take_back");
    expect(picture()).toEqual(before);
  });

  it("an OPD leave approved before days were remembered: Take back says which day is missing, never that all is back", async () => {
    await published();
    const day = days(B)[0]!;
    const r = await leaveFor(B, day);
    await decide("leave", r.id, "approve");
    tables().clinic_opd_events = [];
    const back = await decide("leave", r.id, "take_back");
    expect(days(B)).not.toContain(day);
    expect(back.message).toContain("could not be put back");
    expect(back.message).not.toMatch(/^Taken back/);
    expect(back.giveDay).toEqual({ userId: B, dates: [day] });
  });

  it("two leaves approved at the same moment, then both taken back at the same moment: nobody loses a day", async () => {
    await published();
    const before = all();
    const l1 = await leaveFor(A, days(A)[0]!);
    const l2 = await leaveFor(B, days(B)[0]!);
    await Promise.all([decide("leave", l1.id, "approve"), decide("leave", l2.id, "approve")]);
    expect([days(A).length, days(B).length]).toEqual([before.filter((x) => x.user_id === A).length, before.filter((x) => x.user_id === B).length]);
    await Promise.all([decide("leave", l1.id, "take_back"), decide("leave", l2.id, "take_back")]);
    expect(all()).toEqual(before);
    expect(tables().clinic_opd_events!.some((e) => e.action === "saving")).toBe(false);
  });

  it("the student already came on the new day: Take back keeps that day and its attendance, and says so", async () => {
    await published();
    const was = days(B);
    const r = await leaveFor(B, was[0]!);
    await decide("leave", r.id, "approve");
    const added = rowsOf(B).find((a) => !was.includes(String(a.date)))!;
    const s = tables().clinic_sessions!.find((x) => x.date === added.date && x.kind === `opd_${String(added.batch)}`)!;
    tables().clinic_attendance!.push({ id: "came", session_id: s.id, user_id: B, in_at: `${String(added.date)}T04:00:00Z`, out_at: `${String(added.date)}T07:00:00Z` });
    vi.setSystemTime(Date.parse(`${String(added.date)}T12:00:00Z`));
    const back = await decide("leave", r.id, "take_back");
    expect(back.message).toContain("They came on");
    expect(days(B)).toContain(added.date);
    expect(days(B)).toHaveLength(was.length);
    expect(tables().clinic_attendance!.some((x) => x.id === "came")).toBe(true);
  });
});
