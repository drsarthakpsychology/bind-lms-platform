import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
// The service-role client, with the in-memory stand-in for clinic_opd_apply.
vi.mock("@/lib/supabase/server", async () => {
  const { G: g } = await import("@/lib/app-api/test-guard");
  const client = () => ({ from: (t: string) => g.db.from(t), rpc: (fn: string, a?: Record<string, unknown>) => (g.db as unknown as { rpc: (f: string, x?: Record<string, unknown>) => unknown }).rpc(fn, a), storage: { from: () => ({}) }, auth: { admin: { signOut: async () => ({ error: null }) } } });
  return { createAdminClient: client, createClient: async () => client() };
});
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { seedOpd, withApply, COHORT, sid } from "@/lib/clinic/engine/server-testkit";
import { instant } from "@/lib/clinic/time";
import { GET as boardGet } from "./admin/opd/board/route";
import { GET as rulesGet, PATCH as rulesPatch } from "./admin/opd/engine/route";
import { POST as planNow } from "./admin/opd/engine/run/route";
import { POST as applyRun } from "./admin/opd/engine/runs/[id]/apply/route";
import { PUT as startRules } from "./admin/opd/start-rules/route";
import { PATCH as studentPatch } from "./admin/opd/students/[userId]/route";
import { POST as days } from "./admin/opd/days/route";
import { GET as whyGet } from "./admin/opd/why/route";
import { GET as historyGet } from "./admin/opd/history/route";
import { PUT as availability } from "./opd/availability/route";
import { GET as myOpdGet } from "./opd/route";
import { POST as rangeAdd } from "./opd/away-ranges/route";
import { DELETE as rangeTakeBack } from "./opd/away-ranges/[id]/route";
import { POST as adminRangeAdd } from "./admin/opd/away-ranges/route";
import { DELETE as adminRangeRemove, PATCH as adminRangePatch } from "./admin/opd/away-ranges/[id]/route";
import { GET as todayGet } from "./today/route";
import { GET as myLeaveGet } from "./leave/route";
import { GET as leaveQueueGet } from "./admin/leave/route";
import { PATCH as cohortPatch } from "../admin/cohorts/[id]/route";
import { dayAction, setRules } from "@/lib/clinic/engine/ops";
import { clinicDb } from "@/lib/clinic/db";
import { ApiFail } from "@/lib/app-api/respond";

/** Monday 14 Dec 2026, 09:00 India time. */
const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
type Row = Record<string, unknown>;
let T: { student: string; admin: string; view: string };
const tables = () => G.db.tables as Record<string, Row[]>;

/** Student 0 is the signed-in student (STUDENT_ID); the others are sid(1), sid(2). */
function seed(o: { settings?: Row; missing?: string[]; extra?: Record<string, Row[]> } = {}) {
  const base = seedOpd({ settings: o.settings, extra: o.extra }).tables as Record<string, Row[]>;
  const swap = (v: unknown) => (v === sid(0) ? STUDENT_ID : v);
  for (const rows of Object.values(base)) for (const r of rows) for (const k of ["user_id", "id"]) if (k in r) r[k] = swap(r[k]);
  resetGuard(
    {
      ...base,
      profiles: [
        profileRow(),
        ...[1, 2].map((i) => profileRow({ id: sid(i), email: `s${i}@example.com`, name: `Student ${i}`, roll_number: `R${i}` })),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      staff_permissions: [],
    },
    o.missing ?? [],
  );
  withApply(G.db, TODAY);
  T = { student: tok("s"), admin: tok("a"), view: tok("v") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const get = (fn: Fn, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const dayRow = (over: Row) => ({ id: `a-${Math.random().toString(16).slice(2, 8)}`, cohort_id: COHORT, state: "published", origin: "legacy", pinned: false, source: "new", ...over });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("OPD planner routes: who may do what", () => {
  it("any admin reads the board; a student may not", async () => {
    const r = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.view);
    expect(r.status).toBe(200);
    expect(r.data.rows).toHaveLength(3);
    expect(r.data.canWrite).toBe(false);
    expect(Object.keys(r.data.counts)).toHaveLength(8);
    expect((await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.student)).status).toBe(403);
  });

  it("board rows carry the staff-only note for admins; the student's own plan never does", async () => {
    tables().clinic_opd_student_staff!.push({ cohort_id: COHORT, user_id: sid(1), priority: "normal", cases_per_visit_override: null, note: "Exams in Jan" });
    const r = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.view);
    expect(r.data.rows.find((x: { userId: string }) => x.userId === sid(1)).staffNote).toBe("Exams in Jan");
    expect(r.data.rows.find((x: { userId: string }) => x.userId === STUDENT_ID).staffNote).toBeNull();
    tables().clinic_opd_student_staff!.push({ cohort_id: COHORT, user_id: STUDENT_ID, priority: "normal", cases_per_visit_override: null, note: "Private" });
    const mine = await send(availability as Fn, "/clinic/opd/availability", T.student, { away: [] }, "PUT");
    expect(JSON.stringify(mine.data ?? mine)).not.toContain("Private");
  });

  it("a View Admin reads but changes nothing, even with a granted permission (Super Admin writes)", async () => {
    const body = { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 };
    tables().staff_permissions!.push({ id: "g1", user_id: VIEW_ID, permission: "opd.schedule", cohort_id: null });
    expect((await send(days as Fn, "/clinic/admin/opd/days", T.view, body)).status).toBe(403);
    expect((await send(rulesPatch as Fn, "/clinic/admin/opd/engine", T.view, { cohortId: COHORT, holdDays: 3 }, "PATCH")).status).toBe(403);
    expect((await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.view, { cohortId: COHORT })).status).toBe(403);
    expect((await send(studentPatch as Fn, `/clinic/admin/opd/students/${sid(1)}`, T.view, { cohortId: COHORT, priority: "high" }, "PATCH", { userId: sid(1) })).status).toBe(403);
    expect(tables().clinic_opd_assignments!).toHaveLength(0);
  });

  it("a student cannot complete a cohort", async () => {
    expect((await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.student, { complete: true }, "PATCH", { id: COHORT })).status).toBe(403);
  });
});

