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

/**
 * The scheduler (src/lib/clinic/round-plan.ts) is built and tested on its own;
 * here a small, predictable stand-in deals students into one team per lead and
 * gives each team every n-th OPD date of its time of day, so these tests check
 * the server around it: who may do what, what is saved, and what Publish writes.
 */
vi.mock("@/lib/clinic/round-plan", () => {
  type B = "morning" | "evening";
  type Stu = { userId: string; timePref: string | null; unavailable: string[]; weekdays: number[]; joinedOn: string | null };
  type In = { students: Stu[]; leadIds: string[]; days: { date: string; batch: B; seats: number }[]; caseTarget: number; casesPerVisit: number; usedNames: string[]; locks?: Record<string, string>; keepTeams?: { teamId: string; name: string; batch: B; leadId: string | null; members: string[] }[] };
  type Team = { key: string; teamId: string | null; name: string; batch: B; leadId: string | null; members: string[]; days: string[] };
  type Visit = { userId: string; date: string; batch: B; teamKey: string; guest: boolean };
  type Plan = { v: 1; seed: number; visitsEach: number; teams: Team[]; visits: Visit[]; people: { userId: string; batch: B; teamKey: string; gotTime: boolean | null; visits: number; onTickedDay: number; cases: number; reasons: string[] }[]; short: []; stats: unknown };
  const NAMES = ["Team Cortex", "Team Amygdala", "Team Hippocampus", "Team Thalamus", "Team Pons", "Team Insula", "Team Cerebellum", "Team Fornix"];
  const stats = () => ({ time: { asked: 0, got: 0 }, days: { visits: 0, onTicked: 0, all: 0, most: 0, none: 0 }, awayClashes: 0, cases: { visits: 0, min: 0, max: 0, below: [] }, sizes: { morning: { teams: 0, min: 0, max: 0 }, evening: { teams: 0, min: 0, max: 0 } }, noAnswer: 0, guests: 0 });
  const away = (input: In, u: string) => new Set(input.students.find((s) => s.userId === u)?.unavailable ?? []);
  const visitsFor = (input: In, plan: Plan, t: Team, u: string): Visit[] => t.days.filter((d) => !away(input, u).has(d)).map((date) => ({ userId: u, date, batch: t.batch, teamKey: t.key, guest: false }));
  const people = (input: In, plan: Plan) =>
    plan.teams.flatMap((t) =>
      t.members.map((u) => {
        const s = input.students.find((x) => x.userId === u);
        const n = plan.visits.filter((v) => v.userId === u).length;
        return { userId: u, batch: t.batch, teamKey: t.key, gotTime: s?.timePref === "morning" || s?.timePref === "evening" ? s.timePref === t.batch : null, visits: n, onTickedDay: 0, cases: n * input.casesPerVisit, reasons: [] as string[] };
      }),
    );
  return {
    WEIGHTS: { away: 100, day: 10, spread: 3, sameWeek: 15 },
    mulberry32: () => () => 0.5,
    makeSchedule(input: In) {
      if (!input.students.length) return { ok: false, reason: "no_students" };
      if (!input.days.length) return { ok: false, reason: "no_days" };
      const ids = new Set(input.students.map((s) => s.userId));
      if (input.leadIds.some((l) => !ids.has(l))) return { ok: false, reason: "bad_lead" };
      const side = (s: Stu): B => (s.timePref === "evening" ? "evening" : "morning");
      const V = Math.ceil(input.caseTarget / input.casesPerVisit);
      const teams: Team[] = [];
      let n = 0;
      for (const b of ["morning", "evening"] as B[]) {
        const studs = input.students.filter((s) => side(s) === b).map((s) => s.userId).sort();
        if (!studs.length) continue;
        const leads = input.leadIds.filter((l) => studs.includes(l));
        if (!leads.length || studs.length > 7 * leads.length) return { ok: false, reason: "more_leads", batch: b, more: Math.ceil(studs.length / 7) - leads.length };
        const mine = leads.map((l) => {
          const kept = input.keepTeams?.find((k) => k.leadId === l);
          return { key: `${b}-${l.slice(-4)}`, teamId: kept?.teamId ?? null, name: kept?.name ?? NAMES.filter((x) => !input.usedNames.includes(x))[n++] ?? `Team ${n}`, batch: b, leadId: l, members: [l], days: [] as string[] };
        });
        const rest = studs.filter((u) => !leads.includes(u));
        rest.forEach((u, i) => {
          const lock = input.locks?.[u];
          (mine.find((t) => t.key === lock) ?? mine[i % mine.length]!).members.push(u);
        });
        const dates = input.days.filter((d) => d.batch === b).map((d) => d.date);
        mine.forEach((t, i) => (t.days = dates.filter((_, j) => j % mine.length === i).slice(0, V)));
        teams.push(...mine);
      }
      const plan: Plan = { v: 1, seed: 1, visitsEach: V, teams, visits: [], people: [], short: [], stats: stats() };
      plan.visits = teams.flatMap((t) => t.members.flatMap((u) => visitsFor(input, plan, t, u)));
      plan.people = people(input, plan);
      return { ok: true, plan };
    },
    applyEdit(plan: Plan, input: In, edit: { action: string; userId?: string; toTeamKey?: string; teamKey?: string; fromDate?: string; toDate?: string }) {
      const p: Plan = JSON.parse(JSON.stringify(plan));
      if (edit.action === "move") {
        for (const t of p.teams) t.members = t.members.filter((m) => m !== edit.userId);
        const to = p.teams.find((t) => t.key === edit.toTeamKey)!;
        to.members.push(edit.userId!);
        p.visits = [...p.visits.filter((v) => v.userId !== edit.userId), ...visitsFor(input, p, to, edit.userId!)];
      } else if (edit.action === "lead") {
        p.teams.find((t) => t.key === edit.teamKey)!.leadId = edit.userId!;
      } else if (edit.action === "visit") {
        const v = p.visits.find((x) => x.userId === edit.userId && x.date === edit.fromDate)!;
        v.date = edit.toDate!;
        v.guest = true;
      }
      p.people = people(input, p);
      return p;
    },
    checkPlan(plan: Plan, input: In) {
      return plan.visits.filter((v) => away(input, v.userId).has(v.date)).map((v) => ({ code: "away", userId: v.userId, date: v.date }));
    },
    planStats: () => stats(),
    suggestLeads: (c: { morning: number; evening: number; either: number; none: number }) => {
      const m = Math.ceil(c.morning / 6);
      const e = Math.ceil(c.evening / 6);
      return { morning: m, evening: e, total: m + e, needed: Math.ceil(c.morning / 7) + Math.ceil(c.evening / 7) };
    },
    roomCheck: () => ({ morning: { need: 0, have: 0 }, evening: { need: 0, have: 0 } }),
    makeupOptions(plan: Plan, input: In, userId: string, date: string) {
      const me = plan.people.find((x) => x.userId === userId)!;
      const mine = new Set(plan.visits.filter((v) => v.userId === userId).map((v) => v.date));
      return input.days
        .filter((d) => d.batch === me.batch && d.date !== date && !mine.has(d.date) && !away(input, userId).has(d.date))
        .map((d) => ({ date: d.date, batch: d.batch, teamKey: plan.teams.find((t) => t.days.includes(d.date))?.key ?? me.teamKey, freeSeats: d.seats - plan.visits.filter((v) => v.date === d.date && v.batch === d.batch).length, ticked: false }))
        .filter((o) => o.freeSeats > 0);
    },
  };
});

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
import { POST as remind } from "./admin/opd/round/[id]/remind/route";
import { POST as make } from "./admin/opd/round/[id]/make/route";
import { GET as preview, PATCH as editPreview } from "./admin/opd/round/[id]/preview/route";
import { POST as publish } from "./admin/opd/round/[id]/publish/route";
import { PATCH as live } from "./admin/opd/round/[id]/live/route";
import { GET as queue } from "./admin/opd/day-requests/route";
import { POST as decide } from "./admin/opd/day-requests/[id]/route";
import { POST as updateSchedule } from "./admin/opd/schedule/route";
import { PATCH as editTeam, POST as buildTeams } from "./admin/opd/teams/route";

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
    expect(team.data).toMatchObject({ ready: true, batch: "morning", canRequest: true });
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
    expect(JSON.stringify(mine.data)).not.toContain("2026-12-22\",\"");
  });
});

