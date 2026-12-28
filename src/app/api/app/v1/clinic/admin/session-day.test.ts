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

import { clearDeviceCache } from "@/lib/app-api/devices";
import { changeSeries } from "@/lib/clinic/admin";
import { GET as overviewRoute } from "./overview/route";
import { POST as createRoute, GET as listRoute } from "./sessions/route";
import { DELETE as removeRoute, PATCH as patchRoute } from "./sessions/[id]/route";
import { POST as stopRoute } from "./timetable/[id]/stop/route";
import { POST as applyRoute } from "./timetable/apply/route";
import { PUT as putSlotRoute } from "./timetable/[id]/route";
import { GET as weekRoute } from "../week/route";
import { GET as myAttendance } from "../attendance/route";
import { POST as bulkRoute } from "./sessions/[id]/attendance/bulk/route";
import { GET as liveRoute } from "./sessions/[id]/attendance/route";

/**
 * Sessions are for ONE day picked on a calendar; repeating weekly is a
 * separate choice; a mistaken session can be removed when nobody has a mark;
 * "Stop repeating" ends a weekly slot and keeps every mark.
 */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const PEER = "44444444-4444-4444-8444-444444444444";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const SLOT = "51515151-0000-4000-8000-000000000001";
const DAY1_A = "5e5e5e5e-0000-4000-8000-000000000001"; // Sun 6 Dec, the first DAY 1 (past, nobody scanned)
const DAY1_B = "5e5e5e5e-0000-4000-8000-000000000002"; // Sun 13 Dec, DAY 1 again (today)
const DAY1_C = "5e5e5e5e-0000-4000-8000-000000000003"; // Sun 20 Dec
const DAY1_D = "5e5e5e5e-0000-4000-8000-000000000004"; // Sun 27 Dec, a student asked for leave
const DAY1_E = "5e5e5e5e-0000-4000-8000-000000000005"; // Sun 3 Jan, someone was marked in early by hand
const DAY2 = "5e5e5e5e-0000-4000-8000-000000000006"; // Sun 13 Dec, one day, 44 scans in real life

/** 13 Dec 2026 (a Sunday) in India. */
const ist = (date: string, hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return Date.parse(`${date}T00:00:00Z`) + (h * 60 + m - 330) * 60_000;
};
const NOW = ist("2026-12-13", "07:00");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;
const T = { student: tok("s"), peer: tok("p"), admin: tok("a"), view: tok("v") };

const session = (id: string, date: string, title: string, over: Record<string, unknown> = {}) => ({
  id, cohort_ids: [COHORT], slot_id: SLOT, date, start_time: "09:00:00", end_time: "11:00:00", kind: "class", title,
  place: "Hall", online_link: null, compulsory: true, status: "scheduled", origin: "timetable", note: null, moved_from: null,
  tracking_started_at: null, tracking_started_by: null, tracking_stopped_at: null, tracking_stopped_by: null, ...over,
});
const MARK = { id: "a0000000-0000-4000-8000-000000000001", session_id: DAY2, user_id: STUDENT_ID, in_at: "2026-12-13T03:11:00.000Z", in_method: "qr", out_at: "2026-12-13T06:28:00.000Z", out_method: "qr", note: null, marked_by: null, updated_at: "2026-12-13T06:28:00.000Z" };
const EARLY_MARK = { ...MARK, id: "a0000000-0000-4000-8000-000000000002", session_id: DAY1_E, user_id: PEER, in_at: "2027-01-03T03:30:00.000Z", in_method: "manual", out_at: null, out_method: null, note: "Marked ahead", marked_by: ADMIN_ID };