describe("OPD planner routes: rules and Plan now", () => {
  it("saves the mode and rules, keeps history, and Plan now answers the run", async () => {
    const r = await send(rulesPatch as Fn, "/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, mode: "review", holdDays: 3, weeklyRunTime: "19:30" }, "PATCH");
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ mode: "review", holdDays: 3, weeklyRunTime: "19:30" });
    expect(tables().clinic_opd_events!.some((e) => e.entity === "rule" && e.action === "mode")).toBe(true);
    const run = await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT, version: 0 });
    expect(run.status).toBe(200);
    expect(run.data).toMatchObject({ trigger: "manual", status: "proposed" });
    expect(tables().clinic_opd_assignments!.filter((a) => a.state === "published")).toHaveLength(0);
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(board.data.proposal.changes.length).toBeGreaterThan(0);
    const applied = await send(applyRun as Fn, `/clinic/admin/opd/engine/runs/${run.data.id}/apply`, T.admin, {}, "POST", { id: run.data.id });
    expect(applied.status).toBe(200);
    expect(applied.data.status).toBe("applied");
    expect(tables().clinic_opd_assignments!.filter((a) => a.state === "published").length).toBeGreaterThan(0);
  });

  it("Plan now while the planner is off says how to switch it on; a stale version is refused", async () => {
    tables().clinic_opd_settings![0]!.engine_mode = "off";
    const off = await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT });
    expect(off.status).toBe(409);
    expect(off.error?.message).toMatch(/Show me first or On/);
    tables().clinic_opd_settings![0]!.engine_mode = "auto";
    expect((await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT, version: 9 })).status).toBe(409);
  });

  it("start dates per internship length are saved and returned", async () => {
    const r = await send(startRules as Fn, "/clinic/admin/opd/start-rules", T.admin, { cohortId: COHORT, rules: [{ durationKey: "1m", startDate: "2027-01-04" }] }, "PUT");
    expect(r.status).toBe(200);
    expect(r.data.startRules).toEqual([{ durationKey: "1m", startDate: "2027-01-04" }]);
    expect((await get(rulesGet as Fn, `/clinic/admin/opd/engine?cohort=${COHORT}`, T.view)).data.startRules).toHaveLength(1);
  });
});