describe("OPD rounds: preferences", () => {
  it("opening tells every student once; a second round is refused while one is going", async () => {
    const r = await openR();
    expect(r.status).toBe(200);
    expect(r.data.round).toMatchObject({ status: "collecting", open: true, startDate: "2026-12-21" });
    expect(notices()).toBe(ALL.length);
    const n = tables().notifications![0]!;
    expect(String(n.body)).toContain("Open until Fri 18 Dec, 9 pm.");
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
    expect(tables().clinic_opd_round_prefs!.find((p) => p.user_id === sid(9))).toMatchObject({ time_pref: "evening", weekdays: [] });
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
  it("make refuses while open, says which time of day needs a lead, then makes a draft with nothing live", async () => {
    await openR();
    expect((await makeR()).status).toBe(409);
    await closeR();
    await leads([STUDENT_ID]);
    const short = await makeR();
    expect(short.status).toBe(409);
    expect(short.error!.message).toBe("Evening needs 1 more lead. Teams would be over 7.");
    await leads([STUDENT_ID, sid(7)]);
    const r = await makeR();
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ made: true, status: "draft", visitsEach: 4 });
    expect(r.data.teams).toHaveLength(2);
    expect(tables().clinic_teams).toHaveLength(0);
    expect(tables().clinic_opd_assignments).toHaveLength(0);
    const p = await get(preview, `/clinic/admin/opd/round/${roundId()}/preview`, T.admin, { id: roundId() });
    expect(p.data.problems).toEqual([]);
    expect(p.data.stale).toEqual([]);
  });

  it("a hand move is kept as a lock; discard goes back to no draft", async () => {
    await openR();
    await closeR();
    await leads([STUDENT_ID, sid(1), sid(7)]);
    const r = await makeR();
    const [a, b] = r.data.teams as { key: string; batch: string; members: { userId: string }[] }[];
    const mover = a!.members.find((m) => m.userId !== STUDENT_ID && m.userId !== sid(1))!.userId;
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
    seed([], {
      clinic_teams: [{ id: OLD_TEAM, cohort_id: COHORT, batch: "morning", name: "Team Old", position: 0, lead_id: sid(5), created_at: "2026-11-01T00:00:00Z" }],
      clinic_team_members: ALL.slice(0, 7).map((u) => ({ cohort_id: COHORT, user_id: u, team_id: OLD_TEAM })),
      clinic_opd_assignments: [
        { id: LOGGED, cohort_id: COHORT, user_id: sid(2), date: "2026-12-22", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" },
        { id: OUTSIDE, cohort_id: COHORT, user_id: sid(2), date: "2026-12-15", batch: "morning", state: "published", source: "new", published_at: "2026-12-01T00:00:00Z" },
      ],
      clinic_case_logs: [{ id: "l1", assignment_id: LOGGED, user_id: sid(2), cohort_id: COHORT, date: "2026-12-22", cases: 2, absent: false, note: null }],
    });
    const r = await published();
    expect(r.data).toMatchObject({ teams: 2, archived: 1, already: false });
    expect(r.data.notified).toBe(ALL.length);
    const teams = tables().clinic_teams!;
    expect(teams).toHaveLength(2 + 1);
    expect(teams.find((t) => t.id === OLD_TEAM)!.archived_at).toBeTruthy();
    expect(tables().clinic_team_members!.every((m) => m.team_id !== OLD_TEAM)).toBe(true);
    // The logged day and the day before the round's dates stay.
    expect(tables().clinic_opd_assignments!.some((a) => a.id === LOGGED)).toBe(true);
    expect(tables().clinic_opd_assignments!.some((a) => a.id === OUTSIDE)).toBe(true);
    // The student's away date is not one of their days; days carry the round and team.
    expect(days(STUDENT_ID)).not.toContain("2026-12-21");
    const mine = tables().clinic_opd_assignments!.filter((a) => a.user_id === STUDENT_ID);
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((a) => a.round_id === roundId() && typeof a.team_id === "string")).toBe(true);
    expect(tables().clinic_case_quotas!.find((q) => q.user_id === STUDENT_ID)!.base).toBe(7);
    const n = notices();
    const again = await publishR();
    expect(again.data).toMatchObject({ already: true, notified: 0 });
    expect(notices()).toBe(n);
    // The student's view.
    const view = await get(myRound, "/clinic/opd/round", T.student);
    expect(view.data.round.status).toBe("published");
    expect(view.data.schedule.team).toMatchObject({ iAmLead: true, chatLink: null });
    expect(view.data.schedule.days.length).toBeGreaterThan(0);
    expect(view.data.canAskChange).toBe(true);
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
      if (t === "clinic_team_members" && fail) {
        fail = false;
        q.upsert = () => ({ then: (ok: (v: unknown) => unknown) => ok({ data: null, error: { code: "XX000", message: "write failed" } }) });
      }
      return q;
    }) as typeof G.db.from;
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
    expect(p.data.problems[0].text).toContain("a date they cannot come");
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
    const ok = await send(decide, `/clinic/admin/opd/day-requests/${row.id}`, T.admin, { decision: "approve", apply: { toDate: to } }, "POST", { id: row.id });
    expect(ok.status).toBe(200);
    expect(days(STUDENT_ID)).toContain(to);
    expect(days(STUDENT_ID)).not.toContain(from);
    expect(String(tables().notifications!.at(-1)!.title)).toBe("OPD change approved");
    // Approved is finished: the student may ask again.
    const again = await send(askChange, "/clinic/opd/change-request", T.student, { kind: "batch", toBatch: "evening", reason: "College timing changed" });
    expect(again.status).toBe(200);
    const id2 = again.data.change.id as string;
    const no = await send(decide, `/clinic/admin/opd/day-requests/${id2}`, T.admin, { decision: "reject", note: "Evening is full" }, "POST", { id: id2 });
    expect(no.status).toBe(200);
    expect(String(tables().notifications!.at(-1)!.body)).toContain("not approved. Evening is full.");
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
    expect(tables().clinic_opd_assignments!.filter((a) => a.user_id === sid(1) && a.date >= "2026-12-15").every((a) => a.batch === "evening")).toBe(true);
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
