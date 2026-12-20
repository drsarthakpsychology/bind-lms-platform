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
const sent: { userIds: string[]; title: string; alsoEmail?: boolean }[] = [];
vi.mock("@/lib/notify/send", async (orig) => ({
  ...(await orig<typeof import("@/lib/notify/send")>()),
  sendNotifications: async (i: { userIds: string[]; title: string; alsoEmail?: boolean }) => {
    sent.push(i);
    return { error: null, created: i.userIds.length, emailed: i.userIds.length, emailFailed: 0, batchId: "b" };
  },
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { seedOpd, withApply, COHORT, sid } from "@/lib/clinic/engine/server-testkit";
import { instant } from "@/lib/clinic/time";
import { GET as checkGet } from "./opd/prefs-check/route";
import { GET as summaryGet, POST as clearPost } from "./admin/opd/prefs-clear/route";
import { POST as listPost } from "./admin/opd/list/route";
import { PATCH as studentPatch } from "./admin/opd/students/[userId]/route";
import { GET as boardGet } from "./admin/opd/board/route";
import { PUT as availability } from "./opd/availability/route";

const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
type Row = Record<string, unknown>;
let T: { student: string; admin: string; view: string };
const tables = () => G.db.tables as Record<string, Row[]>;

function seed(o: { extra?: Record<string, Row[]>; profile?: Row } = {}) {
  const base = seedOpd({ extra: o.extra }).tables as Record<string, Row[]>;
  const swap = (v: unknown) => (v === sid(0) ? STUDENT_ID : v);
  for (const rows of Object.values(base)) for (const r of rows) for (const k of ["user_id", "id"]) if (k in r) r[k] = swap(r[k]);
  // Student 0 (signed in) is on the OPD list with nothing filled; the others filled theirs.
  for (const r of base.clinic_opd_students!) r.on_list = true;
  Object.assign(base.clinic_opd_students!.find((r) => r.user_id === STUDENT_ID)!, { duration_key: null, shift: null, details_locked: false }, o.profile ?? {});
  resetGuard({
    ...base,
    profiles: [
      profileRow(),
      ...[1, 2].map((i) => profileRow({ id: sid(i), email: `s${i}@example.com`, name: `Student ${i}`, roll_number: `R${i}` })),
      profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
      profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      profileRow({ id: "77777777-7777-4777-8777-777777777777", email: "other@example.com", name: "Other", roll_number: "X" }),
    ],
    app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
    staff_permissions: [],
    admin_audit_log: [],
    clinic_opd_prefs: [{ user_id: sid(1), cohort_id: COHORT, batch: "morning" }],
  });
  withApply(G.db, TODAY);
  T = { student: tok("s"), admin: tok("a"), view: tok("v") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const get = (fn: Fn, path: string, t: string) => fn(appReq(path, { token: t }), noParams as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const me = () => tables().clinic_opd_students!.find((r) => r.user_id === STUDENT_ID)!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  sent.length = 0;
  seed();
});
afterEach(() => vi.useRealTimers());

describe("OPD preferences pop-up check", () => {
  it("asks a student on the OPD list with nothing filled, and names what is missing", async () => {
    const r = await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student);
    expect(r.status).toBe(200);
    expect(r.data).toEqual({ mustFill: true, cohortId: COHORT, missing: ["durationKey", "shift"] });
  });
  it("never asks a student who is not on the list, or taken off it", async () => {
    me().on_list = null;
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toMatchObject({ mustFill: false });
    me().on_list = false;
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toMatchObject({ mustFill: false });
  });
  it("never asks an admin, nor in a completed cohort", async () => {
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.admin)).data).toMatchObject({ mustFill: false });
    tables().cohorts![0]!.completed_at = "2026-12-01T00:00:00Z";
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toMatchObject({ mustFill: false });
  });
  it("never asks in a batch marked ended by its status alone", async () => {
    tables().cohorts![0]!.status = "ended";
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toMatchObject({ mustFill: false });
  });
  it("goes away the moment the student saves length and time of day", async () => {
    const s = await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { durationKey: "other", durationWeeks: 6, shift: "morning" }, "PUT");
    expect(s.status).toBe(200);
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toEqual({ mustFill: false, cohortId: COHORT, missing: [] });
  });
  it("a student not on the list may still fill them (never forced)", async () => {
    me().on_list = null;
    const s = await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { durationKey: "1m", shift: "evening" }, "PUT");
    expect(s.status).toBe(200);
    expect(me()).toMatchObject({ duration_key: "1m", shift: "evening" });
  });
});