describe("OPD planner routes: admin day edits (never through the planner)", () => {
  it("adds, pins and removes a day with origin admin, history and a notice; the version must be current", async () => {
    const add = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0, reason: "Asked by phone" });
    expect(add.status).toBe(200);
    expect(add.data.version).toBe(1);
    expect(add.data.row.next).toEqual({ date: "2026-12-16", batch: "morning" });
    const row = tables().clinic_opd_assignments!.find((a) => a.user_id === sid(1))!;
    expect(row.origin).toBe("admin");
    expect(tables().clinic_opd_events!.find((e) => e.action === "added")).toMatchObject({ reason: "Asked by phone", auto: false });
    expect(tables().notifications!.filter((n) => n.user_id === sid(1))).toHaveLength(1);
    // An old version: refused, nothing written.
    const stale = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "pin", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 });
    expect(stale.status).toBe(409);
    expect(stale.error?.details).toMatchObject({ status: "stale", version: 1 });
    expect((await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "pin", userId: sid(1), date: "2026-12-16", batch: "morning", version: 1 })).status).toBe(200);
    expect(row.pinned).toBe(true);
    const rm = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: "2026-12-16", batch: "morning", version: 2, blockDate: true });
    expect(rm.status).toBe(200);
    expect(tables().clinic_opd_assignments!.filter((a) => a.user_id === sid(1))).toHaveLength(0);
    expect(tables().clinic_opd_away!.find((a) => a.user_id === sid(1))).toMatchObject({ date: "2026-12-16", kind: "blocked" });
  });

  it("undo of a remove puts the day back exactly: its pin and origin, the block taken away, the student's own away mark back", async () => {
    tables().clinic_opd_assignments!.push(dayRow({ id: "eng-1", user_id: sid(1), date: "2026-12-16", batch: "morning", origin: "engine", pinned: true }));
    tables().clinic_opd_away!.push({ cohort_id: COHORT, user_id: sid(1), date: "2026-12-16", kind: "away", reason: "Exam", created_by: sid(1) });
    const rm = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0, blockDate: true });
    expect(rm.status).toBe(200);
    expect(rm.data.undo).toEqual({ userId: sid(1), date: "2026-12-16", batch: "morning", pinned: true, origin: "engine", unblock: true, awayBefore: { reason: "Exam", createdBy: sid(1) } });
    expect(tables().clinic_opd_away!.find((a) => a.user_id === sid(1))).toMatchObject({ kind: "blocked" });
    expect(tables().clinic_opd_events!.find((e) => e.action === "removed")!.facts).toMatchObject({ blocked: true, replacedAway: { reason: "Exam" } });
    // The browser's copy of who made the away mark is not trusted: the history row decides.
    const forged = { ...rm.data.undo, awayBefore: { reason: "Exam", createdBy: ADMIN_ID } };
    const back = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "restore", userId: sid(1), date: "2026-12-16", batch: "morning", version: rm.data.version, restore: forged });
    expect(back.status).toBe(200);
    expect(back.data.undo ?? null).toBeNull();
    expect(tables().clinic_opd_assignments!.find((a) => a.user_id === sid(1))).toMatchObject({ date: "2026-12-16", batch: "morning", origin: "engine", pinned: true });
    expect(tables().clinic_opd_away!.filter((a) => a.user_id === sid(1))).toEqual([expect.objectContaining({ kind: "away", reason: "Exam", created_by: sid(1) })]);
  });

  it("restore refuses a past day; a follow-up step that fails is said in plain words, the day itself is back", async () => {
    const past = { userId: sid(1), date: "2026-12-12", batch: "morning", pinned: false, origin: "admin", unblock: false, awayBefore: null };
    const r = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "restore", userId: sid(1), date: "2026-12-12", batch: "morning", version: 0, restore: past });
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("This day has passed, so it cannot be put back.");
    tables().clinic_opd_assignments!.push(dayRow({ user_id: sid(1), date: "2026-12-16", batch: "morning" }));
    const rm = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0, blockDate: true });
    (G.db as unknown as { missing: Set<string> }).missing.add("clinic_opd_away");
    const back = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "restore", userId: sid(1), date: "2026-12-16", batch: "morning", version: rm.data.version, restore: rm.data.undo });
    expect(back.status).toBe(200);
    expect(back.data.note).toBe("Day put back; the blocked date could not be cleared. Remove it in Details only staff see.");
    expect(tables().clinic_opd_assignments!.some((a) => a.user_id === sid(1) && a.date === "2026-12-16")).toBe(true);
  });

  it("a plain remove undoes without touching blocks; a block on an already blocked date is not taken away by the undo", async () => {
    tables().clinic_opd_assignments!.push(dayRow({ user_id: sid(1), date: "2026-12-16", batch: "morning" }));
    tables().clinic_opd_away!.push({ cohort_id: COHORT, user_id: sid(1), date: "2026-12-17", kind: "blocked", reason: null, created_by: ADMIN_ID });
    const rm = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 });
    expect(rm.data.undo).toMatchObject({ origin: "legacy", pinned: false, unblock: false, awayBefore: null });
    tables().clinic_opd_assignments!.push(dayRow({ user_id: sid(1), date: "2026-12-17", batch: "evening" }));
    const rm2 = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: "2026-12-17", batch: "evening", version: rm.data.version, blockDate: true });
    expect(rm2.data.undo).toMatchObject({ unblock: false });
    // A restore that does not match the day is refused.
    const bad = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "restore", userId: sid(1), date: "2026-12-18", batch: "morning", version: rm2.data.version, restore: rm.data.undo });
    expect(bad.status).toBe(400);
  });

  it("a full session asks first; allowOver adds anyway", async () => {
    tables().clinic_opd_assignments!.push(dayRow({ user_id: STUDENT_ID, date: "2026-12-16", batch: "morning" }), dayRow({ user_id: sid(2), date: "2026-12-16", batch: "morning" }));
    const full = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 });
    expect(full.status).toBe(409);
    expect(full.error?.details).toMatchObject({ status: "over_seats", sessions: [{ date: "2026-12-16", batch: "morning", used: 3, seats: 2 }] });
    expect((await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0, allowOver: true })).status).toBe(200);
  });

  it("a logged day is never removed", async () => {
    tables().clinic_opd_assignments!.push(dayRow({ id: "logged-1", user_id: sid(1), date: TODAY, batch: "morning" }));
    tables().clinic_case_logs!.push({ id: "l1", assignment_id: "logged-1", user_id: sid(1), cohort_id: COHORT, cases: 2, absent: false });
    const r = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "remove", userId: sid(1), date: TODAY, batch: "morning", version: 0 });
    expect(r.status).toBe(409);
    expect(r.error?.message).toBe("This day has a case log, so it stays.");
  });

  it("a completed cohort is view only", async () => {
    tables().cohorts![0]!.completed_at = "2026-12-10T00:00:00Z";
    const r = await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 });
    expect(r.status).toBe(409);
    expect(r.error?.message).toBe("Cohort 2 has ended. Reopen the batch to make changes.");
    expect((await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin)).data.readOnly).toBe(true);
  });
});

