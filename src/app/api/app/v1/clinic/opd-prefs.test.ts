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
import { POST as undoPost } from "./admin/opd/prefs-clear/undo/route";
import { PATCH as rulesPatch } from "./admin/opd/engine/route";
import { GET as opdGet } from "./opd/route";
import { sendHeldRefillNotices } from "@/lib/clinic/engine/prefs-refill";
import { sendNotifications } from "@/lib/notify/send";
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
const notify = sendNotifications as never;
const check = async () => (await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.student)).data as { mustFill: boolean };
const myAvailability = async () => ((await get(opdGet, "/api/app/v1/clinic/opd", T.student)).data as { plan: { availability: Record<string, unknown> } }).plan.availability;
const settings = () => tables().clinic_opd_settings![0]!;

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
    expect(r.data).toEqual({ mustFill: true, cohortId: COHORT, missing: ["shift"] });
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
    expect(r.data).toMatchObject({ cleared: 3, notified: 0 });
    // The notice waits for the 5 minutes of Undo, then goes to students on the list only.
    expect(sent).toEqual([]);
    vi.setSystemTime(NOW + 6 * 60_000);
    expect(await sendHeldRefillNotices(G.db as never, notify, NOW + 6 * 60_000)).toEqual({ clears: 1, sent: 2 });
    expect(sent[0]!.userIds.sort()).toEqual([STUDENT_ID, sid(2)].sort());
    // Once only.
    expect(await sendHeldRefillNotices(G.db as never, notify, NOW + 20 * 60_000)).toEqual({ clears: 0, sent: 0 });
  });
  it("deletes the answers and the students' own days away (single and stretches), keeps admin entries and every other table, marks a re-plan and an audit row", async () => {
    const keep = {
      clinic_opd_assignments: [{ id: "a1", cohort_id: COHORT, user_id: sid(1), date: "2026-12-20", batch: "morning", state: "published" }],
      clinic_case_logs: [{ assignment_id: "a1", user_id: sid(1), cases: 2, absent: false }],
      clinic_opd_away: [
        { cohort_id: COHORT, user_id: sid(1), date: "2026-12-22", kind: "away", created_by: sid(1) },
        { cohort_id: COHORT, user_id: sid(1), date: "2026-12-23", kind: "away", created_by: ADMIN_ID },
        { cohort_id: COHORT, user_id: sid(1), date: "2026-12-24", kind: "blocked", created_by: ADMIN_ID },
      ],
      clinic_opd_away_ranges: [
        { id: "r1", cohort_id: COHORT, user_id: sid(1), from_date: "2027-01-04", to_date: "2027-01-09", status: "approved", created_by: sid(1) },
        { id: "r2", cohort_id: COHORT, user_id: sid(1), from_date: "2027-02-01", to_date: "2027-02-06", status: "approved", created_by: ADMIN_ID },
      ],
    };
    seed({ extra: keep });
    const before = JSON.stringify([tables().clinic_opd_assignments, tables().clinic_case_logs, tables().clinic_attendance, tables().clinic_case_records]);
    const r = await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: " cohort  2 " });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ cleared: 3, notified: 0, awayCleared: 2, summary: { onList: 3, filled: 0, waiting: 3 } });
    expect(Date.parse(r.data.undoUntil)).toBe(NOW + 5 * 60_000);
    for (const s of tables().clinic_opd_students!) expect(s).toMatchObject({ duration_key: null, duration_weeks: null, shift: null, details_locked: false, status: "active", on_list: true });
    expect(tables().clinic_opd_prefs).toEqual([]);
    expect(tables().clinic_opd_away!.map((a) => a.date).sort()).toEqual(["2026-12-23", "2026-12-24"]);
    expect(tables().clinic_opd_away_ranges!.map((x) => [x.id, x.status])).toEqual([["r1", "removed"], ["r2", "approved"]]);
    expect(JSON.stringify([tables().clinic_opd_assignments, tables().clinic_case_logs, tables().clinic_attendance, tables().clinic_case_records])).toBe(before);
    expect(sent).toEqual([]);
    vi.setSystemTime(NOW + 6 * 60_000);
    await sendHeldRefillNotices(G.db as never, notify, NOW + 6 * 60_000);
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