function seed() {
  resetGuard({
    profiles: [
      profileRow(),
      profileRow({ id: PEER, email: "peer@example.com", name: "Peer Two", roll_number: "R2" }),
      profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
      profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
    ],
    app_devices: [STUDENT_ID, PEER, ADMIN_ID, VIEW_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
    cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
    cohort_members: [STUDENT_ID, PEER].map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
    clinic_timetable_slots: [{ id: SLOT, cohort_ids: [COHORT], weekday: 0, start_time: "09:00:00", end_time: "11:00:00", kind: "class", title: "DAY 1", place: "Hall", online_link: null, compulsory: true, valid_from: null, valid_to: null, active: true }],
    clinic_sessions: [
      session(DAY1_A, "2026-12-06", "DAY 1"),
      session(DAY1_B, "2026-12-13", "DAY 1"),
      session(DAY1_C, "2026-12-20", "DAY 1"),
      session(DAY1_D, "2026-12-27", "DAY 1"),
      session(DAY1_E, "2027-01-03", "DAY 1"),
      session(DAY2, "2026-12-13", "DAY 2", { slot_id: null, origin: "one_off", start_time: "08:20:00", end_time: "12:00:00" }),
    ],
    clinic_session_secrets: [],
    clinic_attendance: [MARK, EARLY_MARK],
    clinic_day_notes: [],
    clinic_leave_requests: [{ id: "1e000000-0000-4000-8000-000000000001", user_id: STUDENT_ID, cohort_id: COHORT, kind: "leave", session_ids: [DAY1_D], leave_at: null, reason: "Family", status: "pending", over_limit: false, assignment_id: null, decided_by: null, decided_at: null, decision_note: null, created_at: "2026-12-10T00:00:00Z" }],
    clinic_leave_allowances: [],
    clinic_leave_allowance_log: [],
    clinic_opd_prefs: [],
    clinic_case_quotas: [],
    clinic_case_extras: [],
    clinic_opd_assignments: [],
    clinic_case_logs: [],
    clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
    notifications: [],
  });
  for (const [t, id, email] of [[T.student, STUDENT_ID, "asha@example.com"], [T.peer, PEER, "peer@example.com"], [T.admin, ADMIN_ID, "owner@example.com"], [T.view, VIEW_ID, "view@example.com"]] as const) G.users[t] = { id, email };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const call = (fn: Fn, path: string, t: string, method: string, body?: unknown, id?: string) => fn(appReq(path, { token: t, method, ...(body === undefined ? {} : { body }) }), (id ? params({ id }) : noParams) as never).then(read);
const get = (fn: Fn, path: string, t = T.admin, id?: string) => call(fn, path, t, "GET", undefined, id);
const sessions = () => G.db.tables.clinic_sessions!;
const NEW = { cohortIds: [COHORT], date: "2026-12-20", start: "09:30", end: "10:30", kind: "class", title: "DAY 3", compulsory: true };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("New session is for one day", () => {
  it("makes ONE session on the picked date, no weekly slot", async () => {
    const r = await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, date: "2026-12-22", checkOverlap: true });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ date: "2026-12-22", start: "09:30", end: "10:30", title: "DAY 3", slotId: null, origin: "one_off" });
    expect(sessions().filter((s) => s.title === "DAY 3")).toHaveLength(1);
    expect(G.db.tables.clinic_timetable_slots).toHaveLength(1);
  });

  it("warns when another session of the cohort overlaps that day, and adds anyway when asked again", async () => {
    const r = await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, checkOverlap: true });
    expect(r.status).toBe(409);
    expect(r.error!.details!.reason).toBe("overlap");
    expect(r.error!.message).toBe("DAY 1, 9 to 11 am, is already on this day. Add anyway?");
    expect(sessions().filter((s) => s.title === "DAY 3")).toHaveLength(0);
    // Not overlapping in time: no warning.
    expect((await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, start: "11:00", end: "12:00", checkOverlap: true })).status).toBe(200);
    // Older builds never send checkOverlap and keep working.
    expect((await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", NEW)).status).toBe(200);
  });

  it("repeats weekly only when chosen, until the end date", async () => {
    const r = await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, date: "2026-12-15", title: "Seminar", repeatUntil: "2027-01-05" });
    expect(r.status).toBe(200);
    expect(r.data.date).toBe("2026-12-15");
    const slot = G.db.tables.clinic_timetable_slots!.find((s) => s.title === "Seminar")!;
    expect(slot).toMatchObject({ weekday: 2, valid_from: "2026-12-15", valid_to: "2027-01-05" });
    expect(sessions().filter((s) => s.title === "Seminar").map((s) => s.date).sort()).toEqual(["2026-12-15", "2026-12-22", "2026-12-29", "2027-01-05"]);
    expect(r.data.slotId).toBe(slot.id);
    expect((await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, repeatUntil: "2026-12-01" })).status).toBe(400);
  });

  it("only the Super Admin creates or removes", async () => {
    expect((await call(createRoute, "/clinic/admin/sessions", T.view, "POST", NEW)).status).toBe(403);
    expect((await call(removeRoute, `/clinic/admin/sessions/${DAY1_C}`, T.view, "DELETE", undefined, DAY1_C)).status).toBe(403);
    expect((await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.view, "POST", {}, SLOT)).status).toBe(403);
  });
});