describe("OPD planner routes: student panel, why, history", () => {
  it("patches a student's priority, start date and dates away, keeps history and marks re-planning", async () => {
    const r = await send(studentPatch as Fn, `/clinic/admin/opd/students/${sid(1)}`, T.admin, { cohortId: COHORT, priority: "high", startOverride: "2026-12-21", away: ["2026-12-22", "2026-12-20"], reason: "Exams" }, "PATCH", { userId: sid(1) });
    expect(r.error).toBeUndefined();
    expect(r.data).toMatchObject({ priority: "high", startDate: "2026-12-21" });
    expect(tables().clinic_opd_away!.filter((a) => a.user_id === sid(1)).map((a) => a.date)).toEqual(["2026-12-22"]);
    expect(tables().clinic_opd_events!.filter((e) => e.entity === "student").map((e) => e.action).sort()).toEqual(["availability", "priority", "start_date"]);
    expect(tables().clinic_opd_settings![0]!.dirty_at).toBeTruthy();
    // Someone outside the cohort: not found.
    expect((await send(studentPatch as Fn, `/clinic/admin/opd/students/${VIEW_ID}`, T.admin, { cohortId: COHORT, priority: "high" }, "PATCH", { userId: VIEW_ID })).status).toBe(404);
  });

  it("why this day and the history read back what happened", async () => {
    await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT });
    const day = tables().clinic_opd_assignments!.find((a) => a.user_id === sid(1))!;
    const why = await get(whyGet as Fn, `/clinic/admin/opd/why?cohort=${COHORT}&user=${sid(1)}&date=${day.date}&batch=${day.batch}`, T.view);
    expect(why.status).toBe(200);
    expect(why.data.why.length).toBeGreaterThan(0);
    const h = await get(historyGet as Fn, `/clinic/admin/opd/history?cohort=${COHORT}&user=${sid(1)}`, T.view);
    expect(h.status).toBe(200);
    expect(h.data.items[0]).toMatchObject({ userId: sid(1), action: "added", auto: true, name: "Student 1" });
    expect(h.data.items.every((i: { text: string }) => !/[\u2013\u2014]/.test(i.text))).toBe(true);
  });
});

describe("student availability", () => {
  it("saves the time of day and dates away, and both can be changed again until the last day; answers the plan card", async () => {
    tables().clinic_opd_students = tables().clinic_opd_students!.filter((p) => p.user_id !== STUDENT_ID);
    const first = await send(availability as Fn, "/clinic/opd/availability", T.student, { shift: "morning", durationKey: "1m", away: ["2026-12-15", "2026-12-23"] }, "PUT");
    expect(first.status).toBe(200);
    expect(first.data.plan).toMatchObject({ status: "waiting", shift: "morning", tentative: true, duration: { key: "1m", label: "1 month" } });
    // Inside the notice days (the 15th) is not changed by the student.
    expect(first.data.plan.availability.away).toEqual(["2026-12-23"]);
    // No "pick once" (owner, 21 Dec 2026): still changeable.
    expect(first.data.plan.availability.canEditDetails).toBe(true);
    expect(tables().clinic_opd_prefs!.find((p) => p.user_id === STUDENT_ID)).toMatchObject({ batch: "morning" });
    const again = await send(availability as Fn, "/clinic/opd/availability", T.student, { shift: "evening" }, "PUT");
    expect(again.status).toBe(200);
    expect(again.data.plan.shift).toBe("evening");
    expect(tables().clinic_opd_prefs!.find((p) => p.user_id === STUDENT_ID)).toMatchObject({ batch: "evening" });
    expect((await send(availability as Fn, "/clinic/opd/availability", T.student, { away: [] }, "PUT")).data.plan.availability.away).toEqual([]);
  });
});

