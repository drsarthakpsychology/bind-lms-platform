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
import { GET as myRound } from "./opd/round/route";
import { PUT as savePref } from "./opd/round/pref/route";
import { POST as askChange } from "./opd/change-request/route";
import { DELETE as withdrawChange } from "./opd/change-request/[id]/route";
import { PUT as chatLink } from "./opd/team/chat-link/route";
import { GET as myTeam } from "./opd/team/route";
import { GET as myOpd } from "./opd/route";
import { PUT as pickBatch } from "./opd/batch/route";
import { GET as admin, POST as openRound } from "./admin/opd/round/route";
import { PATCH as patchRound } from "./admin/opd/round/[id]/route";
import { sendHeldNotices, UNDO_MS } from "@/lib/clinic/rounds";
import { POST as remind } from "./admin/opd/round/[id]/remind/route";
import { POST as resend } from "./admin/opd/round/[id]/resend/route";
import { POST as make } from "./admin/opd/round/[id]/make/route";
import { GET as preview, PATCH as editPreview } from "./admin/opd/round/[id]/preview/route";
import { POST as publish } from "./admin/opd/round/[id]/publish/route";
import { PATCH as live } from "./admin/opd/round/[id]/live/route";
import { GET as queue } from "./admin/opd/day-requests/route";
import { POST as decide } from "./admin/opd/day-requests/[id]/route";
import { POST as updateSchedule } from "./admin/opd/schedule/route";
import { PATCH as editTeam, POST as buildTeams } from "./admin/opd/teams/route";
import { PUT as adminBatch } from "./admin/opd/batch/route";
import { POST as askDay } from "./opd/day-request/route";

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
const get = (fn: Fn, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const tables = () => G.db.tables as Record<string, Row[]>;
const notices = () => (tables().notifications ?? []).length;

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
  seed();
});
afterEach(() => vi.useRealTimers());

describe("OPD rounds before the database step", () => {
  beforeEach(() => seed(["clinic_opd_rounds", "clinic_opd_round_prefs"]));

  it("reads answer ready: false, writes answer 503, old screens unchanged", async () => {
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.status).toBe(200);
    expect(mine.data).toMatchObject({ ready: false, round: null });
    const a = await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.admin);
    expect(a.status).toBe(200);
    expect(a.data.ready).toBe(false);
    const o = await openR();
    expect(o.status).toBe(503);
    expect(o.error!.message).toBe("OPD preferences are not switched on yet. They start once the OPD preferences database update is run.");
    const id = "11111111-1111-4111-8111-111111111111";
    expect((await send(savePref, "/clinic/opd/round/pref", T.student, { roundId: id, timePref: "morning", weekdays: [1, 2], unavailable: [] }, "PUT")).status).toBe(503);
    expect((await send(make, `/clinic/admin/opd/round/${id}/make`, T.admin, {}, "POST", { id })).status).toBe(503);
    expect((await send(askChange, "/clinic/opd/change-request", T.student, { kind: "other", reason: "Exams that week" })).status).toBe(503);
    // Old answers keep their old shape.
    const team = await get(myTeam, "/clinic/opd/team", T.student);
    expect(team.data).toMatchObject({ batch: "morning" });
    expect(team.data.mode).toBeUndefined();
    const opd = await get(myOpd, "/clinic/opd", T.student);
    expect(opd.status).toBe(200);
    expect(opd.data.round).toBeUndefined();
  });
});