describe("Admin day view", () => {
  it("sent again with the same key after a lost answer: one session and one notice; another key makes another", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
    try {
      G.db.tables.idempotency_keys = [];
      G.db.unique.idempotency_keys = [["user_id", "scope", "key"]];
      const body = { ...NEW, date: "2026-12-22", title: "Once" };
      const send = async (key?: string) => read(await createRoute(appReq("/clinic/admin/sessions", { token: T.admin, body, headers: key ? { "idempotency-key": key } : {} }), noParams));
      const made = () => G.db.tables.clinic_sessions.filter((x) => x.title === "Once").length;
      const told = () => (G.db.tables.notifications ?? []).length;
      const first = await send("session-key-1");
      expect(first.status).toBe(200);
      const notices = told();
      expect(notices).toBeGreaterThan(0);
      expect((await send("session-key-1")).data).toEqual(first.data);
      expect([made(), told()]).toEqual([1, notices]);
      await send("session-key-2");
      // An older app sends no key: as before.
      await send();
      expect(made()).toBe(3);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("shows today by default and any picked day, with counts, kind of session and the dotted days", async () => {
    const today = await get(overviewRoute, `/clinic/admin/overview?cohort=${COHORT}`);
    expect(today.data.date).toBe("2026-12-13");
    expect(today.data.sessions.map((s: { title: string }) => s.title)).toEqual(["DAY 2", "DAY 1"]);
    const day2 = today.data.sessions[0];
    expect(day2).toMatchObject({ slotId: null, removable: false, counts: { in: 1, out: 1 } });
    expect(today.data.sessions[1]).toMatchObject({ slotId: SLOT, removable: true });
    expect(today.data.sessionDays).toEqual(["2026-12-06", "2026-12-13", "2026-12-20", "2026-12-27", "2027-01-03"]);

    const past = await get(overviewRoute, `/clinic/admin/overview?cohort=${COHORT}&date=2026-12-06`);
    expect(past.data.date).toBe("2026-12-06");
    expect(past.data.today).toBe("2026-12-13");
    expect(past.data.sessions.map((s: { id: string }) => s.id)).toEqual([DAY1_A]);
    // A bad date falls back to today.
    expect((await get(overviewRoute, `/clinic/admin/overview?cohort=${COHORT}&date=nope`)).data.date).toBe("2026-12-13");
  });

  it("lists sessions of one date", async () => {
    const r = await get(listRoute, `/clinic/admin/sessions?cohort=${COHORT}&from=2026-12-13&to=2026-12-13`);
    expect(r.data.sessions.map((s: { id: string }) => s.id).sort()).toEqual([DAY1_B, DAY2].sort());
  });
});

/** The pending clinic_skip_dates step is in: the slot row has skip_dates. */
const withSkipDates = () => {
  G.db.tables.clinic_timetable_slots![0]!.skip_dates = [];
};
const apply = (from: string, to: string) => call(applyRoute, "/clinic/admin/timetable/apply", T.admin, "POST", { cohortId: COHORT, from, to });
const onDate = (date: string) => sessions().filter((x) => x.slot_id === SLOT && x.date === date);

describe("Remove this session", () => {
  it("after the database step: a middle session of a repeating slot goes for good and Make sessions never makes it again", async () => {
    withSkipDates();
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "DELETE", undefined, DAY1_C);
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ removed: true, cancelled: false });
    expect(sessions().some((x) => x.id === DAY1_C)).toBe(false);
    expect(G.db.tables.clinic_timetable_slots![0]!.skip_dates).toEqual(["2026-12-20"]);
    expect(G.db.tables.notifications!.map((n) => n.title)).toEqual(["Cancelled: DAY 1", "Cancelled: DAY 1"]);
    const made = await apply("2026-12-13", "2027-01-10");
    expect(made.status).toBe(200);
    expect(onDate("2026-12-20")).toHaveLength(0);
    expect(onDate("2027-01-10")).toHaveLength(1); // the slot still repeats on other days
    const week = await get(weekRoute, "/clinic/week?start=2026-12-14", T.student);
    expect(week.data.days.flatMap((d: { sessions: { id: string }[] }) => d.sessions.map((x) => x.id))).not.toContain(DAY1_C);
  });

  it("before the database step: it stays in the list as Cancelled, so Make sessions cannot make it again", async () => {
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "DELETE", undefined, DAY1_C);
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ removed: false, cancelled: true, keptBecause: "repeats" });
    expect(sessions().find((x) => x.id === DAY1_C)!.status).toBe("cancelled");
    await apply("2026-12-13", "2027-01-10");
    expect(onDate("2026-12-20").map((x) => x.id)).toEqual([DAY1_C]);
    // The day view says Remove will keep it as Cancelled.
    const day = await get(overviewRoute, `/clinic/admin/overview?cohort=${COHORT}&date=2026-12-27`);
    expect(day.data.sessions[0]).toMatchObject({ removable: false });
    const day20 = await get(overviewRoute, `/clinic/admin/overview?cohort=${COHORT}&date=2026-12-13`);
    expect(day20.data.sessions.find((x: { id: string }) => x.id === DAY1_B)).toMatchObject({ removable: true, removeKeeps: "repeats" });
  });

  it("a one day session is deleted, and a past one goes quietly and is never marked absent", async () => {
    const made = await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, date: "2026-12-10", start: "15:00", end: "16:00", title: "Stray", notify: false });
    G.db.tables.notifications = [];
    const r = await call(removeRoute, `/clinic/admin/sessions/${made.data.id}`, T.admin, "DELETE", undefined, made.data.id);
    expect(r.data).toMatchObject({ removed: true, notified: 0 });
    expect(sessions().some((x) => x.id === made.data.id)).toBe(false);
    expect(G.db.tables.notifications).toHaveLength(0);
    const mine = await get(myAttendance, "/clinic/attendance", T.peer);
    expect(mine.data.sessions.map((x: { id: string }) => x.id)).not.toContain(made.data.id);
  });

  it("a session running now (or with tracking started) is never deleted: it is kept as Cancelled", async () => {
    withSkipDates();
    vi.setSystemTime(ist("2026-12-13", "08:40")); // DAY 1 at 9:00: scans open from 8:30
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY1_B}`, T.admin, "DELETE", undefined, DAY1_B);
    expect(r.data).toMatchObject({ removed: false, cancelled: true, keptBecause: "open" });
    expect(sessions().find((x) => x.id === DAY1_B)!.status).toBe("cancelled");
    G.db.tables.clinic_sessions!.find((x) => x.id === DAY1_C)!.tracking_started_at = "2026-12-13T03:00:00.000Z";
    expect((await call(removeRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "DELETE", undefined, DAY1_C)).data.keptBecause).toBe("open");
    expect(sessions().some((x) => x.id === DAY1_C)).toBe(true);
  });

  it("after the database step the database's own refusal (a mark that landed at that moment) counts as marked", async () => {
    const made = await call(createRoute, "/clinic/admin/sessions", T.admin, "POST", { ...NEW, date: "2026-12-22", title: "Race", notify: false });
    const from = G.db.from.bind(G.db);
    G.db.from = ((t: string) => {
      const q = from(t);
      if (t === "clinic_sessions") (q as unknown as { delete: () => unknown }).delete = () => ({ eq: async () => ({ data: null, error: { code: "23503", message: "violates foreign key constraint" } }) });
      return q;
    }) as typeof G.db.from;
    const r = await call(removeRoute, `/clinic/admin/sessions/${made.data.id}`, T.admin, "DELETE", undefined, made.data.id);
    G.db.from = from;
    expect(r.status).toBe(409);
    expect(r.error!.details!.reason).toBe("has_marks");
    expect(sessions().some((x) => x.id === made.data.id)).toBe(true);
  });

  it("is refused when anyone has a mark or a leave request on it, and nothing changes", async () => {
    const before = JSON.stringify(G.db.tables.clinic_attendance);
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY2}`, T.admin, "DELETE", undefined, DAY2);
    expect(r.status).toBe(409);
    expect(r.error!.details!.reason).toBe("has_marks");
    expect((await call(removeRoute, `/clinic/admin/sessions/${DAY1_D}`, T.admin, "DELETE", undefined, DAY1_D)).status).toBe(409);
    expect(sessions().some((x) => x.id === DAY2)).toBe(true);
    expect(sessions().some((x) => x.id === DAY1_D)).toBe(true);
    expect(JSON.stringify(G.db.tables.clinic_attendance)).toBe(before);
  });
});