describe("days off OPD from the Leave screen (beyond the allowance)", () => {
  it("the Leave screen offers days off; asked with a reason it goes in even when starting soon; the admin sees it in the leave queue", async () => {
    const leave = await get(myLeaveGet as Fn, "/clinic/leave", T.student);
    expect(leave.data.daysOff).toMatchObject({ ranges: [], editableFrom: "2026-12-16", today: TODAY, maxDays: 366, reasonMax: 300 });
    // From the Leave screen a reason is needed, and a past day is refused in plain words.
    const noReason = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-14", to: "2026-12-15", ask: true });
    expect(noReason.status).toBe(400);
    expect(noReason.error?.message).toBe("Write the reason, so the admin can decide.");
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-13", to: "2026-12-15", reason: "Fever", ask: true })).error?.message).toMatch(/Start on today or a later day/);
    // Starting today (inside the notice days): waits for the admin instead of being refused.
    const soon = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-14", to: "2026-12-15", reason: "Fever since last night", ask: true });
    expect(soon.status).toBe(200);
    expect(soon.data.range).toMatchObject({ status: "pending", reason: "Fever since last night", days: 2 });
    // Later and short: counts at once, as on the OPD page.
    const later = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-21", to: "2026-12-23", reason: "Family function", ask: true });
    expect(later.data.range.status).toBe("approved");
    // The OPD page itself is unchanged: starting today is still refused there.
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-14", to: "2026-12-14" })).status).toBe(400);
    expect((await get(myLeaveGet as Fn, "/clinic/leave", T.student)).data.daysOff.ranges).toHaveLength(2);
    // One place for the admin: waiting days off with the full reason and the name.
    const q = await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}`, T.view);
    expect(q.data.daysOff).toEqual([expect.objectContaining({ id: soon.data.range.id, userId: STUDENT_ID, cohortId: COHORT, name: "Asha Rao", status: "pending", reason: "Fever since last night" })]);
    const ok = await send(adminRangePatch as Fn, `/clinic/admin/opd/away-ranges/${soon.data.range.id}`, T.admin, { cohortId: COHORT, status: "approved" }, "PATCH", { id: soon.data.range.id });
    expect(ok.status).toBe(200);
    // The student is told the decision.
    expect((tables().notifications ?? []).filter((n) => n.user_id === STUDENT_ID).at(-1)).toMatchObject({ title: "Days off OPD approved" });
    expect((await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}`, T.view)).data.daysOff).toEqual([]);
    const approved = await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}&status=approved`, T.view);
    expect(approved.data.daysOff.map((r: { id: string }) => r.id).sort()).toEqual([soon.data.range.id, later.data.range.id].sort());
    // Undo of the approval: back to waiting.
    await send(adminRangePatch as Fn, `/clinic/admin/opd/away-ranges/${soon.data.range.id}`, T.admin, { cohortId: COHORT, status: "pending" }, "PATCH", { id: soon.data.range.id });
    expect((await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}`, T.view)).data.daysOff).toHaveLength(1);
  });

  it("an admin's own stretches stay off the leave queue; no days off block before the table exists", async () => {
    await send(adminRangeAdd as Fn, "/clinic/admin/opd/away-ranges", T.admin, { cohortId: COHORT, userId: STUDENT_ID, from: "2026-12-21", to: "2026-12-23", status: "pending" });
    expect((await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}`, T.view)).data.daysOff).toEqual([]);
    (G.db as unknown as { missing: Set<string> }).missing.add("clinic_opd_away_ranges");
    expect((await get(myLeaveGet as Fn, "/clinic/leave", T.student)).data.daysOff).toBeUndefined();
    expect((await get(leaveQueueGet as Fn, `/clinic/admin/leave?cohort=${COHORT}`, T.view)).data.daysOff).toBeUndefined();
  });
});

describe("stretches of OPD days away", () => {
  it("any length is used at once, no admin OK (owner, 20 Dec 2026), and the planner keeps the student off it", async () => {
    const short = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-16", to: "2026-12-31", reason: "Exams" });
    expect(short.status).toBe(200);
    expect(short.data.range).toMatchObject({ from: "2026-12-16", to: "2026-12-31", days: 16, status: "approved", byAdmin: false });
    expect(short.data.plan.availability.ranges).toHaveLength(1);
    expect(short.data.plan.availability.maxRangeDays).toBe(366);
    const long = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2027-01-04", to: "2027-02-10" });
    expect(long.data.range).toMatchObject({ days: 38, status: "approved" });
    // Nothing waits for the admin.
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(board.data.awayRequests).toEqual([]);
    // The planner never gives the student a day inside the stretch.
    tables().clinic_opd_settings![0]!.engine_mode = "auto";
    await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT });
    const mine = tables().clinic_opd_assignments!.filter((a) => a.user_id === STUDENT_ID).map((a) => String(a.date));
    expect(mine.filter((d) => d >= "2026-12-16" && d <= "2026-12-31")).toEqual([]);
  });

  it("if the stretches cannot be read the planner plans nothing and says why; a table not there yet is fine", async () => {
    tables().clinic_opd_settings![0]!.engine_mode = "auto";
    const db = G.db as unknown as { from: (t: string) => unknown };
    const real = db.from.bind(db);
    db.from = (t: string) => {
      if (t !== "clinic_opd_away_ranges") return real(t);
      const q = { select: () => q, eq: () => q, order: () => q, limit: () => Promise.resolve({ data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } }) };
      return q;
    };
    const before = tables().clinic_opd_assignments!.length;
    const r = await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT });
    expect(r.status).toBe(503);
    expect(r.error?.message).toBe("The planner could not read the students' days away, so it planned nothing. Try again in a few minutes.");
    expect(tables().clinic_opd_assignments!).toHaveLength(before);
    db.from = real;
    (G.db as unknown as { missing: Set<string> }).missing.add("clinic_opd_away_ranges");
    expect((await send(planNow as Fn, "/clinic/admin/opd/engine/run", T.admin, { cohortId: COHORT })).status).toBe(200);
  });

  it("chained, overlapping and single dates of any length are all used at once", async () => {
    const add = (from: string, to: string) => send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from, to });
    expect((await add("2026-12-16", "2027-01-15")).data.range.status).toBe("approved");
    expect((await add("2027-01-16", "2027-01-20")).data.range.status).toBe("approved");
    expect((await add("2026-12-25", "2027-02-25")).data.range.status).toBe("approved");
    expect((await send(availability as Fn, "/clinic/opd/availability", T.student, { away: ["2027-02-26", "2027-03-03", "2027-03-17", "2027-03-21"] }, "PUT")).status).toBe(200);
  });

  it("after the admin's change-choices-until date, students' choices are read only and say ask the admin", async () => {
    tables().clinic_opd_settings![0]!.choices_lock_on = "2026-12-13";
    const plan = await send(availability as Fn, "/clinic/opd/availability", T.student, { away: ["2026-12-21"] }, "PUT");
    expect(plan.status).toBe(409);
    expect(plan.error?.message).toBe("Choices are locked. Ask the admin to change.");
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-21", to: "2026-12-23" })).status).toBe(409);
    // The Leave screen's ask still reaches the admin.
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-21", to: "2026-12-23", reason: "Family function", ask: true })).status).toBe(200);
    tables().clinic_opd_settings![0]!.choices_lock_on = "2026-12-14";
    expect((await send(availability as Fn, "/clinic/opd/availability", T.student, { away: ["2026-12-21"] }, "PUT")).status).toBe(200);
  });

  it("a start too soon, a reversed stretch: plain words; a started stretch is changed only by the admin", async () => {
    const soon = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-14", to: "2026-12-20" });
    expect(soon.status).toBe(400);
    expect(soon.error?.message).toMatch(/cannot be changed now/);
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-30", to: "2026-12-20" })).error?.message).toMatch(/Swap them/);
    const r = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-17", to: "2026-12-19" });
    vi.setSystemTime(instant("2026-12-17", "09:00"));
    const back = await send(rangeTakeBack as Fn, `/clinic/opd/away-ranges/${r.data.range.id}`, T.student, undefined, "DELETE", { id: r.data.range.id });
    expect(back.status).toBe(409);
    expect(back.error?.message).toMatch(/Ask the admin/);
  });

  it("board rows carry each student's stretches for admins (counted, waiting, not approved; removed ones left out)", async () => {
    const short = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-16", to: "2026-12-31" });
    const long = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2027-01-04", to: "2027-02-10" });
    const other = await send(adminRangeAdd as Fn, "/clinic/admin/opd/away-ranges", T.admin, { cohortId: COHORT, userId: STUDENT_ID, from: "2027-03-01", to: "2027-03-05" });
    await send(adminRangePatch as Fn, `/clinic/admin/opd/away-ranges/${long.data.range.id}`, T.admin, { cohortId: COHORT, status: "declined" }, "PATCH", { id: long.data.range.id });
    await send(adminRangeRemove as Fn, `/clinic/admin/opd/away-ranges/${other.data.range.id}?cohort=${COHORT}`, T.admin, undefined, "DELETE", { id: other.data.range.id });
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.view);
    const row = board.data.rows.find((x: { userId: string }) => x.userId === STUDENT_ID);
    expect(row.ranges).toEqual([
      expect.objectContaining({ id: long.data.range.id, from: "2027-01-04", to: "2027-02-10", days: 38, status: "declined", byAdmin: false }),
      expect.objectContaining({ id: short.data.range.id, from: "2026-12-16", to: "2026-12-31", status: "approved", byAdmin: false }),
    ]);
    expect(board.data.rows.find((x: { userId: string }) => x.userId === sid(1)).ranges).toEqual([]);
    // A day change answers the same row with them.
    const r = await send(studentPatch as Fn, `/clinic/admin/opd/students/${STUDENT_ID}`, T.admin, { cohortId: COHORT, priority: "high" }, "PATCH", { userId: STUDENT_ID });
    expect(r.data.ranges).toHaveLength(2);
    // Never in a student answer: the plan has only their own stretches, and no board row fields.
    const mine = await get(myOpdGet as Fn, "/clinic/opd", T.student);
    expect(mine.data.rows).toBeUndefined();
    expect(JSON.stringify(mine.data)).not.toContain("staffNote");
  });

  it("before the update the board rows have no stretches at all", async () => {
    (G.db as unknown as { missing: Set<string> }).missing.add("clinic_opd_away_ranges");
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(board.data.rows[0].ranges).toBeUndefined();
  });

  it("the admin approves, changes and removes any stretch; Undo puts back the same stretch, same maker", async () => {
    const long = await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2027-01-04", to: "2027-02-10" });
    const id = long.data.range.id as string;
    const patch = (b: Row, t = T.admin) => send(adminRangePatch as Fn, `/clinic/admin/opd/away-ranges/${id}`, t, { cohortId: COHORT, ...b }, "PATCH", { id });
    // Approve, then Undo (back to waiting): still the student's own, nobody decided it.
    expect((await patch({ status: "approved" })).data.range).toMatchObject({ status: "approved", byAdmin: false });
    const undone = await patch({ status: "pending" });
    expect(undone.data.range).toMatchObject({ status: "pending", byAdmin: false });
    expect(tables().clinic_opd_away_ranges![0]).toMatchObject({ decided_by: null, created_by: STUDENT_ID });
    // Decline, Undo.
    expect((await patch({ status: "declined" })).data.range.status).toBe("declined");
    expect((await patch({ status: "pending" })).data.range).toMatchObject({ status: "pending", byAdmin: false });
    // Change the dates, Undo with the old ones.
    expect((await patch({ status: "approved", to: "2027-01-31" })).data.range).toMatchObject({ to: "2027-01-31", days: 28, byAdmin: false, userId: STUDENT_ID });
    expect((await patch({ to: "2027-02-10", status: "pending" })).data.range).toMatchObject({ to: "2027-02-10", byAdmin: false });
    expect((await patch({ status: "declined" }, T.view)).status).toBe(403);
    // Remove: hidden everywhere; Undo (PATCH the status it had) brings back the same row, same maker.
    const gone = await send(adminRangeRemove as Fn, `/clinic/admin/opd/away-ranges/${id}?cohort=${COHORT}`, T.admin, undefined, "DELETE", { id });
    expect(gone.data.range).toMatchObject({ id, status: "pending", byAdmin: false });
    expect((await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin)).data.awayRequests).toEqual([]);
    expect((await get(myOpdGet as Fn, "/clinic/opd", T.student)).data.plan.availability.ranges).toEqual([]);
    const back = await patch({ status: gone.data.range.status });
    expect(back.data.range).toMatchObject({ id, status: "pending", byAdmin: false, from: "2027-01-04", to: "2027-02-10" });
    expect(tables().clinic_opd_away_ranges).toHaveLength(1);
    // An admin's own stretch says so.
    const mine = await send(adminRangeAdd as Fn, "/clinic/admin/opd/away-ranges", T.admin, { cohortId: COHORT, userId: STUDENT_ID, from: "2027-03-01", to: "2027-03-05" });
    expect(mine.data.range).toMatchObject({ byAdmin: true, status: "approved" });
  });
});

describe("GET /clinic/opd and /clinic/today carry the plan", () => {
  it("adds plan and opdPlan for the student, keeping every older field", async () => {
    tables().clinic_opd_assignments!.push(dayRow({ user_id: STUDENT_ID, date: "2026-12-16", batch: "morning" }));
    const opd = await get(myOpdGet as Fn, "/clinic/opd", T.student);
    expect(opd.status).toBe(200);
    expect(opd.data).toHaveProperty("quota");
    expect(opd.data.plan).toMatchObject({ tentative: true, upcoming: [expect.objectContaining({ date: "2026-12-16", batch: "morning" })] });
    const today = await get(todayGet as Fn, "/clinic/today", T.student);
    expect(today.status).toBe(200);
    expect(today.data.opdPlan).toMatchObject({ next: expect.objectContaining({ date: "2026-12-16", batch: "morning" }) });
  });
});

describe("before the OPD planning database update", () => {
  beforeEach(() => {
    seed({ missing: ["clinic_opd_runs", "clinic_opd_events", "clinic_opd_students", "clinic_opd_student_staff", "clinic_opd_away", "clinic_opd_start_rules", "clinic_case_records", "clinic_case_papers", "staff_permissions"] });
    const s = tables().clinic_opd_settings![0]!;
    for (const k of Object.keys(s)) if (!["cohort_id", "seats", "cases_per_visit", "start_date", "end_date", "late_minutes", "holidays", "freeze_days"].includes(k)) delete s[k];
    delete tables().cohorts![0]!.completed_at;
  });

  it("the new screens and writes answer 503 with plain words", async () => {
    const b = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(b.status).toBe(503);
    expect(b.error?.message).toMatch(/not switched on yet/);
    expect((await send(days as Fn, "/clinic/admin/opd/days", T.admin, { cohortId: COHORT, action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 })).status).toBe(503);
    expect((await send(availability as Fn, "/clinic/opd/availability", T.student, { away: [] }, "PUT")).status).toBe(503);
    expect((await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { complete: true }, "PATCH", { id: COHORT })).status).toBe(503);
  });

  it("GET /clinic/opd and /clinic/today answer as before, with no plan", async () => {
    expect((await send(rangeAdd as Fn, "/clinic/opd/away-ranges", T.student, { from: "2026-12-16", to: "2026-12-20" })).status).toBe(503);
    const opd = await get(myOpdGet as Fn, "/clinic/opd", T.student);
    expect(opd.status).toBe(200);
    expect(opd.data).not.toHaveProperty("plan");
    const today = await get(todayGet as Fn, "/clinic/today", T.student);
    expect(today.status).toBe(200);
    expect(today.data).not.toHaveProperty("opdPlan");
  });
});

describe("writes name their cohort", () => {
  it("a write with no cohort is refused instead of going to the newest cohort", async () => {
    const owner = { id: ADMIN_ID, role: "admin" };
    for (const p of [
      dayAction(clinicDb(), owner, { cohortId: "", action: "add", userId: sid(1), date: "2026-12-16", batch: "morning", version: 0 }, NOW),
      setRules(clinicDb(), owner, { cohortId: null as never, holdDays: 3 }, NOW),
    ]) {
      const e = await p.then(() => null, (x: unknown) => x);
      expect(e).toBeInstanceOf(ApiFail);
      expect((e as ApiFail).message).toBe("Pick a cohort first.");
    }
    expect(tables().clinic_opd_assignments!).toHaveLength(0);
    expect(tables().clinic_opd_settings![0]!.hold_days).toBe(2);
  });
});

describe("completing a cohort", () => {
  it("marks it completed and reopens it, recorded in the history", async () => {
    tables().cohort_members!.push({ cohort_id: COHORT, user_id: ADMIN_ID, added_at: "2026-11-01T00:00:00Z" });
    const r = await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { complete: true, reason: "Batch over" }, "PATCH", { id: COHORT });
    expect(tables().cohorts![0]).toMatchObject({ status: "ended" });
    expect(tables().cohorts![0]!.completed_at).toBeTruthy();
    expect(r.status, JSON.stringify(r.error)).toBe(200);
    await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { reopen: true }, "PATCH", { id: COHORT });
    expect(tables().cohorts![0]).toMatchObject({ status: "active", completed_at: null });
    expect(tables().clinic_opd_events!.filter((e) => e.entity === "cohort").map((e) => e.action)).toEqual(["completed", "reopened"]);
    expect((await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.view, { reopen: true }, "PATCH", { id: COHORT })).status).toBe(403);
  });

  it("an upcoming batch comes back upcoming, also after it was reopened and ended again as active", async () => {
    const send1 = (body: object) => send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, body, "PATCH", { id: COHORT });
    const c = tables().cohorts![0]!;
    c.status = "upcoming";
    await send1({ complete: true });
    expect(c.status).toBe("ended");
    await send1({ reopen: true });
    expect(c).toMatchObject({ status: "upcoming", completed_at: null });
    tables().clinic_opd_events = [];
    c.status = "active";
    await send1({ complete: true });
    await send1({ reopen: true });
    expect(c.status).toBe("active");
  });

  it("reopens only a completed cohort; completes only one that is not", async () => {
    const reopen = await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { reopen: true }, "PATCH", { id: COHORT });
    expect(reopen.status).toBe(409);
    expect(tables().cohorts![0]!.reopened_at).toBeUndefined();
    await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { complete: true }, "PATCH", { id: COHORT });
    expect((await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.admin, { complete: true }, "PATCH", { id: COHORT })).status).toBe(409);
  });

  it("is Super Admin only, even for a View Admin with the cohorts permission", async () => {
    tables().staff_permissions!.push({ id: "g2", user_id: VIEW_ID, permission: "cohorts.manage", cohort_id: null });
    expect((await send(cohortPatch as Fn, `/admin/cohorts/${COHORT}`, T.view, { complete: true }, "PATCH", { id: COHORT })).status).toBe(403);
    expect(tables().cohorts![0]!.completed_at).toBeNull();
  });
});