describe("Clear everyone: Undo within 5 minutes", () => {
  it("Undo puts every answer, day away and stretch back; the students are never told", async () => {
    seed({ extra: { clinic_opd_away: [{ cohort_id: COHORT, user_id: sid(1), date: "2026-12-22", kind: "away", created_by: sid(1), reason: null }], clinic_opd_away_ranges: [{ id: "r1", cohort_id: COHORT, user_id: sid(1), from_date: "2027-01-04", to_date: "2027-01-09", status: "approved", created_by: sid(1) }] } });
    const was = tables().clinic_opd_students!.find((x) => x.user_id === sid(1))!.shift;
    expect((await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: "Cohort 2" })).status).toBe(200);
    expect(tables().clinic_opd_away).toEqual([]);
    vi.setSystemTime(NOW + 4 * 60_000);
    // A View Admin or a student cannot press Undo.
    expect((await send(undoPost, "/api/app/v1/clinic/admin/opd/prefs-clear/undo", T.view, { cohortId: COHORT })).status).toBe(403);
    const u = await send(undoPost, "/api/app/v1/clinic/admin/opd/prefs-clear/undo", T.admin, { cohortId: COHORT });
    expect(u.status).toBe(200);
    expect(u.data).toMatchObject({ restored: 3, summary: { filled: 2, waiting: 1 } });
    expect(tables().clinic_opd_students!.find((x) => x.user_id === sid(1))!.shift).toBe(was);
    expect(tables().clinic_opd_prefs!.some((p) => p.user_id === sid(1))).toBe(true);
    expect(tables().clinic_opd_away!.map((a) => a.date)).toEqual(["2026-12-22"]);
    expect(tables().clinic_opd_away_ranges![0]!.status).toBe("approved");
    // Undo twice: nothing to undo. The held notice is never sent.
    expect((await send(undoPost, "/api/app/v1/clinic/admin/opd/prefs-clear/undo", T.admin, { cohortId: COHORT })).status).toBe(409);
    expect(await sendHeldRefillNotices(G.db as never, notify, NOW + 30 * 60_000)).toEqual({ clears: 0, sent: 0 });
    expect(sent).toEqual([]);
  });
  it("after 5 minutes Undo is refused in plain words", async () => {
    await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: "Cohort 2" });
    vi.setSystemTime(NOW + 6 * 60_000);
    const u = await send(undoPost, "/api/app/v1/clinic/admin/opd/prefs-clear/undo", T.admin, { cohortId: COHORT });
    expect(u.status).toBe(409);
    expect(u.error?.message).toBe("Too late to undo. The 5 minutes are over.");
  });
});