describe("Stop repeating", () => {
  it("counts first (dry run) without changing anything, finding leave by session even from another cohort", async () => {
    G.db.tables.clinic_leave_requests![0]!.cohort_id = "c0c0c0c0-0000-4000-8000-000000000009";
    const r = await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", { dryRun: true }, SLOT);
    expect(r.status).toBe(200);
    // Today's DAY 1 (not started) and 20 Dec go; 27 Dec (leave asked) and 3 Jan (a mark) stay.
    expect(r.data).toEqual({ dryRun: true, removed: 2, cancelled: 0, kept: 2, endsOn: "2027-01-03" });
    expect(sessions()).toHaveLength(6);
  });

  it("removes future untouched sessions, ends the slot, keeps past sessions and every mark byte for byte; Make sessions makes none of them again", async () => {
    const before = JSON.stringify(G.db.tables.clinic_attendance);
    const r = await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT);
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ dryRun: false, removed: 2, kept: 2, endsOn: "2027-01-03" });
    expect(sessions().map((x) => x.id).sort()).toEqual([DAY1_A, DAY1_D, DAY1_E, DAY2].sort());
    expect(JSON.stringify(G.db.tables.clinic_attendance)).toBe(before);
    // Ends the day before the first removed one, so no removed day comes back.
    expect(G.db.tables.clinic_timetable_slots![0]!.valid_to).toBe("2026-12-12");
    await apply("2026-12-13", "2027-01-31");
    expect(sessions().map((x) => x.id).sort()).toEqual([DAY1_A, DAY1_D, DAY1_E, DAY2].sort());
    expect(G.db.tables.notifications!.map((n) => n.title)).toEqual(["Cancelled: DAY 1", "Cancelled: DAY 1"]);
    expect((await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT)).data).toMatchObject({ removed: 0 });
  });

  it("after the database step the removed days are also skipped", async () => {
    withSkipDates();
    await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT);
    expect(G.db.tables.clinic_timetable_slots![0]!.skip_dates).toEqual(["2026-12-13", "2026-12-20"]);
  });

  it("a mark that arrives after the count keeps that session; a running session is kept", async () => {
    await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", { dryRun: true }, SLOT);
    const late = { ...EARLY_MARK, id: "a0000000-0000-4000-8000-000000000003", session_id: DAY1_C, user_id: STUDENT_ID };
    G.db.tables.clinic_attendance!.push(late);
    vi.setSystemTime(ist("2026-12-13", "08:45")); // today's DAY 1 is open for scans now
    const r = await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT);
    expect(r.data).toMatchObject({ removed: 0, kept: 4 });
    expect(sessions().some((x) => x.id === DAY1_B)).toBe(true);
    expect(sessions().some((x) => x.id === DAY1_C)).toBe(true);
    expect(G.db.tables.clinic_attendance!.find((a) => a.id === late.id)).toEqual(late);
  });

  it("with nothing kept ahead, the slot ends yesterday", async () => {
    G.db.tables.clinic_attendance = [MARK];
    G.db.tables.clinic_leave_requests = [];
    const r = await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT);
    expect(r.data).toMatchObject({ removed: 4, kept: 0, endsOn: "2026-12-06" });
    expect(G.db.tables.clinic_timetable_slots![0]!.valid_to).toBe("2026-12-12");
    expect(sessions().map((x) => x.id).sort()).toEqual([DAY1_A, DAY2].sort());
  });
});

