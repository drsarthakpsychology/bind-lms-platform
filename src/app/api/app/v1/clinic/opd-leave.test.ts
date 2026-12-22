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
const OLD_TEAM = "7e7e7e7e-0000-4000-8000-000000000001";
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
/** Round answers written straight in (as if each student filled the form). */
const answered = (ids: string[]) => {
  for (const u of ids) if (!tables().clinic_opd_round_prefs!.some((p) => p.user_id === u)) tables().clinic_opd_round_prefs!.push({ round_id: roundId(), user_id: u, cohort_id: COHORT, time_pref: u === sid(7) || u === sid(8) || u === sid(9) ? "evening" : "morning", weekdays: [], unavailable: [], submitted_at: "2026-12-14T00:00:00Z", updated_at: "2026-12-14T00:00:00Z", set_by: u, locked: true });
};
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

  it("declined with a reason: nothing moves, no leave used; not there that day counts as missed", async () => {
    await published();
    const before = rowsOf(S);
    const day = String(before[0]!.date);
    const r = await ask(day);
    await decide(r.id, "decline", "We need you that day");
    expect(rowsOf(S)).toEqual(before);
    expect(tables().clinic_leave_requests![0]).toMatchObject({ status: "rejected", decision_note: "We need you that day" });
    expect(await used()).toMatchObject({ used: 0 });
    vi.setSystemTime(Date.parse(`${day}T20:00:00Z`));
    expect(await used()).toMatchObject({ used: 1 });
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
