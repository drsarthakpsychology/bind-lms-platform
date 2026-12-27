import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The exact clock (supabase/migrations_pending/2026_12_26_clock.sql) and GitHub
 * call the same tasks. The real tasks run here, over one small world:
 *   - the first exact run after hours or days of silence sends nothing old;
 *   - what is due now goes out once, also when both clocks call at the same moment.
 */
const h = vi.hoisted(() => ({ pushed: [] as { user_id: string; title: string }[], posted: [] as unknown[], emails: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/app-api/push", () => {
  const keep = (rows: { user_id: string; title: string }[]) => (h.pushed.push(...rows), rows.length);
  return { queuePush: (rows: never[]) => void keep(rows), sendPush: async (rows: never[]) => keep(rows) };
});
vi.mock("@/lib/app-api/push-expo", () => ({ CHUNK: 100, postBatch: async (m: unknown[]) => (h.posted.push(...m), { state: "taken", accepted: m.length, tickets: [], dead: [], again: [], refused: {} }) }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids, currentTestScope: async () => null }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => new Set<string>(), loadRemovedIds: async () => new Set<string>() }));
vi.mock("@/lib/email/personal", () => ({ sendPersonalEmails: async (_db: unknown, t: { email: string }[]) => ((h.emails += t.length), { error: null, byEmail: t.map((x) => ({ email: x.email, outcome: "sent" })) }) }));
vi.mock("@/lib/course/content-access", () => ({ mayOpenCourseContent: vi.fn() }));
let db: TestDb;
// Below src/lib/supabase/server.ts on purpose: a stand-in that many tasks import at the same moment can come back as the real file.
vi.mock("@supabase/ssr", () => ({ createServerClient: () => Object.assign(db, { auth: { admin: { createUser: async () => ({ data: { user: null }, error: null }) } } }) }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { instant } from "@/lib/clinic/time";
import { GET } from "./route";

const DAY = "2026-12-28";
const YESTERDAY = "2026-12-27";
const C = "c1";
const STUDENTS = Array.from({ length: 30 }, (_, i) => `u${i + 1}`);
const TIMERS = ["start-reminders", "clinic-reminders", "opd-plan", "task-reminders", "opd-emails", "release-scheduled"];

const iso = (date: string, time: string) => new Date(instant(date, time)).toISOString();
const session = (id: string, date: string, start: string, end: string, kind = "class") => ({
  id, cohort_ids: [C], slot_id: null, date, start_time: `${start}:00`, end_time: `${end}:00`, kind, title: kind === "class" ? "Class" : "OPD evening", place: "Clinic", online_link: null, compulsory: true, status: "scheduled", origin: "timetable", note: null, moved_from: null,
  tracking_started_at: null, tracking_started_by: null, tracking_stopped_at: null, tracking_stopped_by: null,
});
const event = (id: string, user: string, from: string | null, to: string | null, at: string) => ({ id, cohort_id: C, user_id: user, entity: "assignment", action: from && to ? "moved" : to ? "added" : "removed", code: null, from_date: from, from_batch: from ? "evening" : null, to_date: to, to_batch: to ? "evening" : null, created_at: at, notified_at: null, notification_key: null, channels: [] });

/** Everything a silent clock left behind. Nothing in it is about now (3:07 pm). */
function world(): TestDb {
  return makeTestDb(
    {
      cohorts: [{ id: C, name: "Batch 2", created_at: "2026-10-01" }],
      cohort_members: STUDENTS.map((user_id) => ({ cohort_id: C, user_id, added_at: "2026-10-02T00:00:00Z" })),
      profiles: [...STUDENTS.map((id) => ({ id, name: id, email: `${id}@x.co`, role: "student", scope: "full", status: "active", is_test: false })), { id: "boss", name: "Boss", email: "b@x.co", role: "admin", status: "active", is_test: false }],
      // Yesterday's class and OPD, this morning's class: over, nobody was reminded of any of them.
      clinic_sessions: [session("y-class", YESTERDAY, "10:00", "13:00"), session("y-opd", YESTERDAY, "17:00", "20:00", "opd_evening"), session("t-class", DAY, "10:00", "13:00")],
      clinic_opd_assignments: STUDENTS.map((u) => ({ id: `a-${u}`, cohort_id: C, user_id: u, date: YESTERDAY, batch: "evening", state: "published", source: "new", published_at: "x" })),
      // Scanned in yesterday and this morning, never out.
      clinic_attendance: STUDENTS.flatMap((u) => [{ id: `y-${u}`, session_id: "y-class", user_id: u, in_at: iso(YESTERDAY, "10:00"), out_at: null }, { id: `t-${u}`, session_id: "t-class", user_id: u, in_at: iso(DAY, "10:00"), out_at: null }]),
      clinic_leave_allowances: STUDENTS.map((u) => ({ user_id: u, cohort_id: C, allowance: 4 })),
      // Old OPD changes nobody was told: every day in them is over.
      clinic_opd_settings: [{ cohort_id: C, engine_mode: "auto", auto_topups: false, weekly_run_day: 0, weekly_run_time: "18:00", last_weekly_on: YESTERDAY, dirty_at: null, dirty_reasons: [], plan_version: 1 }],
      clinic_opd_events: STUDENTS.flatMap((u) => [event(`e1-${u}`, u, null, YESTERDAY, iso("2026-12-22", "12:00")), event(`e2-${u}`, u, "2026-12-24", "2026-12-26", iso("2026-12-23", "12:00")), event(`e3-${u}`, u, "2026-12-25", null, iso("2026-12-23", "13:00"))]),
      // A published schedule whose days are all over, still held.
      clinic_opd_rounds: [
        { id: "r-old", cohort_id: C, status: "published", notified_at: null, published_at: iso("2026-12-10", "12:00"), published_by: null, undo: { held: true }, plan: { v: 1, teams: [{ key: "t", leadId: null, members: STUDENTS }], people: STUDENTS.map((userId) => ({ userId })), visits: STUDENTS.map((userId) => ({ userId, date: "2026-12-20", batch: "evening", teamKey: "t", guest: false })) } },
        { id: "r-closed", cohort_id: C, status: "collecting", prefs_close_at: iso(YESTERDAY, "21:00"), last_day_sent_at: null },
      ],
      // Lecture tasks due last week, yesterday, and two hours ago.
      lessons: ["l1", "l2", "l3", "l4"].map((id) => ({ id, course_id: "k", title: id, status: "unlocked" })),
      courses: [{ id: "k", is_published: true }],
      assignments: [["t1", "l1", iso("2026-12-20", "12:00")], ["t2", "l2", iso(YESTERDAY, "23:59")], ["t3", "l3", iso(DAY, "13:00")]].map(([id, lesson_id, due_at]) => ({ id, lesson_id, due_at, is_published: true, is_required: true })),
      lesson_cohorts: ["l1", "l2", "l3", "l4"].map((lesson_id) => ({ lesson_id, cohort_id: C })),
      // Calls that are over.
      call_bookings: [{ id: "call-old", user_id: "u1", starts_at: iso(DAY, "11:00"), ends_at: iso(DAY, "11:15"), topic: "study", reason: "x", phone: "1", status: "booked", reminded_at: null }],
      // Study reminders chosen for the early morning.
      app_notification_prefs: STUDENTS.map((user_id) => ({ user_id, study_reminder_time: "07:00", push: true, messages: true, study_reminder: true, study_from_server: true })),
      // Phone notices that failed: a class reminder 20 minutes old, a message 5 hours old.
      push_retry: [["p1", "reminders", iso(DAY, "14:47")], ["p2", "messages", iso(DAY, "10:00")]].map(([id, kind, at]) => ({ id, kind, status: "waiting", attempts: 0, messages: [{ to: "tok", title: "Class in 30 minutes", body: "" }], users: { tok: "u1" }, created_at: at, next_at: at })),
      app_devices: [],
      notifications: [],
      app_reminder_log: [],
      job_runs: [],
    },
    [],
  );
}

const call = async (task: string) => {
  const r = await GET(new Request(`https://x.test/api/internal/cron?task=${task}`, { headers: { authorization: "Bearer s3cret" } }));
  const body = await r.json();
  expect(body, `${task} ${JSON.stringify(body)}`).toMatchObject({ ok: true, task });
  return body as Record<string, unknown>;
};
const bell = () => (db.tables.notifications as { user_id: string; title: string }[]).map((n) => `${n.user_id}: ${n.title}`);
const at = (time: string) => vi.setSystemTime(instant(DAY, time));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubEnv("CRON_SECRET", "s3cret");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "k");
  Object.assign(h, { pushed: [], posted: [], emails: 0 });
  db = world();
  at("15:07");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("the first exact run after a long silence", () => {
  it("sends no old message to anybody: no bell, no phone notice, no email", async () => {
    // This day is a Monday: the admin's one line of the week is not old, and comes once however often the clock calls.
    const weekly = ["boss: Everything is fine"];
    for (const t of TIMERS) await call(t);
    expect(bell()).toEqual(weekly);
    expect(h.pushed.map((p) => p.user_id)).toEqual(["boss"]);
    expect(h.posted).toEqual([]);
    expect(h.emails).toBe(0);
    // The old things are put away, so a later run does not bring them back either.
    expect((db.tables.clinic_opd_events as { notified_at: string | null }[]).every((e) => e.notified_at)).toBe(true);
    expect((db.tables.push_retry as { status: string }[]).map((r) => r.status)).toEqual(["gave_up", "gave_up"]);
    at("15:17");
    for (const t of TIMERS) await call(t);
    expect(bell()).toEqual(weekly);
  });
});

describe("both clocks call at the same moment", () => {
  /** Now there is something real: a class in 30 minutes, a class that began, a task due, a call soon, a moved OPD day. */
  const live = () => {
    db.tables.clinic_sessions!.push(session("now-class", DAY, "15:05", "16:00"), session("soon-class", DAY, "15:35", "17:00"));
    db.tables.assignments!.push({ id: "t4", lesson_id: "l4", due_at: iso(DAY, "15:00"), is_published: true, is_required: true });
    db.tables.call_bookings!.push({ id: "call-soon", user_id: "u1", starts_at: iso(DAY, "15:30"), ends_at: iso(DAY, "15:45"), topic: "study", reason: "x", phone: "1", status: "booked", reminded_at: null });
    db.tables.clinic_opd_events!.push(event("new", "u2", DAY, "2027-01-04", iso(DAY, "14:00")));
    (db.tables.clinic_opd_rounds![1] as Record<string, unknown>).prefs_close_at = iso(DAY, "21:00");
  };

  it("each notice reaches each person once, on the bell and on the phone", async () => {
    live();
    await Promise.all([...TIMERS, ...TIMERS, ...TIMERS].map(call));
    at("15:12");
    await Promise.all([...TIMERS, ...TIMERS].map(call));
    const lines = bell();
    expect(new Set(lines).size).toBe(lines.length);
    const count = (s: string) => lines.filter((l) => l.includes(s)).length;
    expect(count("Class in 30 minutes")).toBe(30);
    expect(count("Your task for l4 is due now")).toBe(30);
    expect(count("Last day for your OPD preference")).toBe(30);
    expect(lines).toContain("boss: Session started. Attendance is not being tracked yet.");
    expect(lines.filter((l) => l.startsWith("u2:") && l.includes("OPD day"))).toHaveLength(1);
    expect(lines).toContain("u1: Your call is soon");
    const phone = h.pushed.map((p) => `${p.user_id}: ${p.title}`);
    expect(phone.sort()).toEqual([...lines].sort());
  });
});

describe("the clock's own sign of life", () => {
  it("is only a row in job_runs", async () => {
    await call("clock");
    expect(db.tables.job_runs).toMatchObject([{ job: "internal:clock", ok: true }]);
    expect(bell()).toEqual([]);
  });
});