describe("Changing a weekly slot", () => {
  const body = { cohortIds: [COHORT], weekday: 0, start: "09:00", end: "11:00", kind: "class", title: "DAY 1", compulsory: true };
  it("an older app that sends no dates never wipes the last day; the new app sets it on purpose", async () => {
    G.db.tables.clinic_timetable_slots![0]!.valid_from = "2026-12-06";
    G.db.tables.clinic_timetable_slots![0]!.valid_to = "2027-02-28";
    const old = await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", { ...body, title: "DAY 1 again", validFrom: null, validTo: null }, SLOT);
    expect(old.status).toBe(200);
    expect(G.db.tables.clinic_timetable_slots![0]).toMatchObject({ title: "DAY 1 again", valid_from: "2026-12-06", valid_to: "2027-02-28", active: true });
    const now = await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", { ...body, validFrom: "2026-12-06", validTo: "2027-01-31", datesSet: true }, SLOT);
    expect(now.status).toBe(200);
    expect(G.db.tables.clinic_timetable_slots![0]!.valid_to).toBe("2027-01-31");
  });

  it("a stopped slot stays stopped when an older app changes it", async () => {
    G.db.tables.clinic_timetable_slots![0]!.active = false;
    await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", body, SLOT);
    expect(G.db.tables.clinic_timetable_slots![0]!.active).toBe(false);
  });
});