describe("OPD rounds: who may do what", () => {
  it("a view-only admin reads everything and gets 403 on every write", async () => {
    await openR();
    const id = roundId();
    expect((await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.view)).data.canWrite).toBe(false);
    expect((await get(preview, `/clinic/admin/opd/round/${id}/preview`, T.view, { id })).status).toBe(200);
    expect((await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}&kinds=all`, T.view)).status).toBe(200);
    const writes = [
      await openR(T.view),
      await send(patchRound, `/clinic/admin/opd/round/${id}`, T.view, { action: "close" }, "PATCH", { id }),
      await send(remind, `/clinic/admin/opd/round/${id}/remind`, T.view, {}, "POST", { id }),
      await send(make, `/clinic/admin/opd/round/${id}/make`, T.view, {}, "POST", { id }),
      await send(editPreview, `/clinic/admin/opd/round/${id}/preview`, T.view, { action: "discard" }, "PATCH", { id }),
      await send(publish, `/clinic/admin/opd/round/${id}/publish`, T.view, {}, "POST", { id }),
      await send(live, `/clinic/admin/opd/round/${id}/live`, T.view, { action: "remove", userId: sid(2) }, "PATCH", { id }),
    ];
    expect(writes.map((w) => w.status)).toEqual([403, 403, 403, 403, 403, 403, 403]);
  });

  it("a student cannot read the admin view or another student's answer", async () => {
    await openR();
    expect((await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.student)).status).toBe(403);
    expect((await get(preview, `/clinic/admin/opd/round/${roundId()}/preview`, T.student, { id: roundId() })).status).toBe(403);
    await pref(T.other, { timePref: "evening", weekdays: [2, 4], unavailable: ["2026-12-22"] });
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.data.pref).toBeNull();
  });
});

describe("OPD rounds: preferences", () => {
  it("opening tells every student once; a second round is refused while one is going", async () => {
    const r = await openR();
    expect(r.status).toBe(200);
    expect(r.data.round).toMatchObject({ status: "collecting", open: true, startDate: "2026-12-21" });
    expect(notices()).toBe(ALL.length);
    const n = tables().notifications![0]!;
    expect(String(n.body)).toMatch(/Open until Fri,? 18 Dec, 9 pm\./);
    expect(String(n.body)).not.toMatch(/[–—]/);
    expect((await openR()).status).toBe(409);
    expect(notices()).toBe(ALL.length);
  });

  it("the student sees the form with OPD weekdays and dates only", async () => {
    await openR();
    const r = await get(myRound, "/clinic/opd/round", T.student);
    expect(r.data.round).toMatchObject({ status: "open", weekdays: [1, 2, 3, 4, 5], minWeekdays: 2, maxUnavailable: 8 });
    expect(r.data.round.openDates).toContain("2026-12-21");
    expect(r.data.round.openDates).not.toContain("2026-12-26");
    expect(r.data.canEdit).toBe(true);
  });

  it("save checks the limits and an edit keeps the first save time", async () => {
    await openR();
    expect((await pref(T.student, { timePref: "morning", weekdays: [1], unavailable: [] })).error!.message).toBe("Tick at least two days.");
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: ["2027-03-01"] })).status).toBe(400);
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: ["2026-12-26"] })).status).toBe(400);
    const nine = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"];
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: nine })).error!.message).toBe("That is the most dates you can mark. Ask the admin if you need more.");
    const ok = await pref(T.student, { timePref: "either", weekdays: [1, 2], unavailable: ["2026-12-21"] });
    expect(ok.status).toBe(200);
    expect(ok.data.pref).toMatchObject({ timePref: "either", weekdays: [1, 2], unavailable: ["2026-12-21"] });
    const first = ok.data.pref.submittedAt;
    vi.setSystemTime(NOW + 3_600_000);
    // Save once: the admin lets the student change it, then the edit keeps the first save time.
    expect((await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "unlock", userId: STUDENT_ID }, "PATCH", { id: roundId() })).status).toBe(200);
    const again = await pref(T.student, { timePref: "morning", weekdays: [1, 2, 3], unavailable: [] });
    expect(again.data.pref.submittedAt).toBe(first);
    expect(again.data.pref.updatedAt).not.toBe(first);
    // The admin may mark more dates for a student.
    const a = await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "pref", userId: sid(3), pref: { timePref: "morning", weekdays: [1, 2], unavailable: nine } }, "PATCH", { id: roundId() });
    expect(a.status).toBe(200);
    expect(a.data.people.find((p: { userId: string }) => p.userId === sid(3))).toMatchObject({ answered: true, away: 9, filledByAdmin: true });
  });

  it("closed: saving is refused and the answer is kept", async () => {
    await openR();
    await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    await closeR();
    const r = await pref(T.student, { timePref: "evening", weekdays: [1, 2], unavailable: [] });
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe("Preferences are closed now. Your last saved answer is kept.");
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.data).toMatchObject({ canEdit: false, round: { status: "closed" }, pref: { timePref: "morning" } });
    // Passing the closing time closes it too, with no status change.
    seed();
    await openR();
    vi.setSystemTime(Date.parse("2026-12-18T16:00:00Z"));
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] })).status).toBe(409);
  });

  it("the old one-time pick also counts as an answer while a round is open", async () => {
    await openR();
    const r = await send(pickBatch, "/clinic/opd/batch", tok("nine"), { batch: "evening" }, "PUT");
    // The token is unknown: sign in student 9 first.
    expect(r.status).toBe(401);
    G.users[tok("nine")] = { id: sid(9), email: "s9@example.com" };
    (G.db.tables.app_devices as Row[]).push({ id: "d9", user_id: sid(9), device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null });
    const ok = await send(pickBatch, "/clinic/opd/batch", tok("nine"), { batch: "evening" }, "PUT");
    expect(ok.status).toBe(200);
    expect(ok.data.round).toMatchObject({ status: "open", filled: true });
    expect(tables().clinic_opd_round_prefs!.find((p) => p.user_id === sid(9))).toMatchObject({ time_pref: "evening", weekdays: [], locked: false });
    // No days were ticked: the form can still be saved once, then it locks.
    expect((await pref(tok("nine"), { timePref: "evening", weekdays: [1, 2], unavailable: [] })).status).toBe(200);
    expect((await pref(tok("nine"), { timePref: "morning", weekdays: [1, 2], unavailable: [] })).status).toBe(409);
  });

  it("remind tells only those who have not answered", async () => {
    await openR();
    await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    const before = notices();
    const r = await send(remind, `/clinic/admin/opd/round/${roundId()}/remind`, T.admin, {}, "POST", { id: roundId() });
    expect(r.data.notified).toBe(ALL.length - 1);
    expect(notices() - before).toBe(ALL.length - 1);
    expect(tables().notifications!.slice(before).some((n) => n.user_id === STUDENT_ID)).toBe(false);
  });
});

describe("OPD rounds: make, preview, publish", () => {
  it("make refuses while open, then makes a draft with nothing live", async () => {
    await openR();
    expect((await makeR()).status).toBe(409);
    await closeR();
    await leads([STUDENT_ID]);
    // One morning lead and the default 7 seats: the whole morning side is one team; students attend individually, so this is fine.
    const short = await makeR();
    expect(short.status).toBe(200);
    expect(short.data.teams).toHaveLength(1);
    expect(short.data.teams[0].members.length).toBeGreaterThan(7);
    await leads([STUDENT_ID, sid(7)]);
    const r = await makeR({ allowBigTeams: false });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ made: true, status: "draft", visitsEach: 4 });
    expect(r.data.teams).toHaveLength(2);
    expect(tables().clinic_teams).toHaveLength(0);
    expect(tables().clinic_opd_assignments).toHaveLength(0);
    const p = await get(preview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { id: roundId() });
    expect(p.data.problems.filter((x: { hard: boolean }) => x.hard)).toEqual([]);
    expect(p.data.stale).toEqual([]);
  });

  it("a hand move is kept as a lock; discard goes back to no draft", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(1), sid(7)]);
    const r = await makeR();
    const list = r.data.teams as { key: string; leadId: string; members: { userId: string; lead: boolean }[] }[];
    const a = list.find((t) => t.leadId === STUDENT_ID);
    const b = list.find((t) => t.leadId === sid(1));
    const mover = a!.members.find((m) => !m.lead)!.userId;
    // A lead cannot be moved: a plain line, nothing saved.
    const lead = await send(editPreview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { action: "move", userId: sid(1), toTeamKey: a!.key }, "PATCH", { id: roundId() });
    expect(lead.status).toBe(409);
    expect(lead.error!.message).toContain("A lead cannot be moved");
    const moved = await send(editPreview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { action: "move", userId: mover, toTeamKey: b!.key }, "PATCH", { id: roundId() });
    expect(moved.status).toBe(200);
    expect(moved.data.edits).toBe(1);
    const inB = moved.data.teams.find((t: { key: string }) => t.key === b!.key).members.find((m: { userId: string }) => m.userId === mover);
    expect(inB.locked).toBe(true);
    const gone = await send(editPreview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { action: "discard" }, "PATCH", { id: roundId() });
    expect(gone.data).toMatchObject({ made: false, status: "closed" });
  });

  it("publish writes teams, members and days; old teams archived, none deleted; logged and outside days untouched; told once; a second press does nothing", async () => {
    const LOGGED = "a5a5a5a5-0000-4000-8000-000000000001";
    const OUTSIDE = "a5a5a5a5-0000-4000-8000-000000000002";
    const OLD2 = "7e7e7e7e-0000-4000-8000-000000000002";
    const OLD3 = "7e7e7e7e-0000-4000-8000-000000000003";
    seed([], {
      clinic_teams: [
        { id: OLD_TEAM, cohort_id: COHORT, batch: "morning", name: "Team Old", position: 0, lead_id: sid(5), created_at: "2026-11-01T00:00:00Z", chat_link: "https://chat.example.com/old" },
        { id: OLD2, cohort_id: COHORT, batch: "morning", name: "Team Older", position: 1, lead_id: sid(4), created_at: "2026-11-01T00:00:00Z" },
        { id: OLD3, cohort_id: COHORT, batch: "evening", name: "Team Oldest", position: 2, lead_id: sid(8), created_at: "2026-11-01T00:00:00Z" },
      ],
      clinic_team_members: ALL.map((u, i) => ({ cohort_id: COHORT, user_id: u, team_id: i < 4 ? OLD_TEAM : i < 7 ? OLD2 : OLD3 })),
      clinic_opd_assignments: [
        { id: LOGGED, cohort_id: COHORT, user_id: sid(2), date: "2026-12-22", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" },
        { id: OUTSIDE, cohort_id: COHORT, user_id: sid(2), date: "2026-12-15", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" },
        // Someone who is not a scheduled student (a former member): their row stays.
        { id: "a5a5a5a5-0000-4000-8000-000000000003", cohort_id: COHORT, user_id: "f0f0f0f0-0000-4000-8000-000000000001", date: "2026-12-23", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" },
      ],
      clinic_case_logs: [{ id: "l1", assignment_id: LOGGED, user_id: sid(2), cohort_id: COHORT, date: "2026-12-22", cases: 2, absent: false, note: null }],
    });
    const r = await published();
    expect(r.data).toMatchObject({ teams: 2, archived: 1, already: false });
    expect(r.data.notified).toBe(ALL.length);
    const teams = tables().clinic_teams!;
    // Two rows reused for the two new teams, the third archived: no team deleted.
    expect(teams.map((t) => t.id).sort()).toEqual([OLD_TEAM, OLD2, OLD3]);
    const archived = teams.filter((t) => t.archived_at);
    expect(archived).toHaveLength(1);
    expect(tables().clinic_team_members!.every((m) => m.team_id !== archived[0]!.id)).toBe(true);
    expect(tables().clinic_opd_rounds![0]!.before).toBeTruthy();
    // A reused row is a new group: its old chat link goes.
    expect(teams.every((t) => !t.chat_link)).toBe(true);
    expect(tables().clinic_opd_assignments!.some((a) => a.user_id === "f0f0f0f0-0000-4000-8000-000000000001")).toBe(true);
    // The logged day and the day before the round's dates stay.
    expect(tables().clinic_opd_assignments!.some((a) => a.id === LOGGED)).toBe(true);
    expect(tables().clinic_opd_assignments!.some((a) => a.id === OUTSIDE)).toBe(true);
    // The student's away date is not one of their days; days carry the round and team.
    expect(days(STUDENT_ID)).not.toContain("2026-12-21");
    const mine = tables().clinic_opd_assignments!.filter((a) => a.user_id === STUDENT_ID);
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((a) => a.round_id === roundId() && typeof a.team_id === "string")).toBe(true);
    expect(tables().clinic_case_quotas!.find((q) => q.user_id === STUDENT_ID)!.base).toBe(8);
    // OPD sessions are made, one per scheduled (date, time of day), for this cohort only.
    const opdSessions = () => (tables().clinic_sessions ?? []).filter((s) => s.kind === "opd_morning" || s.kind === "opd_evening");
    expect(opdSessions().length).toBeGreaterThan(0);
    expect(opdSessions().every((s) => (s.cohort_ids as string[]).includes(COHORT))).toBe(true);
    expect(opdSessions().every((s) => (s.start_time as string) < (s.end_time as string))).toBe(true);
    const n = notices();
    const again = await publishR();
    expect(again.data).toMatchObject({ already: true, notified: 0 });
    expect(notices()).toBe(n);
    expect(opdSessions().length).toBeGreaterThan(0);
    // The student's view.
    const view = await get(myRound, "/clinic/opd/round", T.student);
    expect(view.data.round.status).toBe("published");
    expect(view.data.schedule.team).toMatchObject({ iAmLead: true, chatLink: null });
    // The lead alone gets each member's upcoming days, server-gated.
    expect(Array.isArray(view.data.schedule.team!.memberDays)).toBe(true);
    expect(view.data.schedule.team!.memberDays!.length).toBeGreaterThan(0);
    expect(view.data.schedule.team!.memberDays![0]!.days).toBeInstanceOf(Array);
    expect(view.data.schedule.days.length).toBeGreaterThan(0);
    expect(view.data.canAskChange).toBe(true);
  });

  it("Undo after publishing: notices wait, Undo puts the old days, teams and members back and the round returns to review; after the time the cron sends the notices once", async () => {
    const OLD_DAY = "a5a5a5a5-0000-4000-8000-000000000009";
    seed([], {
      clinic_teams: [{ id: OLD_TEAM, cohort_id: COHORT, batch: "morning", name: "Team Old", position: 0, lead_id: sid(5), created_at: "2026-11-01T00:00:00Z", chat_link: "https://chat.example.com/old" }],
      clinic_team_members: ALL.map((u) => ({ cohort_id: COHORT, user_id: u, team_id: OLD_TEAM })),
      clinic_opd_assignments: [{ id: OLD_DAY, cohort_id: COHORT, user_id: STUDENT_ID, date: "2026-12-24", batch: "evening", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" }],
    });
    await openR();
    await pref(T.student, { timePref: "morning", weekdays: [1, 3], unavailable: ["2026-12-21"] });
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    expect((await makeR()).status).toBe(200);
    const before = notices();
    const r = await publishR({ holdNotices: true });
    expect(r.status).toBe(200);
    expect(r.data.notified).toBe(0);
    expect(typeof r.data.undoUntil).toBe("string");
    expect(notices()).toBe(before);
    expect(days(STUDENT_ID)).not.toEqual(["2026-12-24"]);
    const undo = await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "undoPublish" }, "PATCH", { id: roundId() });
    expect(undo.status).toBe(200);
    expect(undo.data.round.status).toBe("draft");
    expect(days(STUDENT_ID)).toEqual(["2026-12-24"]);
    expect(tables().clinic_opd_assignments!.find((a) => a.id === OLD_DAY)!.batch).toBe("evening");
    expect(tables().clinic_team_members!.every((m) => m.team_id === OLD_TEAM)).toBe(true);
    const old = tables().clinic_teams!.find((t) => t.id === OLD_TEAM)!;
    expect(old).toMatchObject({ name: "Team Old", archived_at: null, chat_link: "https://chat.example.com/old" });
    expect(tables().clinic_teams!.filter((t) => t.id !== OLD_TEAM).every((t) => t.archived_at)).toBe(true);
    expect(notices()).toBe(before);
    // Publish again, wait past the Undo time: Undo is refused and the cron sends the notices once.
    expect((await publishR({ holdNotices: true })).status).toBe(200);
    vi.setSystemTime(new Date(Date.now() + UNDO_MS + 1000));
    expect((await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "undoPublish" }, "PATCH", { id: roundId() })).status).toBe(409);
    expect(await sendHeldNotices(G.db as never, Date.now())).toBe(ALL.length);
    expect(await sendHeldNotices(G.db as never, Date.now())).toBe(0);
    expect(notices()).toBe(before + ALL.length);
  });

  it("a publish that fails half way finishes when pressed again", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    await makeR();
    const from = G.db.from;
    let fail = true;
    G.db.from = ((t: string) => {
      const q = from(t) as unknown as { upsert: (...a: unknown[]) => unknown };
      if (t === "clinic_team_members") {
        const real = q.upsert.bind(q);
        q.upsert = (...a: unknown[]) => {
          if (!fail) return real(...a);
          fail = false;
          return { then: (ok: (v: unknown) => unknown) => ok({ data: null, error: { code: "XX000", message: "write failed" } }) };
        };
      }
      return q;
    }) as unknown as typeof G.db.from;
    const first = await publishR();
    expect(first.status).toBe(500);
    expect(tables().clinic_opd_rounds![0]!.status).toBe("publishing");
    const second = await publishR();
    G.db.from = from;
    expect(second.status).toBe(200);
    expect(tables().clinic_opd_rounds![0]!.status).toBe("published");
    expect(tables().clinic_teams).toHaveLength(2);
    expect(tables().clinic_team_members).toHaveLength(ALL.length);
  });

  it("publish is refused while a student is placed on a date they cannot come", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    await makeR();
    // A leave approved after the preview was made: the stale line shows, Publish refuses.
    const plan = tables().clinic_opd_rounds![0]!.plan as { visits: { userId: string; date: string }[] };
    const day = plan.visits.find((v) => v.userId === sid(2))!.date;
    tables().clinic_opd_round_prefs!.push({ round_id: roundId(), user_id: sid(2), cohort_id: COHORT, time_pref: "morning", weekdays: [1, 2], unavailable: [day], submitted_at: "2026-12-14T00:00:00Z", updated_at: "2026-12-14T00:00:00Z", set_by: null });
    const p = await get(preview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { id: roundId() });
    expect(p.data.stale).toContain("1 new leave");
    const hard = (p.data.problems as { hard: boolean; text: string }[]).filter((x) => x.hard);
    expect(hard[0]!.text).toContain("a date they cannot come");
    expect(hard[0]!.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    const r = await publishR();
    expect(r.status).toBe(409);
    expect(tables().clinic_opd_rounds![0]!.status).toBe("draft");
    expect(tables().clinic_teams).toHaveLength(0);
  });
});

describe("OPD rounds: round mode switches the old rotation off", () => {
  it("old team actions answer 409, the old team answer hides the weekday section, ?mode=round keeps it", async () => {
    await published();
    expect((await send(updateSchedule, "/clinic/admin/opd/schedule", T.admin, { cohortId: COHORT })).status).toBe(409);
    expect((await send(buildTeams, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, batch: "morning", leadIds: [sid(1)] })).status).toBe(409);
    const team = tables().clinic_teams![0]!;
    const move = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "remove", teamId: team.id, userId: sid(1) }, "PATCH");
    expect(move.status).toBe(409);
    expect(move.error!.message).toBe("This cohort's OPD schedule is made from preferences. Open OPD schedule to change it.");
    const rename = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "rename", teamId: team.id, name: "Night Owls" }, "PATCH");
    expect(rename.status).toBe(200);
    const old = await get(myTeam, "/clinic/opd/team", T.student);
    expect(old.data).toMatchObject({ ready: true, batch: null, canRequest: false });
    expect(old.data.team).not.toBeNull();
    const knows = await get(myTeam, "/clinic/opd/team?mode=round", T.student);
    expect(knows.data).toMatchObject({ batch: "morning", mode: "round" });
    // Days with their team, from the old OPD answer.
    const opd = await get(myOpd, "/clinic/opd", T.student);
    expect(opd.data.round).toMatchObject({ status: "published" });
    expect(opd.data.visits.every((v: { teamName: string | null }) => typeof v.teamName === "string")).toBe(true);
  });
});

describe("OPD rounds: after publish", () => {
  it("resend schedule email sends again to every assigned student without changing the schedule", async () => {
    await published();
    const before = notices();
    const r = await send(resend, `/clinic/admin/opd/round/${roundId()}/resend`, T.admin, {}, "POST", { id: roundId() });
    expect(r.status).toBe(200);
    expect(r.data.notified).toBeGreaterThan(0);
    expect(notices() - before).toBeGreaterThan(0);
    // The schedule is unchanged and still published.
    expect(tables().clinic_opd_rounds![0]!.status).toBe("published");
    expect(tables().clinic_opd_assignments!.filter((a) => a.state === "published").length).toBeGreaterThan(0);
  });

  it("the team chat link: lead only, https only", async () => {
    await published();
    expect((await send(chatLink, "/clinic/opd/team/chat-link", T.other, { link: "https://chat.example.com/x" }, "PUT")).status).toBe(403);
    expect((await send(chatLink, "/clinic/opd/team/chat-link", T.student, { link: "http://chat.example.com/x" }, "PUT")).error!.message).toBe("Paste a link that starts with https://");
    expect((await send(chatLink, "/clinic/opd/team/chat-link", T.student, { link: "javascript:alert(1)" }, "PUT")).status).toBe(400);
    const ok = await send(chatLink, "/clinic/opd/team/chat-link", T.student, { link: "https://chat.example.com/x" }, "PUT");
    expect(ok.status).toBe(200);
    expect(ok.data.schedule.team.chatLink).toBe("https://chat.example.com/x");
    const member = await get(myRound, "/clinic/opd/round", T.other);
    expect(member.data.schedule.team.chatLink).toBe("https://chat.example.com/x");
  });

  it("change request: ask, approve with a replacement date, ask again, not approve, withdraw", async () => {
    await published();
    const mineDays = days(STUDENT_ID);
    const from = mineDays[0]!;
    const asked = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "date", fromDate: from, reason: "Family function" });
    expect(asked.status).toBe(200);
    expect(asked.data.change).toMatchObject({ kind: "date", fromDate: from, status: "pending" });
    expect(asked.data.canAskChange).toBe(false);
    expect((await send(askChange, "/clinic/opd/change-request", T.student, { kind: "other", reason: "Again" })).status).toBe(409);
    // Older admin apps do not see change requests.
    expect((await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}`, T.admin)).data.requests).toHaveLength(0);
    const q = await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}&kinds=all`, T.admin);
    const row = q.data.requests[0];
    expect(row).toMatchObject({ kind: "date", fromDate: from });
    expect(row.replacements.length).toBeGreaterThan(0);
    const to = row.replacements[0].date as string;
    vi.setSystemTime(NOW + 60_000);
    const ok = await send(decide, `/clinic/admin/opd/day-requests/${row.id}`, T.admin, { decision: "approve", apply: { toDate: to } }, "POST", { id: row.id });
    expect(ok.status).toBe(200);
    expect(days(STUDENT_ID)).toContain(to);
    expect(days(STUDENT_ID)).not.toContain(from);
    expect(String(tables().notifications!.at(-1)!.title)).toBe("OPD change approved");
    // Approved is finished: the student may ask again.
    vi.setSystemTime(NOW + 120_000);
    const again = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "batch", toBatch: "evening", reason: "College timing changed" });
    expect(again.status).toBe(200);
    const id2 = again.data.change.id as string;
    const no = await send(decide, `/clinic/admin/opd/day-requests/${id2}`, T.admin, { decision: "reject", note: "Evening is full" }, "POST", { id: id2 });
    expect(no.status).toBe(200);
    expect(String(tables().notifications!.at(-1)!.body)).toContain("not approved. Evening is full.");
    vi.setSystemTime(NOW + 180_000);
    const third = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "other", reason: "Something else" });
    const gone = await send(withdrawChange, `/clinic/opd/change-request/${third.data.change.id}`, T.student, undefined, "DELETE", { id: third.data.change.id });
    expect(gone.data.change.status).toBe("withdrawn");
  });

  it("move a student to the evening by approving a time of day change", async () => {
    await published();
    const asked = await send(askChange, "/clinic/opd/change-request", T.other, { kind: "batch", reason: "Job in the mornings" });
    expect(asked.data.change).toMatchObject({ kind: "batch", toBatch: "evening" });
    const id = asked.data.change.id as string;
    const ok = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id });
    expect(ok.status).toBe(200);
    const eve = tables().clinic_teams!.find((t) => t.batch === "evening")!;
    expect(tables().clinic_team_members!.find((m) => m.user_id === sid(1))!.team_id).toBe(eve.id);
    expect(tables().clinic_opd_assignments!.filter((a) => a.user_id === sid(1) && String(a.date) >= "2026-12-15").every((a) => a.batch === "evening")).toBe(true);
  });

  it("live changes: take a student out, add them back to the smallest team", async () => {
    await published();
    const id = roundId();
    const out = await send(live, `/clinic/admin/opd/round/${id}/live`, T.admin, { action: "remove", userId: sid(2) }, "PATCH", { id });
    expect(out.status).toBe(200);
    expect(out.data.notInSchedule.map((p: { userId: string }) => p.userId)).toContain(sid(2));
    expect(days(sid(2))).toEqual([]);
    const back = await send(live, `/clinic/admin/opd/round/${id}/live`, T.admin, { action: "add", userId: sid(2) }, "PATCH", { id });
    expect(back.status).toBe(200);
    expect(days(sid(2)).length).toBeGreaterThan(0);
  });
});

describe("OPD rounds: review follow-ups", () => {
  it("the next period's round keeps the old rotation off; the student sees the published schedule and the new form", async () => {
    await published();
    const before = days(STUDENT_ID);
    vi.setSystemTime(NOW + 86_400_000);
    expect((await send(openRound, "/clinic/admin/opd/round", T.admin, { ...OPEN, startDate: "2027-02-01", endDate: "2027-03-31", closesOn: "2026-12-20" })).status).toBe(200);
    const line = "This cohort's OPD schedule is made from preferences. Open OPD schedule to change it.";
    const upd = await send(updateSchedule, "/clinic/admin/opd/schedule", T.admin, { cohortId: COHORT });
    expect(upd.status).toBe(409);
    expect(upd.error!.message).toBe(line);
    expect((await send(adminBatch, "/clinic/admin/opd/batch", T.admin, { cohortId: COHORT, userId: sid(2), batch: "evening" }, "PUT")).status).toBe(409);
    expect((await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 2, reason: "College on other days" })).status).toBe(409);
    expect(days(STUDENT_ID)).toEqual(before);
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.data.round).toMatchObject({ status: "open", startDate: "2027-02-01" });
    expect(mine.data.canEdit).toBe(true);
    expect(mine.data.schedule.team).not.toBeNull();
    expect(mine.data.schedule.days.length).toBeGreaterThan(0);
    expect(mine.data.canAskChange).toBe(true);
    const today = await get(myOpd, "/clinic/opd", T.student);
    expect(today.data.round).toMatchObject({ status: "open", filled: false });
    expect(today.data.visits.some((v: { teamName: string | null }) => v.teamName)).toBe(true);
    // A change request still works against the published schedule.
    const asked = await send(askChange, "/clinic/opd/change-request", T.other, { kind: "batch", reason: "Job in the mornings" });
    expect(asked.status).toBe(200);
    const id = asked.data.change.id as string;
    expect((await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id })).status).toBe(200);
    // Two admins at once: the second is told it is already decided.
    const twice = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id });
    expect(twice.status).toBe(409);
    expect(twice.error!.message).toBe("Already decided. Reload to see it.");
  });

  it("first round on a cohort with old teams: old reads still show teams and days, old writes are refused, cancelling switches back", async () => {
    seed([], {
      clinic_teams: [{ id: OLD_TEAM, cohort_id: COHORT, batch: "morning", name: "Team Old", position: 0, lead_id: STUDENT_ID, created_at: "2026-11-01T00:00:00Z" }],
      clinic_team_members: ALL.slice(0, 7).map((u) => ({ cohort_id: COHORT, user_id: u, team_id: OLD_TEAM })),
      clinic_opd_assignments: [{ id: "a5a5a5a5-0000-4000-8000-000000000009", cohort_id: COHORT, user_id: STUDENT_ID, date: "2026-12-16", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" }],
    });
    await openR();
    const team = await get(myTeam, "/clinic/opd/team", T.student);
    expect(team.data.team).toMatchObject({ id: OLD_TEAM, name: "Team Old" });
    const opd = await get(myOpd, "/clinic/opd", T.student);
    expect(opd.data.visits.map((v: { date: string }) => v.date)).toEqual(["2026-12-16"]);
    expect((await send(updateSchedule, "/clinic/admin/opd/schedule", T.admin, { cohortId: COHORT })).status).toBe(409);
    expect((await send(buildTeams, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, batch: "evening", leadIds: [sid(7)] })).status).toBe(409);
    expect(days(STUDENT_ID)).toEqual(["2026-12-16"]);
    await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "cancel" }, "PATCH", { id: roundId() });
    expect((await send(updateSchedule, "/clinic/admin/opd/schedule", T.admin, { cohortId: COHORT })).status).toBe(200);
  });

  it("publish notices: a press after a failure before the notices sends them once; quiet publish never sends", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    await makeR();
    expect((await publishR()).data.notified).toBe(ALL.length);
    // As if the run stopped after "published" and before the notices.
    const row = tables().clinic_opd_rounds![0]!;
    row.notified_at = null;
    // Nothing went out before the stop (the once-only key would skip anyone already told).
    tables().notifications = [];
    const count = notices();
    const again = await publishR();
    expect(again.data).toMatchObject({ already: true, notified: ALL.length });
    expect(notices()).toBe(count + ALL.length);
    expect((await publishR()).data.notified).toBe(0);
    seed();
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    await makeR();
    const n = notices();
    expect((await publishR({ notify: false })).data.notified).toBe(0);
    expect((await publishR()).data.notified).toBe(0);
    expect(notices()).toBe(n);
  });

  it("a change that cannot be applied leaves the request waiting; no replacement for today is refused", async () => {
    await published();
    const from = days(STUDENT_ID)[0]!;
    const asked = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "date", fromDate: from, reason: "Family function" });
    const id = asked.data.change.id as string;
    const bad = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve", apply: { toDate: "2026-12-26" } }, "POST", { id });
    expect(bad.status).toBe(400);
    expect(tables().clinic_day_requests!.find((r) => r.id === id)!.status).toBe("pending");
    expect(days(STUDENT_ID)).toContain(from);
    // The day comes: "No replacement" for today is refused like a replacement.
    vi.setSystemTime(Date.parse(`${from}T05:00:00Z`));
    const late = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve", apply: { toDate: null } }, "POST", { id });
    expect(late.status).toBe(409);
    expect(late.error!.message).toBe("That date has passed, so it cannot be changed.");
    expect(tables().clinic_day_requests!.find((r) => r.id === id)!.status).toBe("pending");
    expect(days(STUDENT_ID)).toContain(from);
  });

  it("a closing time with no zone is India time", async () => {
    const r = await openR(T.admin, { cohortId: COHORT, startDate: "2026-12-21", endDate: "2027-01-29", closesAt: "2026-12-18T21:00" });
    expect(r.status).toBe(200);
    expect(r.data.round.closesAt).toBe("2026-12-18T15:30:00.000Z");
  });
});

describe("OPD rounds: invite list and save once", () => {
  const patch = (body: Row, t = T.admin) => send(patchRound, `/clinic/admin/opd/round/${roundId()}`, t, body, "PATCH", { id: roundId() });
  const invite = (emails: string[]) => patch({ action: "invite", emails });
  type P = { userId: string; invited?: boolean; locked?: boolean; email?: string | null; answered: boolean };
  const person = (data: { people: P[] }, u: string) => data.people.find((p) => p.userId === u)!;

  it("no list: everyone takes part, as before; the admin answer says the list is off", async () => {
    const r = await openR();
    expect(r.data.invite).toEqual({ on: false, count: 0, mode: "everyone" });
    expect(r.data.inviteCopied).toBeUndefined();
    expect(r.data.answered.total).toBe(ALL.length);
    expect(person(r.data, sid(2))).toMatchObject({ invited: true, email: "s2@example.com" });
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.data).toMatchObject({ invited: true, locked: false, canEdit: true });
  });

  it("email parsing: mixed separators, case, duplicates, not found, other cohort", async () => {
    const OTHER = "c0c0c0c0-0000-4000-8000-000000000002";
    const STRANGER = "6b6b6b6b-0000-4000-8000-000000000001";
    seed([], { cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }, { id: OTHER, name: "Cohort 1", created_at: "2026-09-01T00:00:00Z" }] });
    (G.db.tables.profiles as Row[]).push(profileRow({ id: STRANGER, email: "far@example.com", name: "Far", roll_number: "R99" }));
    (G.db.tables.cohort_members as Row[]).push({ cohort_id: OTHER, user_id: STRANGER, added_at: "2026-09-01T00:00:00Z" });
    await openR();
    const r = await invite([" S2@Example.com,s3@example.com;s4@example.com\ns2@example.com\n\ns5@EXAMPLE.com  nobody@example.com; far@example.com", "<s6@example.com>"]);
    expect(r.status).toBe(200);
    expect(r.data.inviteResult).toEqual({ added: 5, already: 0, notFound: ["nobody@example.com"], notInCohort: ["far@example.com"] });
    expect(r.data.invite).toEqual({ on: true, count: 5, mode: "list" });
    const again = await invite(["s3@example.com, s7@example.com"]);
    expect(again.data.inviteResult).toEqual({ added: 1, already: 1, notFound: [], notInCohort: [] });
    expect(again.data.invite.count).toBe(6);
    // A bad body is refused.
    expect((await patch({ action: "invite", emails: [] })).status).toBe(400);
  });

  it("with a list, only invited students: form, notices, today, counts, people, reminders, Make", async () => {
    const r = await openR(T.admin, { ...OPEN, emails: ["asha@example.com", "s1@example.com", "s2@example.com", "s7@example.com"] });
    expect(r.status).toBe(200);
    expect(r.data.inviteResult.added).toBe(4);
    // Only the four were told.
    expect(new Set(tables().notifications!.map((n) => n.user_id))).toEqual(new Set([STUDENT_ID, sid(1), sid(2), sid(7)]));
    expect(r.data.answered).toEqual({ count: 0, total: 4 });
    expect(r.data.counts.none).toBe(4);
    expect(person(r.data, sid(3)).invited).toBe(false);
    expect(person(r.data, sid(1)).invited).toBe(true);
    // Student 1 is invited; student 3 is not.
    G.users[tok("three")] = { id: sid(3), email: "s3@example.com" };
    (G.db.tables.app_devices as Row[]).push({ id: "d3", user_id: sid(3), device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null });
    const out = await get(myRound, "/clinic/opd/round", tok("three"));
    expect(out.data).toMatchObject({ invited: false, round: null, pref: null, canEdit: false });
    const refused = await pref(tok("three"), { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    expect(refused.status).toBe(403);
    expect(refused.error!.message).toBe("This OPD round is not open for you.");
    const opd = await get(myOpd, "/clinic/opd", tok("three"));
    expect(opd.data.round).toBeNull();
    // A lead must be on the list.
    expect((await leads([sid(3)])).status).toBe(400);
    // Remind: only invited students with no answer.
    await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    const before = notices();
    const rem = await send(remind, `/clinic/admin/opd/round/${roundId()}/remind`, T.admin, {}, "POST", { id: roundId() });
    expect(rem.data.notified).toBe(3);
    expect(new Set(tables().notifications!.slice(before).map((n) => n.user_id))).toEqual(new Set([sid(1), sid(2), sid(7)]));
    // Make places only the four (once they answered: only students who filled the form are in OPD).
    answered([sid(1), sid(2), sid(7)]);
    await closeR();
    await leads([STUDENT_ID]);
    const m = await makeR();
    expect(m.status).toBe(200);
    const placed = (m.data.teams as { members: { userId: string }[] }[]).flatMap((t) => t.members.map((x) => x.userId)).sort();
    // sid(7) answered "evening" but there is no evening lead, so they stay unplaced (still on the list, reported as not placed).
    expect(placed).toEqual([STUDENT_ID, sid(1), sid(2)].sort());
  });

  it("uninvite keeps the answer; the student drops out; an emptied list means nobody; inviteAll opens it to everyone", async () => {
    await openR(T.admin, { ...OPEN, emails: ["asha@example.com", "s1@example.com", "s2@example.com"] });
    await pref(T.other, { timePref: "evening", weekdays: [2, 4], unavailable: [] });
    await leads([sid(1)]);
    const u = await patch({ action: "uninvite", userIds: [sid(1)] });
    expect(u.status).toBe(200);
    expect(u.data.invite).toEqual({ on: true, count: 2, mode: "list" });
    expect(u.data.answered).toEqual({ count: 0, total: 2 });
    expect(u.data.round.leadIds).toEqual([]);
    expect(tables().clinic_opd_round_prefs!.some((p) => p.user_id === sid(1))).toBe(true);
    expect(person(u.data, sid(1))).toMatchObject({ invited: false, answered: true });
    expect((await get(myRound, "/clinic/opd/round", T.other)).data).toMatchObject({ invited: false, round: null });
    // Removing the last ones keeps invite only: nobody sees the form.
    const last = await patch({ action: "uninvite", userIds: [STUDENT_ID, sid(2)] });
    expect(last.data.invite).toEqual({ on: true, count: 0, mode: "list" });
    expect(last.data.answered).toEqual({ count: 0, total: 0 });
    expect((await get(myRound, "/clinic/opd/round", T.student)).data).toMatchObject({ invited: false, round: null, canEdit: false });
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] })).status).toBe(403);
    const before = notices();
    expect((await send(remind, `/clinic/admin/opd/round/${roundId()}/remind`, T.admin, {}, "POST", { id: roundId() })).data.notified).toBe(0);
    expect(notices()).toBe(before);
    // Clear the list: still nobody.
    await invite(["s4@example.com"]);
    const c = await patch({ action: "clearInvites" });
    expect(c.data.invite).toEqual({ on: true, count: 0, mode: "list" });
    expect((await get(myRound, "/clinic/opd/round", T.student)).data).toMatchObject({ invited: false, round: null });
    // Let every student answer: everyone, and those not on the list are told.
    const beforeAll = notices();
    const all = await patch({ action: "inviteAll" });
    expect(all.status).toBe(200);
    expect(all.data.invite).toEqual({ on: false, count: 0, mode: "everyone" });
    expect(all.data.answered).toEqual({ count: 1, total: ALL.length });
    expect(notices() - beforeAll).toBe(ALL.length);
    // The rows stay; only the mode changed.
    await invite(["s5@example.com"]);
    await patch({ action: "inviteAll" });
    expect(tables().clinic_opd_round_invites!.filter((x) => x.round_id === roundId()).map((x) => x.user_id)).toEqual([sid(5)]);
    expect(tables().clinic_opd_rounds![0]!.invite_mode).toBe("everyone");
    expect((await get(myRound, "/clinic/opd/round", T.other)).data).toMatchObject({ invited: true, locked: true, canEdit: false });
  });

  it("an invite only round with an empty list carries to the next round as invite only", async () => {
    const a = await openR(T.admin, { ...OPEN, emails: ["s3@example.com"] });
    await patch({ action: "clearInvites" });
    tables().clinic_opd_rounds!.find((x) => x.id === a.data.round.id)!.status = "published";
    vi.setSystemTime(NOW + 60_000);
    const pre = await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.admin);
    expect(pre.data.invite).toEqual({ on: true, count: 0, mode: "list" });
    const before = notices();
    const next = await openR();
    expect(next.data.invite).toEqual({ on: true, count: 0, mode: "list" });
    expect(notices()).toBe(before);
    expect((await get(myRound, "/clinic/opd/round", T.student)).data).toMatchObject({ invited: false, round: null });
  });

  it("save once: a second save is 409; the admin can still change it; unlock allows exactly one more save", async () => {
    await openR();
    const ok = await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    expect(ok.data).toMatchObject({ locked: true, canEdit: false });
    const again = await pref(T.student, { timePref: "evening", weekdays: [1, 2], unavailable: [] });
    expect(again.status).toBe(409);
    expect(again.error!.message).toBe("Your preference is saved. Only the admin can change it now.");
    // The admin fills for a locked student.
    const a = await patch({ action: "pref", userId: STUDENT_ID, pref: { timePref: "evening", weekdays: [3, 4], unavailable: [] } });
    expect(a.status).toBe(200);
    expect(person(a.data, STUDENT_ID)).toMatchObject({ locked: true, answered: true });
    expect(tables().clinic_opd_round_prefs!.find((p) => p.user_id === STUDENT_ID)).toMatchObject({ time_pref: "evening" });
    // Unlock: one more save, then locked again.
    expect((await patch({ action: "unlock", userId: sid(5) })).status).toBe(409);
    const un = await patch({ action: "unlock", userId: STUDENT_ID });
    expect(person(un.data, STUDENT_ID).locked).toBe(false);
    expect((await get(myRound, "/clinic/opd/round", T.student)).data).toMatchObject({ locked: false, canEdit: true });
    expect((await pref(T.student, { timePref: "either", weekdays: [1, 5], unavailable: [] })).status).toBe(200);
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 5], unavailable: [] })).status).toBe(409);
    expect(tables().clinic_opd_round_prefs!.find((p) => p.user_id === STUDENT_ID)).toMatchObject({ time_pref: "either", locked: true });
  });

  it("an answer saved before this change counts as saved and locked", async () => {
    await openR();
    tables().clinic_opd_round_prefs!.push({ round_id: roundId(), user_id: STUDENT_ID, cohort_id: COHORT, time_pref: "morning", weekdays: [1, 2], unavailable: [], submitted_at: "2026-12-14T03:00:00Z", updated_at: "2026-12-14T03:00:00Z", set_by: null });
    expect((await get(myRound, "/clinic/opd/round", T.student)).data).toMatchObject({ locked: true, canEdit: false });
    expect((await pref(T.student, { timePref: "evening", weekdays: [1, 2], unavailable: [] })).status).toBe(409);
  });

  it("today: the answer due only for invited students", async () => {
    const { GET: today } = await import("./today/route");
    await openR(T.admin, { ...OPEN, emails: ["s1@example.com"] });
    const out = await get(today as Fn, "/clinic/today", T.student);
    expect(out.status).toBe(200);
    expect(out.data.prefDue ?? null).toBeNull();
    const inn = await get(today as Fn, "/clinic/today", T.other);
    expect(inn.data.prefDue).toMatchObject({ filled: false });
  });

  it("a new round carries the previous round's list forward (not a cancelled round's)", async () => {
    // Round A with a list of three, then marked published (its schedule is history).
    const a = await openR(T.admin, { ...OPEN, emails: ["s3@example.com", "s4@example.com", "s5@example.com"] });
    tables().clinic_opd_rounds!.find((x) => x.id === a.data.round.id)!.status = "published";
    // Round B with a list of one, cancelled: skipped.
    vi.setSystemTime(NOW + 60_000);
    const b = await openR(T.admin, { ...OPEN, emails: ["s6@example.com"] });
    const bid = b.data.round.id as string;
    await send(patchRound, `/clinic/admin/opd/round/${bid}`, T.admin, { action: "cancel" }, "PATCH", { id: bid });
    vi.setSystemTime(NOW + 120_000);
    // Before opening, the admin answer describes the list the next open would copy.
    const pre = await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.admin);
    expect(pre.data.invite).toEqual({ on: true, count: 3, mode: "list" });
    const before = notices();
    const next = await openR();
    expect(next.status).toBe(200);
    expect(next.data.inviteCopied).toBe(3);
    expect(next.data.invite).toEqual({ on: true, count: 3, mode: "list" });
    expect(new Set(tables().notifications!.slice(before).map((n) => n.user_id))).toEqual(new Set([sid(3), sid(4), sid(5)]));
    // Emails given win over the copy.
    const nid = next.data.round.id as string;
    await send(patchRound, `/clinic/admin/opd/round/${nid}`, T.admin, { action: "cancel" }, "PATCH", { id: nid });
    const given = await openR(T.admin, { ...OPEN, emails: ["s6@example.com"] });
    expect(given.data.invite).toEqual({ on: true, count: 1, mode: "list" });
    expect(given.data.inviteCopied).toBeUndefined();
  });

  it("no earlier list: the admin answer says off before opening", async () => {
    const pre = await get(admin, `/clinic/admin/opd/round?cohort=${COHORT}`, T.admin);
    expect(pre.data.invite).toEqual({ on: false, count: 0, mode: "everyone" });
  });

  it("removed while a draft exists: the draft stays as it is; the next Make leaves them out", async () => {
    await openR(T.admin, { ...OPEN, emails: ALL.map((_, i) => (i === 0 ? "asha@example.com" : `s${i}@example.com`)) });
    answered(ALL);
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    const first = await makeR();
    const placed = (d: { teams: { members: { userId: string }[] }[] }) => d.teams.flatMap((t) => t.members.map((m) => m.userId));
    expect(placed(first.data)).toContain(sid(3));
    const planBefore = JSON.stringify(tables().clinic_opd_rounds![0]!.plan);
    expect((await patch({ action: "uninvite", userIds: [sid(3)] })).status).toBe(200);
    expect(JSON.stringify(tables().clinic_opd_rounds![0]!.plan)).toBe(planBefore);
    const again = await makeR();
    expect(again.status).toBe(200);
    expect(placed(again.data)).not.toContain(sid(3));
  });

  it("opening with emails is invite only from the start: if adding the list fails, nobody else sees the form or is told", async () => {
    const orig = G.db.from.bind(G.db);
    G.db.from = ((t: string) => {
      const q = orig(t) as unknown as Record<string, unknown>;
      if (t === "clinic_opd_round_invites") q.upsert = () => ({ then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "XX000", message: "boom" } }).then(ok) });
      return q;
    }) as unknown as typeof G.db.from;
    const before = notices();
    const r = await openR(T.admin, { ...OPEN, emails: ["s1@example.com"] });
    expect(r.status).toBe(500);
    G.db.from = orig;
    expect(tables().clinic_opd_rounds).toHaveLength(1);
    expect(tables().clinic_opd_rounds![0]!.invite_mode).toBe("list");
    expect(notices()).toBe(before);
    const mine = await get(myRound, "/clinic/opd/round", T.student);
    expect(mine.data).toMatchObject({ invited: false, round: null, canEdit: false });
    const { GET: today } = await import("./today/route");
    expect((await get(today as Fn, "/clinic/today", T.student)).data.prefDue ?? null).toBeNull();
    expect((await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] })).status).toBe(403);
  });

  it("500 pasted emails fit, on open and on invite", async () => {
    const many = Array.from({ length: 500 }, (_, i) => `someone.with.a.long.name.${i}@example-college.edu.in`).join("\n");
    const o = await openR(T.admin, { ...OPEN, emails: [`asha@example.com\n${many}`] });
    expect(o.status).toBe(200);
    expect(o.data.inviteResult).toMatchObject({ added: 1 });
    expect(o.data.inviteResult.notFound).toHaveLength(500);
    const i = await invite([`s1@example.com\n${many}`]);
    expect(i.status).toBe(200);
    expect(i.data.inviteResult).toMatchObject({ added: 1 });
  });

  it("not in cohort is found whatever the case of the stored email", async () => {
    const STRANGER = "6b6b6b6b-0000-4000-8000-000000000002";
    (G.db.tables.profiles as Row[]).push(profileRow({ id: STRANGER, email: "Mixed.Case@Example.com", name: "Mixed", roll_number: "R98" }));
    await openR();
    const r = await invite(["mixed.case@example.com"]);
    expect(r.data.inviteResult).toEqual({ added: 0, already: 0, notFound: [], notInCohort: ["mixed.case@example.com"] });
  });

  it("leads must be on the list: invite only drops the others; Make names a lead who is not", async () => {
    await openR();
    await leads([sid(1), sid(7)]);
    const r = await invite(["s7@example.com", "asha@example.com", "s2@example.com"]);
    expect(r.data.round.leadIds).toEqual([sid(7)]);
    await closeR();
    // A lead not on the list (set behind the screen's back) is named at Make.
    tables().clinic_opd_rounds![0]!.lead_ids = [sid(7), sid(3)];
    const m = await makeR();
    expect(m.status).toBe(409);
    expect(m.error!.message).toBe("Student 03 is a lead but not on the invite list. Pick another lead.");
  });

  it("everyone mode keeps the rows and says how many", async () => {
    await openR(T.admin, { ...OPEN, emails: ["s1@example.com", "s2@example.com"] });
    const all = await patch({ action: "inviteAll" });
    expect(all.data.invite).toEqual({ on: false, count: 0, mode: "everyone", kept: 2 });
  });

  it("a view-only admin gets 403 on every new write", async () => {
    await openR();
    const id = roundId();
    const bodies = [{ action: "invite", emails: ["s1@example.com"] }, { action: "uninvite", userIds: [sid(1)] }, { action: "clearInvites" }, { action: "inviteAll" }, { action: "unlock", userId: sid(1) }];
    for (const b of bodies) expect((await send(patchRound, `/clinic/admin/opd/round/${id}`, T.view, b, "PATCH", { id })).status).toBe(403);
    expect((await openR(T.view, { ...OPEN, emails: ["s1@example.com"] })).status).toBe(403);
  });

  it("before the invite database step: list actions answer 503, everything else as today", async () => {
    seed(["clinic_opd_round_invites"]);
    const o = await openR();
    expect(o.status).toBe(200);
    expect(o.data.invite).toBeUndefined();
    expect(o.data.answered.total).toBe(ALL.length);
    expect(person(o.data, sid(1)).invited).toBeUndefined();
    for (const b of [{ action: "invite", emails: ["s1@example.com"] }, { action: "uninvite", userIds: [sid(1)] }, { action: "clearInvites" }, { action: "inviteAll" }, { action: "unlock", userId: sid(1) }]) {
      const r = await patch(b);
      expect(r.status).toBe(503);
    }
    const mine = await pref(T.student, { timePref: "morning", weekdays: [1, 2], unavailable: [] });
    expect(mine.status).toBe(200);
    expect(mine.data).toMatchObject({ invited: true, locked: true });
    expect((await pref(T.student, { timePref: "evening", weekdays: [1, 2], unavailable: [] })).status).toBe(409);
    // Opening with emails is refused before anything is made.
    seed(["clinic_opd_round_invites"]);
    const withEmails = await openR(T.admin, { ...OPEN, emails: ["s1@example.com"] });
    expect(withEmails.status).toBe(503);
    expect(tables().clinic_opd_rounds).toHaveLength(0);
  });
});

describe("OPD change requests: changing a decision (round 15)", () => {
  const dec = (id: string, body: Row, t = T.admin) => send(decide, `/clinic/admin/opd/day-requests/${id}`, t, body, "POST", { id });
  const reqRow = (id: string) => tables().clinic_day_requests!.find((r) => r.id === id)!;
  async function askDate(t = T.student, user = STUDENT_ID) {
    const from = days(user)[0]!;
    const asked = await send(askChange, "/clinic/opd/change-request", t, { kind: "date", fromDate: from, reason: "Family function" });
    return { from, id: asked.data.change.id as string };
  }

  it("approved with a replacement date, then not approved: the old date comes back and the new one goes; older apps, view admins and no note are refused", async () => {
    await published();
    const { from, id } = await askDate();
    const q = await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}&kinds=all`, T.admin);
    const to = q.data.requests[0].replacements[0].date as string;
    expect((await dec(id, { decision: "approve", apply: { toDate: to } })).status).toBe(200);
    expect(days(STUDENT_ID)).toContain(to);
    // An older app (no `change`) is told it is already decided; a view-only admin gets 403; a note is needed.
    expect((await dec(id, { decision: "reject" })).status).toBe(409);
    expect((await dec(id, { decision: "reject", note: "Sorry", change: true }, T.view)).status).toBe(403);
    expect((await dec(id, { decision: "reject", change: true })).status).toBe(400);
    expect((await dec(id, { decision: "approve", note: "x", change: true })).status).toBe(409);
    const before = notices();
    const back = await dec(id, { decision: "reject", note: "Seat freed on the first date", change: true });
    expect(back.status).toBe(200);
    expect(back.data.status).toBe("rejected");
    expect(days(STUDENT_ID)).toContain(from);
    expect(days(STUDENT_ID)).not.toContain(to);
    expect(reqRow(id).applied).toBeNull();
    expect(notices()).toBe(before + 1);
    const last = tables().notifications!.at(-1)!;
    expect(last.title).toBe("OPD change request changed");
    expect(String(last.body)).toContain("changed to not approved. Seat freed on the first date.");
  });

  it("no replacement: not approved puts the date back; approved again takes it off again", async () => {
    await published();
    const { from, id } = await askDate();
    expect((await dec(id, { decision: "approve", apply: { toDate: null } })).status).toBe(200);
    expect(days(STUDENT_ID)).not.toContain(from);
    const n = days(STUDENT_ID).length;
    expect((await dec(id, { decision: "reject", note: "We need you that day", change: true })).status).toBe(200);
    expect(days(STUDENT_ID)).toContain(from);
    expect(days(STUDENT_ID)).toHaveLength(n + 1);
    const again = await dec(id, { decision: "approve", note: "Fine after all", change: true, apply: { toDate: null } });
    expect(again.status).toBe(200);
    expect(days(STUDENT_ID)).not.toContain(from);
    expect(reqRow(id).status).toBe("approved");
    // Seats are checked again: with no free seat on the date, the change is refused and the decision stays.
    const r = tables().clinic_opd_rounds![0]!;
    r.params = { ...(r.params as Row), seats: { morning: 0, evening: 0 } };
    const full = await dec(id, { decision: "reject", note: "Undo", change: true });
    expect(full.status).toBe(409);
    expect(full.error!.message).toContain("has no free seat now");
    expect(reqRow(id).status).toBe("approved");
    expect(days(STUDENT_ID)).not.toContain(from);
  });

  it("logged, past and away days are never touched: the change is refused and the decision stays", async () => {
    await published();
    const { from, id } = await askDate();
    const q = await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}&kinds=all`, T.admin);
    const to = q.data.requests[0].replacements[0].date as string;
    expect((await dec(id, { decision: "approve", apply: { toDate: to } })).status).toBe(200);
    const snapshot = days(STUDENT_ID);
    // Cases logged on the new date: it stays.
    const a = tables().clinic_opd_assignments!.find((x) => x.user_id === STUDENT_ID && x.date === to)!;
    tables().clinic_case_logs!.push({ id: "log1", assignment_id: a.id, user_id: STUDENT_ID, cohort_id: COHORT, created_at: "2026-12-15T00:00:00Z" });
    const logged = await dec(id, { decision: "reject", note: "Undo", change: true });
    expect(logged.status).toBe(409);
    expect(logged.error!.message).toContain("Cases are already logged");
    expect(reqRow(id).status).toBe("approved");
    expect(days(STUDENT_ID)).toEqual(snapshot);
    tables().clinic_case_logs!.length = 0;
    // Away on the old date now (their saved answer lists it): it stays.
    const mine = tables().clinic_opd_round_prefs!.find((x) => x.user_id === STUDENT_ID)!;
    mine.unavailable = [...(mine.unavailable as string[]), from];
    const away = await dec(id, { decision: "reject", note: "Undo", change: true });
    expect(away.status).toBe(409);
    expect(away.error!.message).toContain("is away on");
    expect(reqRow(id).status).toBe("approved");
    expect(days(STUDENT_ID)).toEqual(snapshot);
    // The old date has passed: it stays.
    vi.setSystemTime(Date.parse(`${from}T05:00:00Z`));
    const past = await dec(id, { decision: "reject", note: "Undo", change: true });
    expect(past.status).toBe(409);
    expect(past.error!.message).toContain("has passed");
    expect(reqRow(id).status).toBe("approved");
  });

  it("not approved to approved is refused while another request is waiting or approved (no double move)", async () => {
    await published();
    const { id } = await askDate();
    expect((await dec(id, { decision: "reject" })).status).toBe(200);
    // A newer request, approved: the old one cannot be turned to approved now.
    const later = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "batch", reason: "Job in the mornings" });
    expect(later.status).toBe(200);
    const n = days(STUDENT_ID);
    const res = await dec(id, { decision: "approve", note: "After all", change: true, apply: { toDate: null } });
    expect(res.status).toBe(409);
    expect(res.error!.message).toBe("This student has a newer request. Decide that one instead.");
    expect(reqRow(id).status).toBe("rejected");
    expect(days(STUDENT_ID)).toEqual(n);
  });

  it("a date with no visit now, or a time of day they are already in: refused, nothing stored as applied", async () => {
    await published();
    const { from, id } = await askDate();
    expect((await dec(id, { decision: "reject" })).status).toBe(200);
    // The admin took that day off by hand since.
    const plan = tables().clinic_opd_rounds![0]!.plan as { visits: { userId: string; date: string }[] };
    plan.visits = plan.visits.filter((v) => !(v.userId === STUDENT_ID && v.date === from));
    tables().clinic_opd_assignments = tables().clinic_opd_assignments!.filter((a) => !(a.user_id === STUDENT_ID && a.date === from));
    const gone = await dec(id, { decision: "approve", note: "Fine", change: true, apply: { toDate: null } });
    expect(gone.status).toBe(409);
    expect(gone.error!.message).toContain("nothing to change");
    expect(reqRow(id).status).toBe("rejected");
    expect(reqRow(id).applied ?? null).toBeNull();
    // Time of day: moved by hand into the evening already, then the old request is turned to approved.
    const asked = await send(askChange, "/clinic/opd/change-request", T.other, { kind: "batch", reason: "Job in the mornings" });
    const bid = asked.data.change.id as string;
    expect((await dec(bid, { decision: "reject" })).status).toBe(200);
    const evening = tables().clinic_teams!.find((t) => t.batch === "evening")!.id as string;
    const r2 = roundId();
    expect((await send(live, `/clinic/admin/opd/round/${r2}/live`, T.admin, { action: "move", userId: sid(1), toTeamId: evening }, "PATCH", { id: r2 })).status).toBe(200);
    const twice = await dec(bid, { decision: "approve", note: "Fine", change: true });
    expect(twice.status).toBe(409);
    expect(twice.error!.message).toBe("The student is already in the evening, so there is nothing to change.");
    expect(reqRow(bid).status).toBe("rejected");
  });

  it("a time of day move, then not approved: back to the team they came from, from tomorrow on", async () => {
    await published();
    const was = tables().clinic_team_members!.find((m) => m.user_id === sid(1))!.team_id;
    const asked = await send(askChange, "/clinic/opd/change-request", T.other, { kind: "batch", reason: "Job in the mornings" });
    const id = asked.data.change.id as string;
    expect((await dec(id, { decision: "approve" })).status).toBe(200);
    expect(reqRow(id).applied).toMatchObject({ toBatch: "evening", fromTeamId: was });
    const back = await dec(id, { decision: "reject", note: "Morning team needs you", change: true });
    expect(back.status).toBe(200);
    expect(tables().clinic_team_members!.find((m) => m.user_id === sid(1))!.team_id).toBe(was);
    expect(tables().clinic_opd_assignments!.filter((a) => a.user_id === sid(1) && String(a.date) > "2026-12-15").every((a) => a.batch === "morning")).toBe(true);
    // Moved by hand since: the change refuses instead of guessing.
    expect((await dec(id, { decision: "approve", note: "Again", change: true })).status).toBe(200);
    const rid = roundId();
    expect((await send(live, `/clinic/admin/opd/round/${rid}/live`, T.admin, { action: "move", userId: sid(1), toTeamId: was }, "PATCH", { id: rid })).status).toBe(200);
    const hand = await dec(id, { decision: "reject", note: "Undo", change: true });
    expect(hand.status).toBe(409);
    expect(hand.error!.message).toContain("team changed since");
    expect(reqRow(id).status).toBe("approved");
  });
});

describe("OPD published schedule: swap lead (round 15)", () => {
  const swap = (body: Row, t = T.admin) => send(live, `/clinic/admin/opd/round/${roundId()}/live`, t, body, "PATCH", { id: roundId() });
  const teamOf = (u: string) => tables().clinic_team_members!.find((m) => m.user_id === u)!.team_id;
  const team = (id: unknown) => tables().clinic_teams!.find((t) => t.id === id)!;

  it("the two leads trade teams and lead them; days from tomorrow follow, logged days stay; both teams are told", async () => {
    await published();
    const ta = teamOf(STUDENT_ID);
    const tb = teamOf(sid(7));
    expect(ta).not.toBe(tb);
    // A logged day of the first lead, from tomorrow on: it stays where it is.
    const kept = tables().clinic_opd_assignments!.find((a) => a.user_id === STUDENT_ID && a.state === "published" && String(a.date) > "2026-12-14")!;
    tables().clinic_case_logs!.push({ id: "lg1", assignment_id: kept.id, user_id: STUDENT_ID, cohort_id: COHORT, created_at: "2026-12-14T00:00:00Z" });
    expect((await swap({ action: "swapLead", a: ta, b: tb }, T.view)).status).toBe(403);
    expect((await swap({ action: "swapLead", a: ta, b: ta })).status).toBe(400);
    const before = notices();
    const out = await swap({ action: "swapLead", a: ta, b: tb });
    expect(out.status).toBe(200);
    expect(teamOf(STUDENT_ID)).toBe(tb);
    expect(teamOf(sid(7))).toBe(ta);
    expect(team(ta).lead_id).toBe(sid(7));
    expect(team(tb).lead_id).toBe(STUDENT_ID);
    expect(tables().clinic_opd_assignments!.some((a) => a.id === kept.id && a.state === "published" && a.date === kept.date)).toBe(true);
    const plan = tables().clinic_opd_rounds![0]!.plan as { teams: { teamId: string; leadId: string; members: string[] }[] };
    expect(plan.teams.find((t) => t.teamId === tb)!.leadId).toBe(STUDENT_ID);
    expect(plan.teams.find((t) => t.teamId === ta)!.members).toContain(sid(7));
    const sent = tables().notifications!.slice(before);
    expect(sent.some((n) => n.title === "Your team has a new lead")).toBe(true);
    expect(sent.some((n) => n.user_id === STUDENT_ID && n.title === "You lead a new team")).toBe(true);
    for (const n of sent) expect(`${n.title} ${n.body}`).not.toMatch(/[–—]/);
  });

  it("a team with no lead: refused, nothing changes; notify false tells nobody", async () => {
    await published();
    const ta = teamOf(STUDENT_ID);
    const tb = teamOf(sid(7));
    team(tb).lead_id = null;
    const no = await swap({ action: "swapLead", a: ta, b: tb });
    expect(no.status).toBe(409);
    expect(teamOf(STUDENT_ID)).toBe(ta);
    team(tb).lead_id = sid(7);
    const before = notices();
    expect((await swap({ action: "swapLead", a: ta, b: tb, notify: false })).status).toBe(200);
    expect(notices()).toBe(before);
    expect(teamOf(sid(7))).toBe(ta);
  });
});

describe("OPD published schedule: give days again, and the schedule repairs itself (21 Dec 2026)", () => {
  const liveR = (body: Row, t = T.admin) => send(live, `/clinic/admin/opd/round/${roundId()}/live`, t, body, "PATCH", { id: roundId() });
  const round = () => tables().clinic_opd_rounds![0]! as Row & { plan: { teams: { key: string; leadId: string | null; members: string[] }[]; visits: { userId: string; date: string }[] }; undo: Row | null; notified_at: string | null };
  const titles = (u: string) => (tables().notifications ?? []).filter((n) => n.user_id === u).map((n) => String(n.title));
  /** One later day is gone from the live schedule, so giving the days again changes something. */
  const loseADay = () => {
    const last = round().plan.visits.at(-1)! as { userId: string; date: string };
    tables().clinic_opd_assignments = tables().clinic_opd_assignments!.filter((a) => !(a.user_id === last.userId && a.date === last.date));
  };

  it("Make with fewer seats than a team works: students attend individually", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(7)]);
    const r = await makeR({ seats: { morning: 2, evening: 2 } });
    expect(r.status).toBe(200);
    expect(r.data.teams).toHaveLength(2);
    // A session holds at most its 2 seats, even though the teams are bigger.
    for (const d of r.data.days as { seats: number; used: number }[]) expect(d.used).toBeLessThanOrEqual(d.seats);
  });

  it("Give days again keeps every team, lead and member, writes the days and tells every student at once", async () => {
    await published();
    const teams = round().plan.teams.map((t) => [t.key, t.leadId, [...t.members].sort()]);
    const memberRows = JSON.stringify(tables().clinic_team_members);
    expect((await liveR({ action: "regive", seats: 8 }, T.view)).status).toBe(403);
    const before = notices();
    loseADay();
    const out = await liveR({ action: "regive", seats: 8 });
    expect(out.status).toBe(200);
    expect(round().plan.teams.map((t) => [t.key, t.leadId, [...t.members].sort()])).toEqual(teams);
    expect(JSON.stringify(tables().clinic_team_members)).toBe(memberRows);
    expect(round().notified_at).toBeTruthy();
    expect(round().undo).toBeNull();
    // Every planned day is live.
    const live = new Set(tables().clinic_opd_assignments!.filter((a) => a.state === "published").map((a) => `${a.user_id}|${a.date}`));
    expect(round().plan.visits.every((v) => v.date <= "2026-12-14" || live.has(`${v.userId}|${v.date}`))).toBe(true);
    expect(notices()).toBe(before + ALL.length);
    const mine = (tables().notifications ?? []).filter((n) => n.user_id === STUDENT_ID && /^Your OPD days( changed)?$/.test(String(n.title)));
    expect(String(mine.at(-1)!.body)).toContain("You lead this team.");
    // Nothing is held for the cron; quiet tells nobody.
    expect(await sendHeldNotices(G.db as never, Date.now() + UNDO_MS + 1000)).toBe(0);
    expect((await liveR({ action: "regive", seats: 8, notify: false })).status).toBe(200);
    expect(notices()).toBe(before + ALL.length);
  });

  it("Give days again with a date to keep up to: earlier days and extra days stay, later days follow one team per session, one notice each", async () => {
    await published();
    const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
    const all = () => tables().clinic_opd_assignments!.filter((a) => a.state === "published" && ALL.includes(String(a.user_id)));
    const dates = [...new Set(all().map((a) => String(a.date)).filter((d) => d > today))].sort();
    const keepUntil = dates[Math.floor(dates.length / 3)]!;
    // A day an admin gave as an extra, after the kept part, on a date with no visit of theirs.
    const free = dates.filter((d) => d > keepUntil).find((d) => !days(sid(5)).includes(d))!;
    tables().clinic_opd_assignments!.push({ id: "e0e0e0e0-0000-4000-8000-000000000001", cohort_id: COHORT, user_id: sid(5), date: free, batch: "morning", state: "published", source: "new", kind: "extra" });
    const kept = () => all().filter((a) => String(a.date) <= keepUntil).map((a) => `${a.id}|${a.user_id}|${a.date}|${a.batch}`).sort();
    const was = kept();
    expect(was.length).toBeGreaterThan(0);
    const before = notices();
    const out = await liveR({ action: "regive", keepUntil });
    expect(out.status).toBe(200);
    expect(kept()).toEqual(was);
    expect(all().some((a) => a.kind === "extra" && a.date === free)).toBe(true);
    // Later sessions: one team each, at most 4 students.
    const teamOf = new Map(round().plan.teams.flatMap((t) => t.members.map((m) => [m, t.key] as const)));
    const later = new Map<string, string[]>();
    for (const v of round().plan.visits as { userId: string; date: string; batch?: string }[]) if (v.date > keepUntil) later.set(`${v.date}|${v.batch}`, [...(later.get(`${v.date}|${v.batch}`) ?? []), v.userId]);
    expect(later.size).toBeGreaterThan(0);
    for (const who of later.values()) {
      expect(who.length).toBeLessThanOrEqual(4);
      expect(new Set(who.map((u) => teamOf.get(u))).size).toBe(1);
    }
    expect((out.data.rule as { oneTeam: boolean }).oneTeam).toBe(true);
    // One notice for each student, no more.
    expect(notices()).toBe(before + ALL.length);
    // A day session exists for every later planned day.
    const sessions = new Set(tables().clinic_sessions!.map((s) => `${s.date}|${s.kind === "opd_evening" ? "evening" : "morning"}`));
    for (const k of later.keys()) expect(sessions.has(k)).toBe(true);
    // Nothing left to give after the last day: refused in plain words, nothing changes.
    expect((await liveR({ action: "regive", keepUntil: "2027-12-31" })).status).toBe(409);
  });

  it("Give days again: a kept session with 5 students is fine, and the same press again tells nobody twice", async () => {
    await published();
    const day = "2026-12-16";
    const five = ALL.slice(0, 5);
    for (const u of five) {
      tables().clinic_opd_assignments = tables().clinic_opd_assignments!.filter((a) => !(a.user_id === u && a.date === day));
      tables().clinic_opd_assignments!.push({ id: crypto.randomUUID(), cohort_id: COHORT, user_id: u, date: day, batch: "morning", state: "published", source: "moved" });
    }
    loseADay();
    const before = notices();
    const first = await liveR({ action: "regive", keepUntil: day });
    expect(first.status).toBe(200);
    expect(first.data.regive).toEqual({ changed: true, notified: ALL.length });
    expect(tables().clinic_opd_assignments!.filter((a) => a.date === day && five.includes(String(a.user_id)))).toHaveLength(5);
    expect(notices()).toBe(before + ALL.length);
    const again = await liveR({ action: "regive", keepUntil: day });
    expect(again.data.regive).toEqual({ changed: false, notified: 0 });
    expect(notices()).toBe(before + ALL.length);
    // The clinic cron right after it changes nothing and tells nobody.
    const { repairPublished } = await import("@/lib/clinic/rounds");
    expect(await repairPublished(G.db as never, COHORT, null, Date.now())).toMatchObject({ moved: 0, trimmed: 0 });
    expect(notices()).toBe(before + ALL.length);
  });

  it("check first: lists who comes and who does not on the first days, saves nothing, tells nobody; the notice then names the first day and the days that are off", async () => {
    await published();
    tables().profiles!.find((x) => x.id === STUDENT_ID)!.mobile_number = "9825012345";
    // The next OPD day gets a student the plan does not have there.
    const plan = round().plan.visits as { userId: string; date: string; batch?: string }[];
    const tomorrow = plan.map((v) => v.date).sort()[0]!; // the first OPD day of the period
    const u = ALL.find((x) => !plan.some((v) => v.userId === x && v.date === tomorrow))!;
    tables().clinic_opd_assignments!.push({ id: crypto.randomUUID(), cohort_id: COHORT, user_id: u, date: tomorrow, batch: "morning", state: "published", source: "moved" });
    const before = notices();
    const rows = JSON.stringify(tables().clinic_opd_assignments);
    const edits = (round() as Row).edits;
    const c = await liveR({ action: "regive", check: true });
    const soon = c.data.regive.soon as { date: string; people: { userId: string; state: string; phone: string | null }[] }[];
    expect(soon[0]!.date).toBe(tomorrow);
    expect(soon.flatMap((d) => (d.date === tomorrow ? d.people : [])).find((x) => x.userId === u)!.state).toBe("off");
    expect(new Set(soon.map((d) => d.date)).size).toBeLessThanOrEqual(3);
    for (const x of soon.flatMap((d) => d.people)) if (x.userId === STUDENT_ID) expect(x.phone).toBe("9825012345");
    expect(JSON.stringify(tables().clinic_opd_assignments)).toBe(rows);
    expect((round() as Row).edits).toBe(edits);
    expect(notices()).toBe(before);
    expect((await liveR({ action: "regive" })).status).toBe(200);
    const body = String((tables().notifications ?? []).filter((n) => n.user_id === u).at(-1)!.body);
    expect(body).toMatch(/You do not come on \w+, 21 Dec any more\./);
    expect(body).toMatch(/Your first new OPD day is \w+, \d+ \w+, /);
    expect(body).not.toMatch(/[\u2013\u2014]/);
  });

  it("the notice: a kept day stays, the first new day is named, the days that are off are said, same days say so", async () => {
    const { regiveText } = await import("@/lib/clinic/rounds");
    const x = { keepUntil: "2026-12-23", team: "Team Cortex", batch: "morning" as const, lead: "Asha", isLead: false, times: { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } } };
    const t = regiveText({ ...x, was: ["2026-12-23", "2026-12-24"], days: ["2026-12-30", "2026-12-23"] });
    expect(t.title).toBe("Your OPD days changed");
    expect(t.text).toContain("Wed, 23 Dec stays as before. Your first new OPD day is Wed, 30 Dec, ");
    expect(t.text).toContain("You do not come on Thu, 24 Dec any more.");
    expect(regiveText({ ...x, was: ["2026-12-30"], days: ["2026-12-30"] }).text).toMatch(/^Your OPD days stay the same\. Your first OPD day is Wed, 30 Dec, /);
    expect(regiveText({ ...x, was: ["2026-12-24"], days: [] }).text).toMatch(/^You have no OPD days planned now\. You do not come on Thu, 24 Dec any more\./);
  });

  it("given again quietly, then again with Tell students: they are told once, even when no day changes", async () => {
    await published();
    const before = notices();
    loseADay();
    expect((await liveR({ action: "regive", notify: false })).data.regive).toMatchObject({ notified: 0 });
    expect(notices()).toBe(before);
    expect((await liveR({ action: "regive" })).data.regive).toEqual({ changed: false, notified: ALL.length });
    expect((await liveR({ action: "regive" })).data.regive).toEqual({ changed: false, notified: 0 });
  });

  it("the notice compares with the days students were last told, also when the change was saved earlier without telling", async () => {
    await published();
    const plan = round().plan.visits as { userId: string; date: string; batch?: string }[];
    const first = plan.map((v) => v.date).sort()[0]!;
    const u = ALL.find((x) => !plan.some((v) => v.userId === x && v.date === first))!;
    tables().clinic_opd_assignments!.push({ id: crypto.randomUUID(), cohort_id: COHORT, user_id: u, date: first, batch: "morning", state: "published", source: "moved" });
    expect((await liveR({ action: "regive", notify: false })).status).toBe(200);
    // The check still says who is off, and that there is something to tell.
    const c = await liveR({ action: "regive", check: true });
    expect(c.data.regive.changed).toBe(true);
    const soon = c.data.regive.soon as { date: string; people: { userId: string; state: string }[] }[];
    expect(soon.flatMap((d) => (d.date === first ? d.people : [])).find((x) => x.userId === u)!.state).toBe("off");
    expect((await liveR({ action: "regive" })).data.regive.notified).toBe(ALL.length);
    const body = () => String((tables().notifications ?? []).filter((n) => n.user_id === u).at(-1)!.body);
    expect(body()).toMatch(/You do not come on \w+, 21 Dec any more\./);
    expect(body()).not.toMatch(/stay the same/);
    // Told: nothing is kept waiting, and the next press has nothing to tell.
    expect(round().params).not.toHaveProperty("told");
    expect((await liveR({ action: "regive", check: true })).data.regive.changed).toBe(false);
  });

  it("the run stops after the days were written: the next press still says which days are off", async () => {
    await published();
    const plan = round().plan.visits as { userId: string; date: string; batch?: string }[];
    const first = plan.map((v) => v.date).sort()[0]!;
    const u = ALL.find((x) => !plan.some((v) => v.userId === x && v.date === first))!;
    tables().clinic_opd_assignments!.push({ id: crypto.randomUUID(), cohort_id: COHORT, user_id: u, date: first, batch: "morning", state: "published", source: "moved" });
    const before = notices();
    const db = G.db as unknown as { from: (t: string) => unknown };
    const real = db.from.bind(db);
    const spy = vi.spyOn(db, "from").mockImplementation((t: string) => {
      const q = real(t) as Record<string, unknown>;
      if (t !== "clinic_opd_settings") return q;
      return new Proxy(q, { get: (o, k) => (k === "upsert" ? async () => ({ data: null, error: { code: "XX000", message: "stopped" } }) : Reflect.get(o, k)) });
    });
    expect((await liveR({ action: "regive" })).status).toBeGreaterThanOrEqual(400);
    spy.mockRestore();
    expect(notices()).toBe(before);
    expect((await liveR({ action: "regive" })).data.regive.notified).toBe(ALL.length);
    expect(String((tables().notifications ?? []).filter((n) => n.user_id === u).at(-1)!.body)).toMatch(/You do not come on \w+, 21 Dec any more\./);
  });

  it("a day moved by the repair has a session, so the admin can mark it", async () => {
    await published();
    const { repairPublished } = await import("@/lib/clinic/rounds");
    const day = round().plan.visits.find((v) => v.userId === sid(3) && v.date > "2026-12-15")!;
    tables().clinic_opd_round_prefs!.push({ round_id: roundId(), user_id: sid(3), time_pref: "morning", weekdays: [], unavailable: [day.date], submitted_at: "2026-12-14T00:00:00Z", locked: true });
    // No later session exists yet.
    tables().clinic_sessions = tables().clinic_sessions!.filter((x) => String(x.date) <= day.date);
    const had = new Set(days(sid(3)));
    expect((await repairPublished(G.db as never, COHORT, null, Date.now())).moved).toBe(1);
    const to = days(sid(3)).find((d) => !had.has(d))!;
    expect(tables().clinic_sessions!.filter((x) => x.date === to && String(x.kind).startsWith("opd"))).toHaveLength(1);
  });

  it("a schedule where nobody has a day is never announced", async () => {
    await published();
    const r = round();
    r.notified_at = null;
    r.undo = { held: true, at: new Date(Date.now() - UNDO_MS - 1000).toISOString() };
    r.plan = { ...r.plan, visits: [] };
    expect(await sendHeldNotices(G.db as never, Date.now())).toBe(0);
    expect(round().notified_at).toBeNull();
  });

  it("a new day away after publish moves that day to a later free day, logs it, and tells the student by notice", async () => {
    await published();
    const { repairPublished } = await import("@/lib/clinic/rounds");
    const day = round().plan.visits.find((v) => v.userId === sid(3) && v.date > "2026-12-15")!;
    const count = round().plan.visits.filter((v) => v.userId === sid(3)).length;
    tables().clinic_opd_round_prefs!.push({ round_id: roundId(), user_id: sid(3), time_pref: "morning", weekdays: [], unavailable: [day.date], submitted_at: "2026-12-14T00:00:00Z", locked: true });
    const res = await repairPublished(G.db as never, COHORT, ADMIN_ID, Date.now());
    expect(res.moved).toBe(1);
    expect(days(sid(3))).not.toContain(day.date);
    expect(round().plan.visits.filter((v) => v.userId === sid(3))).toHaveLength(count);
    expect(titles(sid(3))).toContain("Your OPD day moved");
    expect((tables().clinic_opd_events ?? []).some((e) => e.user_id === sid(3) && e.action === "moved" && e.from_date === day.date && e.auto === true)).toBe(true);
    // Run again: nothing more moves, nobody is told twice.
    const n = notices();
    expect((await repairPublished(G.db as never, COHORT, ADMIN_ID, Date.now())).moved).toBe(0);
    expect(notices()).toBe(n);
  });

  it("taken off the OPD list after publish: out of the team and the days, and told once", async () => {
    await published();
    const { repairPublished } = await import("@/lib/clinic/rounds");
    tables().clinic_opd_students = ALL.map((u) => ({ cohort_id: COHORT, user_id: u, on_list: u !== sid(4), status: "active", shift: "morning" }));
    const res = await repairPublished(G.db as never, COHORT, ADMIN_ID, Date.now());
    expect(res.dropped).toBe(1);
    expect(days(sid(4)).filter((d) => d > "2026-12-14")).toEqual([]);
    expect(tables().clinic_team_members!.some((m) => m.user_id === sid(4))).toBe(false);
    expect(titles(sid(4))).toContain("Your OPD days changed");
  });
});