describe("End to end: the student's OPD form and the admin's dates", () => {
  it("student path: no dates, no pop-up; dates set, must fill; fill and Save, pop-up gone; change until the last day; after it read only", async () => {
    // On the list, nothing filled, but the OPD dates are not set yet (and no round): nobody is asked.
    Object.assign(settings(), { start_date: null, end_date: null, choices_lock_on: null });
    expect(await check()).toMatchObject({ mustFill: false });
    expect(await myAvailability()).toMatchObject({ datesSet: false, openDates: [] });
    // The card does not nag either: days show once the schedule is published.
    expect(((await get(opdGet, "/api/app/v1/clinic/opd", T.student)).data as { plan: { status: string } }).plan.status).not.toBe("needs_details");
    // The admin sets the dates (step 1): one source, the settings.
    const d = await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, startDate: "2026-12-21", endDate: "2027-01-30" }, "PATCH");
    expect(d.status).toBe(200);
    expect(d.data).toMatchObject({ startDate: "2026-12-21", endDate: "2027-01-30" });
    expect(await check()).toMatchObject({ mustFill: true, missing: ["shift"] });
    const a = await myAvailability();
    expect(a).toMatchObject({ datesSet: true, canEdit: true, canEditDetails: true });
    expect((a.openDates as string[])[0]).toBe("2026-12-21");
    expect((a.openDates as string[]).at(-1)).toBe("2027-01-30");
    // Fill: dates on the calendar and morning, then Save. The pop-up is gone.
    const s1 = await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "morning", away: ["2026-12-22", "2026-12-28"] }, "PUT");
    expect(s1.status).toBe(200);
    expect(await check()).toMatchObject({ mustFill: false });
    // Changeable again (no pick once).
    const s2 = await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "evening", away: ["2026-12-22"] }, "PUT");
    expect(s2.status).toBe(200);
    expect(me()).toMatchObject({ shift: "evening", details_locked: false });
    // The admin's last moment: one already past is refused (the date and time are checked together).
    const early = await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, choicesLockAt: new Date(instant(TODAY, "08:00")).toISOString() }, "PATCH");
    expect(early.status).toBe(400);
    expect(early.error?.message).toBe("Pick a date and time that is still ahead. Students need time to fill the form.");
    // Before the lock-time database step (no choices_lock_at column): the date still saves, with no error.
    expect("choices_lock_at" in settings()).toBe(false);
    expect((await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, choicesLockOn: "2026-12-15" }, "PATCH")).status).toBe(200);
    // On the last day itself the student can still change.
    vi.setSystemTime(instant("2026-12-15", "20:00"));
    expect((await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "morning" }, "PUT")).status).toBe(200);
    // The day after: read only, and the server refuses a change.
    vi.setSystemTime(instant("2026-12-16", "09:00"));
    expect(await myAvailability()).toMatchObject({ locked: true, canEdit: false, canEditDetails: false, shift: "morning" });
    const late = await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "evening" }, "PUT");
    expect(late.status).toBe(409);
    expect(late.error?.message).toBe("Choices are locked. Ask the admin to change.");
    // Cleared after the last day: a student who has no answer can still fill (the lock holds filled answers only).
    me().shift = null;
    tables().clinic_opd_prefs = tables().clinic_opd_prefs!.filter((p) => p.user_id !== STUDENT_ID);
    expect(await check()).toMatchObject({ mustFill: true });
    // With the lock-time column: locked right after the exact minute, open on it.
    me().shift = "evening";
    tables().clinic_opd_prefs = [];
    settings().choices_lock_at = null;
    vi.setSystemTime(instant("2026-12-14", "09:00"));
    const timed = await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, choicesLockAt: new Date(instant("2026-12-14", "18:00")).toISOString() }, "PATCH");
    expect(timed.status).toBe(200);
    expect(settings()).toMatchObject({ choices_lock_on: "2026-12-14" });
    expect(Date.parse(settings().choices_lock_at as string)).toBe(instant("2026-12-14", "18:00"));
    vi.setSystemTime(instant("2026-12-14", "18:00"));
    expect((await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "morning" }, "PUT")).status).toBe(200);
    vi.setSystemTime(instant("2026-12-14", "18:01"));
    expect((await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "evening" }, "PUT")).status).toBe(409);
  });
  it("a cohort whose dates sit only on a round (as Cohort 2 did) still shows the calendar; opening a round writes the settings", async () => {
    Object.assign(settings(), { start_date: null, end_date: null });
    tables().clinic_opd_rounds = [{ id: "rd1", cohort_id: COHORT, status: "closed", start_date: "2026-12-22", end_date: "2027-01-16", params: {}, created_at: "2026-12-13T00:00:00Z" }];
    expect(await check()).toMatchObject({ mustFill: true });
    const a = await myAvailability();
    expect(a).toMatchObject({ datesSet: true });
    expect((a.openDates as string[])[0]).toBe("2026-12-22");
    // Saving dates in step 1 also moves the round still being prepared, so Make uses the same dates.
    await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, startDate: "2026-12-28", endDate: "2027-02-27" }, "PATCH");
    expect(tables().clinic_opd_rounds![0]).toMatchObject({ start_date: "2026-12-28", end_date: "2027-02-27" });
    expect(settings()).toMatchObject({ start_date: "2026-12-28", end_date: "2027-02-27" });
  });
  it("the admin's dates must make sense", async () => {
    const bad = await send(rulesPatch, "/api/app/v1/clinic/admin/opd/engine", T.admin, { cohortId: COHORT, startDate: "2027-01-10", endDate: "2027-01-01" }, "PATCH");
    expect(bad.status).toBe(400);
    expect(bad.error?.message).toBe("The end date must be on or after the start date.");
  });
  it("admin path: clear everyone brings the pop-up back; Undo takes it away again", async () => {
    await send(availability, "/api/app/v1/clinic/opd/availability", T.student, { shift: "morning", away: [] }, "PUT");
    expect(await check()).toMatchObject({ mustFill: false });
    await send(clearPost, "/api/app/v1/clinic/admin/opd/prefs-clear", T.admin, { cohortId: COHORT, confirmName: "Cohort 2" });
    expect(await check()).toMatchObject({ mustFill: true });
    await send(undoPost, "/api/app/v1/clinic/admin/opd/prefs-clear/undo", T.admin, { cohortId: COHORT });
    expect(await check()).toMatchObject({ mustFill: false });
    expect(me()).toMatchObject({ shift: "morning" });
  });
  it("the admin's step 1 summary carries the dates and the last day", async () => {
    settings().choices_lock_on = "2026-12-20";
    const r = await get(summaryGet, `/api/app/v1/clinic/admin/opd/prefs-clear?cohort=${COHORT}`, T.admin);
    expect(r.data).toMatchObject({ startDate: "2026-12-01", endDate: "2027-02-27", lockOn: "2026-12-20" });
  });
});