describe("Count as on time", () => {
  it("one student: on time, set by the admin's name, real check-in kept; Undo makes it late again; the student sees it", async () => {
    vi.setSystemTime(ist("2026-12-13", "12:30"));
    const live = () => get(liveRoute, `/clinic/admin/sessions/${DAY2}/attendance`, T.admin, DAY2);
    const mine = async () => (await get(myAttendance, "/clinic/attendance", T.student)).data.sessions.find((x: { id: string }) => x.id === DAY2).my;
    const row = (l: { data: { rows: Record<string, unknown>[] } }) => l.data.rows.find((r) => r.userId === STUDENT_ID)!;
    expect(row(await live())).toMatchObject({ late: true, inAt: "2026-12-13T03:11:00.000Z" });
    expect((await mine()).late).toBe(true);
    // A View Admin cannot.
    expect((await call(bulkRoute, `/clinic/admin/sessions/${DAY2}/attendance/bulk`, T.view, "POST", { userIds: [STUDENT_ID], action: "on_time" }, DAY2)).status).toBe(403);
    const r = await call(bulkRoute, `/clinic/admin/sessions/${DAY2}/attendance/bulk`, T.admin, "POST", { userIds: [STUDENT_ID], action: "on_time" }, DAY2);
    expect(r.status).toBe(200);
    expect(r.data.changed).toBe(1);
    expect(row(await live())).toMatchObject({ late: false, onTime: true, onTimeBy: "Owner", inAt: "2026-12-13T03:11:00.000Z", outAt: "2026-12-13T06:28:00.000Z" });
    expect((await mine()).late).toBe(false);
    const undo = await call(bulkRoute, `/clinic/admin/sessions/${DAY2}/attendance/bulk`, T.admin, "POST", { userIds: [STUDENT_ID], action: "late_rule" }, DAY2);
    expect(undo.data.changed).toBe(1);
    expect(row(await live())).toMatchObject({ late: true, onTime: false, inAt: "2026-12-13T03:11:00.000Z" });
  });

  it("before the database step it says so plainly and changes nothing", async () => {
    G.db.tables.clinic_sessions = sessions().map((s) => (s.id === DAY2 ? Object.fromEntries(Object.entries(s).filter(([k]) => !k.startsWith("tracking_"))) : s));
    const r = await call(bulkRoute, `/clinic/admin/sessions/${DAY2}/attendance/bulk`, T.admin, "POST", { userIds: [STUDENT_ID], action: "on_time" }, DAY2);
    expect(r.status).toBe(409);
    expect(r.error!.details!.reason).toBe("not_ready");
  });
});