describe("Clear OPD preferences for the cohort", () => {
  it("only the Super Admin; a View Admin and a student get 403", async () => {
    const body = { cohortId: COHORT, confirmName: "Cohort 2" };
    expect((await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.view, body)).status).toBe(403);
    expect((await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.student, body)).status).toBe(403);
    expect((await get(summaryGet, `/api/app/v1/clinic/admin/opd/prefs-clear?cohort=${COHORT}`, T.view)).status).toBe(403);
  });
  it("refuses a wrong cohort name and changes nothing", async () => {
    const r = await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: "Cohort 1" });
    expect(r.status).toBe(400);
    expect(tables().clinic_opd_students!.find((x) => x.user_id === sid(1))).toMatchObject({ duration_key: "2m", shift: "both" });
  });
  it("tells only students on the OPD list; a student off the list is cleared but not emailed", async () => {
    seed({});
    tables().clinic_opd_students!.find((x) => x.user_id === sid(1))!.on_list = false;
    const r = await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: "Cohort 2" });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ cleared: 3, notified: 2 });
  });
  it("deletes only the preference answers, keeps every other table, tells each student, marks a re-plan and an audit row", async () => {
    const keep = { clinic_opd_assignments: [{ id: "a1", cohort_id: COHORT, user_id: sid(1), date: "2026-12-20", batch: "morning", state: "published" }], clinic_case_logs: [{ assignment_id: "a1", user_id: sid(1), cases: 2, absent: false }], clinic_opd_away: [{ cohort_id: COHORT, user_id: sid(1), date: "2026-12-22", kind: "away" }] };
    seed({ extra: keep });
    const before = JSON.stringify([tables().clinic_opd_assignments, tables().clinic_case_logs, tables().clinic_opd_away, tables().clinic_attendance, tables().clinic_case_records]);
    const r = await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: " cohort  2 " });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ cleared: 3, notified: 3, summary: { onList: 3, filled: 0, waiting: 3 } });
    for (const s of tables().clinic_opd_students!) expect(s).toMatchObject({ duration_key: null, duration_weeks: null, shift: null, details_locked: false, status: "active", on_list: true });
    expect(tables().clinic_opd_prefs).toEqual([]);
    expect(JSON.stringify([tables().clinic_opd_assignments, tables().clinic_case_logs, tables().clinic_opd_away, tables().clinic_attendance, tables().clinic_case_records])).toBe(before);
    expect(sent[0]).toMatchObject({ title: "Fill your OPD preferences again", alsoEmail: true });
    expect(tables().clinic_opd_settings![0]!.dirty_reasons).toContain("availability");
    expect(tables().admin_audit_log!.some((a) => a.action === "clinic.opd.prefs_cleared")).toBe(true);
  });
});

describe("OPD list", () => {
  it("pasted emails: adds students of the cohort, names those with no account or not in the cohort", async () => {
    me().on_list = null;
    const r = await send(listPost, "/api/app/v1/clinic/admin/opd/list", T.admin, { cohortId: COHORT, onList: true, emails: ["ASHA@example.com", "nobody@example.com", "other@example.com"] });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ changed: 1, notFound: ["nobody@example.com"], notInCohort: ["other@example.com"] });
    expect(me().on_list).toBe(true);
  });
  it("only the Super Admin changes the list", async () => {
    expect((await send(listPost, "/api/app/v1/clinic/admin/opd/list", T.view, { cohortId: COHORT, onList: true, userIds: [sid(1)] })).status).toBe(403);
    expect((await send(listPost, "/api/app/v1/clinic/admin/opd/list", T.student, { cohortId: COHORT, onList: true, userIds: [sid(1)] })).status).toBe(403);
  });
  it("unticking one student stops the pop-up and takes them out of planning; ticking back works", async () => {
    let r = await send(studentPatch, `/api/app/v1/clinic/admin/opd/students/${STUDENT_ID}`, T.admin, { cohortId: COHORT, onList: false }, "PATCH", { userId: STUDENT_ID });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ onList: false, status: "withdrawn" });
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data).toMatchObject({ mustFill: false });
    r = await send(studentPatch, `/api/app/v1/clinic/admin/opd/students/${STUDENT_ID}`, T.admin, { cohortId: COHORT, onList: true }, "PATCH", { userId: STUDENT_ID });
    expect(r.data).toMatchObject({ onList: true, status: "needs_details", prefs: "waiting" });
  });
  it("clear one student keeps everything else; setting it back (Undo) fills it again", async () => {
    let r = await send(studentPatch, `/api/app/v1/clinic/admin/opd/students/${sid(1)}`, T.admin, { cohortId: COHORT, clearPrefs: true }, "PATCH", { userId: sid(1) });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ prefs: "waiting", status: "needs_details" });
    expect(tables().clinic_opd_prefs!.some((p) => p.user_id === sid(1))).toBe(false);
    r = await send(studentPatch, `/api/app/v1/clinic/admin/opd/students/${sid(1)}`, T.admin, { cohortId: COHORT, durationKey: "2m", shift: "both" }, "PATCH", { userId: sid(1) });
    expect(r.data).toMatchObject({ prefs: "filled", status: "active" });
  });
  it("the board says filled or waiting for each student and counts those on the list", async () => {
    const r = await get(boardGet, `/api/app/v1/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(r.status).toBe(200);
    const b = r.data as { rows: { userId: string; prefs: string; onList: boolean }[]; prefsCount: unknown };
    expect(b.rows.find((x) => x.userId === STUDENT_ID)).toMatchObject({ prefs: "waiting", onList: true });
    expect(b.rows.find((x) => x.userId === sid(1))).toMatchObject({ prefs: "filled" });
    expect(b.prefsCount).toEqual({ filled: 2, waiting: 1, onList: 3 });
  });
  it("a View Admin cannot clear one student or change the list through the student panel", async () => {
    const r = await send(studentPatch, `/api/app/v1/clinic/admin/opd/students/${sid(1)}`, T.view, { cohortId: COHORT, clearPrefs: true }, "PATCH", { userId: sid(1) });
    expect(r.status).toBe(403);
  });
});