describe("Follow ups: removed and moved days never come back", () => {
  it("moving a weekly session to another day: after the step the old day is skipped and Make sessions leaves it empty", async () => {
    withSkipDates();
    const r = await call(patchRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "PATCH", { date: "2026-12-22" }, DAY1_C);
    expect(r.status).toBe(200);
    expect(r.data.date).toBe("2026-12-22");
    expect(G.db.tables.clinic_timetable_slots![0]!.skip_dates).toEqual(["2026-12-20"]);
    await apply("2026-12-13", "2027-01-10");
    expect(onDate("2026-12-20")).toHaveLength(0);
    expect(onDate("2026-12-22").map((x) => x.id)).toEqual([DAY1_C]);
  });

  it("before the step, moving a weekly session to another day is refused with a plain message; a time change on the same day is fine", async () => {
    const r = await call(patchRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "PATCH", { date: "2026-12-22" }, DAY1_C);
    expect(r.status).toBe(409);
    expect(r.error!.details!.reason).toBe("repeats");
    expect(r.error!.message).toContain("Cancel this day and add a one day session");
    expect(sessions().find((x) => x.id === DAY1_C)!.date).toBe("2026-12-20");
    const t = await call(patchRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "PATCH", { start: "10:00", end: "12:00" }, DAY1_C);
    expect(t.status).toBe(200);
    // A one day session moves freely.
    expect((await call(patchRoute, `/clinic/admin/sessions/${DAY2}`, T.admin, "PATCH", { date: "2026-12-14" }, DAY2)).status).toBe(200);
  });

  it("a removed day is recorded even when the slot would not make it now, so stretching the slot later cannot bring it back", async () => {
    withSkipDates();
    G.db.tables.clinic_timetable_slots![0]!.valid_to = "2026-12-19";
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY1_C}`, T.admin, "DELETE", undefined, DAY1_C);
    expect(r.data).toMatchObject({ removed: true });
    expect(G.db.tables.clinic_timetable_slots![0]!.skip_dates).toEqual(["2026-12-20"]);
    const body = { cohortIds: [COHORT], weekday: 0, start: "09:00", end: "11:00", kind: "class", title: "DAY 1", compulsory: true, validFrom: null, validTo: "2027-01-31", datesSet: true };
    expect((await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", body, SLOT)).status).toBe(200);
    await apply("2026-12-13", "2027-01-31");
    expect(onDate("2026-12-20")).toHaveLength(0);
  });

  it("before the step, a stopped slot's days cannot be stretched (it would make removed days again); shortening is fine", async () => {
    await call(stopRoute, `/clinic/admin/timetable/${SLOT}/stop`, T.admin, "POST", {}, SLOT);
    expect(G.db.tables.clinic_timetable_slots![0]!.valid_to).toBe("2026-12-12");
    const body = { cohortIds: [COHORT], weekday: 0, start: "09:00", end: "11:00", kind: "class", title: "DAY 1", compulsory: true, validFrom: null, datesSet: true };
    const longer = await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", { ...body, validTo: "2027-01-31" }, SLOT);
    expect(longer.status).toBe(409);
    expect(longer.error!.details!.reason).toBe("skip_dates_missing");
    expect(G.db.tables.clinic_timetable_slots![0]!.valid_to).toBe("2026-12-12");
    await apply("2026-12-13", "2027-01-31");
    expect(onDate("2026-12-20")).toHaveLength(0);
    expect((await call(putSlotRoute, `/clinic/admin/timetable/${SLOT}`, T.admin, "PUT", { ...body, validTo: "2026-12-10" }, SLOT)).status).toBe(200);
  });

  it("a long past session whose tracking was started and nobody marked can be removed; one open for scans now stays", async () => {
    withSkipDates();
    G.db.tables.clinic_sessions!.find((x) => x.id === DAY1_A)!.tracking_started_at = "2026-12-06T03:00:00.000Z";
    const r = await call(removeRoute, `/clinic/admin/sessions/${DAY1_A}`, T.admin, "DELETE", undefined, DAY1_A);
    expect(r.data).toMatchObject({ removed: true });
    // Started early this morning, before its window: students can scan, so it stays.
    G.db.tables.clinic_sessions!.find((x) => x.id === DAY1_B)!.tracking_started_at = "2026-12-13T01:00:00.000Z";
    const open = await call(removeRoute, `/clinic/admin/sessions/${DAY1_B}`, T.admin, "DELETE", undefined, DAY1_B);
    expect(open.data).toMatchObject({ removed: false, keptBecause: "open" });
  });
});

describe("this and all coming ones", () => {
  beforeEach(seed);
  it("moves the plan and every coming session, and tells students once", async () => {
    G.db.tables.notifications = [];
    const r = await changeSeries(G.db as never, DAY1_C, { date: "2026-12-22", start: "17:00", end: "19:00", place: "Room 2" }, ADMIN_ID, NOW);
    expect(r.changed).toBe(3);
    const at = (id: string) => G.db.tables.clinic_sessions!.find((s) => s.id === id)!;
    expect([DAY1_B, DAY1_C, DAY1_D, DAY1_E].map((id) => at(id).date)).toEqual(["2026-12-13", "2026-12-22", "2026-12-29", "2027-01-05"]);
    expect(at(DAY1_D)).toMatchObject({ start_time: "17:00", end_time: "19:00", place: "Room 2" });
    expect(G.db.tables.clinic_timetable_slots![0]).toMatchObject({ weekday: 2, start_time: "17:00", place: "Room 2" });
    const told = G.db.tables.notifications!;
    expect(told.map((n) => n.user_id).sort()).toEqual([STUDENT_ID, PEER].sort());
    expect(told[0]!.body ?? told[0]!.message ?? told[0]!.text).toBe("DAY 1 is every Tuesday from now on, 5 to 7 pm, Room 2. It starts on Tue, 22 Dec.");
  });

  const rowOf = (id: string) => G.db.tables.clinic_sessions!.find((s) => s.id === id)!;
  const told = () => G.db.tables.notifications!.map((n) => [n.user_id, n.title, n.body ?? n.message ?? n.text]);

  it("opened from one that is over, or cancelled: that one stays, the next one starts it, and students are told once", async () => {
    const r = await changeSeries(G.db as never, DAY1_A, { start: "17:00", end: "19:00" }, ADMIN_ID, NOW);
    expect(rowOf(DAY1_A)).toMatchObject({ date: "2026-12-06", start_time: "09:00:00" });
    expect(r).toMatchObject({ from: "2026-12-13", told: 2, changed: 4 });
    expect(told()).toHaveLength(2);
    expect(told()[0]![2]).toContain("It starts on Sun, 13 Dec");

    seed();
    rowOf(DAY1_C).status = "cancelled";
    const c = await changeSeries(G.db as never, DAY1_C, { date: "2026-12-22" }, ADMIN_ID, NOW);
    expect(rowOf(DAY1_C)).toMatchObject({ date: "2026-12-20", status: "cancelled" });
    expect(rowOf(DAY1_B).date).toBe("2026-12-13");
    expect(c).toMatchObject({ from: "2026-12-29", told: 2, changed: 2 });
    expect(told()).toHaveLength(2);
  });

  it("says that nobody was told when nothing they see changed", async () => {
    expect(await changeSeries(G.db as never, DAY1_C, { compulsory: false }, ADMIN_ID, NOW)).toMatchObject({ told: 0, changed: 3 });
  });

  it("nothing is still to come: refused, and nothing changes", async () => {
    await expect(changeSeries(G.db as never, DAY1_A, { start: "17:00", end: "19:00" }, ADMIN_ID, Date.parse("2027-06-01T00:00:00Z"))).rejects.toMatchObject({ code: "conflict" });
    expect(G.db.tables.clinic_timetable_slots![0]!.start_time).toBe("09:00:00");
  });

  it("a second try after a fault finishes the later weeks, with one notice in all", async () => {
    const from = G.db.from.bind(G.db);
    let left = 1;
    G.db.from = ((t: string) => {
      const q = from(t) as unknown as { update: (v: Record<string, unknown>) => unknown };
      if (t === "clinic_sessions") {
        const update = q.update.bind(q);
        q.update = (v) => {
          if (v.date === "2027-01-05" && left-- > 0) throw new Error("fetch failed");
          return update(v);
        };
      }
      return q;
    }) as never;
    const patch = { date: "2026-12-22", start: "17:00", end: "19:00" };
    await expect(changeSeries(G.db as never, DAY1_C, patch, ADMIN_ID, NOW)).rejects.toThrow();
    expect(told()).toHaveLength(0);
    await changeSeries(G.db as never, DAY1_C, patch, ADMIN_ID, NOW);
    G.db.from = from as never;
    expect([DAY1_C, DAY1_D, DAY1_E].map((id) => rowOf(id).date)).toEqual(["2026-12-22", "2026-12-29", "2027-01-05"]);
    expect(told()).toHaveLength(2);
  });

  it("a batch taken out hears once that all its dates are gone", async () => {
    const OTHER = "c0c0c0c0-0000-4000-8000-000000000002";
    G.db.tables.cohorts!.push({ id: OTHER, name: "Cohort 3", created_at: "2026-10-01T00:00:00Z" });
    G.db.tables.cohort_members = [{ cohort_id: COHORT, user_id: STUDENT_ID, added_at: "2026-11-01T00:00:00Z" }, { cohort_id: OTHER, user_id: PEER, added_at: "2026-11-01T00:00:00Z" }];
    for (const s of G.db.tables.clinic_sessions!) s.cohort_ids = [COHORT, OTHER];
    await changeSeries(G.db as never, DAY1_C, { cohortIds: [COHORT] }, ADMIN_ID, NOW);
    expect(told()).toEqual([[PEER, "Cancelled: DAY 1", "DAY 1 is not for you any more from Sun, 20 Dec. Every Sunday after that is cancelled for you too."]]);
    expect(rowOf(DAY1_B).cohort_ids).toEqual([COHORT, OTHER]);
    expect(rowOf(DAY1_E).cohort_ids).toEqual([COHORT]);
  });
});
