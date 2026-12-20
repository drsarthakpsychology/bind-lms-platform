import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const pushed = vi.hoisted(() => ({ calls: [] as { rows: { user_id: string; title: string }[]; kind: string; extra?: Record<string, unknown> }[] }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: (rows: { user_id: string; title: string }[], kind: string, extra?: Record<string, unknown>) => void pushed.calls.push({ rows, kind, extra }) }));
vi.mock("@/lib/auth/roster", () => ({ logEmailSend: vi.fn(), sendResendEmail: vi.fn() }));
vi.mock("@/lib/email/pace", () => ({ isQuotaStop: () => false }));
vi.mock("@/lib/app-url", () => ({ appUrl: () => "https://x.test" }));
vi.mock("@/lib/email/suppress", () => ({ SKIPPED_BOUNCED: "bounced", isSuppressed: () => false, suppressedAddresses: async () => new Set() }));
vi.mock("@/lib/certificates/email-plan", () => ({ dailyEmailLimit: () => 0 }));
vi.mock("@/lib/certificates/server", () => ({ emailsSentToday: async () => 0 }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
let db: TestDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { sendNotifications } from "@/lib/notify/send";
import { instant } from "./time";
import { runStartReminders } from "./start-reminder-run";

const DAY = "2026-12-14";
const OWNER = "u-owner";
const OTHER = "u-admin2";
const VIEW = "u-view";
const BLOCKED = "u-blocked-admin";
const at = (t: string) => instant(DAY, t);

const session = (over: Record<string, unknown>) => ({
  id: "s1",
  cohort_ids: ["c1"],
  slot_id: null,
  date: DAY,
  start_time: "10:00:00",
  end_time: "13:00:00",
  kind: "class",
  title: "Case formulation",
  place: null,
  online_link: null,
  compulsory: true,
  status: "scheduled",
  origin: "one_off",
  note: null,
  moved_from: null,
  tracking_started_at: null,
  tracking_started_by: null,
  tracking_stopped_at: null,
  tracking_stopped_by: null,
  ...over,
});

function seed(sessions: Record<string, unknown>[] = [session({})]): TestDb {
  return makeTestDb({
    cohorts: [
      { id: "c1", name: "Cohort 2" },
      { id: "c-test", name: "Test mode ABCD1234", is_test: true },
      { id: "c-ended", name: "Cohort 1", status: "ended", completed_at: "2026-12-01T00:00:00Z" },
    ],
    profiles: [
      { id: OWNER, role: "admin", status: "active", email: "o@x.test", name: "Owner" },
      { id: OTHER, role: "admin", status: "active", email: "a@x.test", name: "Admin" },
      { id: VIEW, role: "view_admin", status: "active", email: "v@x.test", name: "Viewer" },
      { id: BLOCKED, role: "admin", status: "blocked", email: "b@x.test", name: "Gone" },
      { id: "u-student", role: "student", status: "active", email: "s@x.test", name: "Student" },
    ],
    clinic_sessions: sessions,
    notifications: [],
  });
}

const run = (time: string) => runStartReminders({ db, now: at(time), notify: sendNotifications });
const notices = () => (db.tables.notifications as { user_id: string; title: string; body_html: string; batch_id: string }[]).map((n) => `${n.user_id}: ${n.title}`).sort();

beforeEach(() => {
  pushed.calls.length = 0;
  db = seed();
});

describe("the start reminder run", () => {
  it("sends nothing before the planned start", async () => {
    const r = await run("09:59");
    expect(r).toMatchObject({ ok: true, due: 0, sent: 0 });
    expect(notices()).toEqual([]);
  });

  it("at the start, tells every Super Admin once, bell and phone, and nobody else", async () => {
    const r = await run("10:00");
    expect(r).toMatchObject({ ok: true, due: 1, sent: 2, errors: [] });
    expect(notices()).toEqual([`${OTHER}: Session started. Attendance is not being tracked yet.`, `${OWNER}: Session started. Attendance is not being tracked yet.`]);
    const n = db.tables.notifications[0] as { body_html: string; href: string; id: string; type: string };
    expect(n.body_html).toContain('href="/admin/clinic/session/s1"');
    expect(n.href).toBe(`/notifications/${n.id}`);
    expect(pushed.calls).toHaveLength(1);
    expect(pushed.calls[0]?.extra).toEqual({ admin: "session_not_tracked", id: "s1" });
    expect(pushed.calls[0]?.rows.map((x) => x.user_id).sort()).toEqual([OTHER, OWNER]);
  });

  it("running again, or two runs close together, sends nothing twice", async () => {
    await run("10:00");
    const again = await run("10:05");
    expect(again.sent).toBe(0);
    await Promise.all([run("10:06"), run("10:07")]).catch(() => undefined);
    expect(db.tables.notifications).toHaveLength(2);
    expect(pushed.calls).toHaveLength(1);
  });

  it("15 minutes later, one more, and then never again", async () => {
    await run("10:00");
    const second = await run("10:15");
    expect(second.sent).toBe(2);
    expect(notices().filter((x) => x.includes("still not being tracked"))).toHaveLength(2);
    expect(db.tables.notifications).toHaveLength(4);
    for (const t of ["10:20", "10:45", "11:30", "12:55"]) await run(t);
    expect(db.tables.notifications).toHaveLength(4);
  });

  it("nothing after the session ends", async () => {
    await run("13:00");
    await run("14:00");
    expect(db.tables.notifications).toHaveLength(0);
  });

  it("started by an admin before the first run: nothing; between the two: no second", async () => {
    db = seed([session({ tracking_started_at: "2026-12-14T04:31:00Z" })]);
    await run("10:05");
    expect(db.tables.notifications).toHaveLength(0);
    db = seed();
    await run("10:05");
    expect(db.tables.notifications).toHaveLength(2);
    (db.tables.clinic_sessions[0] as { tracking_started_at: string }).tracking_started_at = "2026-12-14T04:40:00Z";
    await run("10:20");
    expect(db.tables.notifications).toHaveLength(2);
  });

  it("before the attendance database step (no tracking columns) nothing is sent", async () => {
    const row = session({}) as Record<string, unknown>;
    for (const k of ["tracking_started_at", "tracking_started_by", "tracking_stopped_at", "tracking_stopped_by"]) delete row[k];
    db = seed([row]);
    const r = await run("10:30");
    expect(r).toMatchObject({ ok: true, sent: 0, due: 0 });
    expect(db.tables.notifications).toHaveLength(0);
  });

  it("a cancelled session, another day's session and a test cohort's session send nothing", async () => {
    db = seed([session({ id: "a", status: "cancelled" }), session({ id: "b", date: "2026-12-13" }), session({ id: "c", cohort_ids: ["c-test"] })]);
    await run("10:30");
    expect(db.tables.notifications).toHaveLength(0);
  });

  it("a session only for an ended batch tells nobody", async () => {
    db = seed([session({ id: "e", cohort_ids: ["c-ended"] })]);
    await run("10:30");
    expect(db.tables.notifications).toHaveLength(0);
  });

  it("two sessions, each tells its own story once", async () => {
    db = seed([session({ id: "s1" }), session({ id: "s2", title: "OPD", start_time: "10:05:00", end_time: "12:00:00" })]);
    await run("10:06");
    expect(db.tables.notifications).toHaveLength(4);
    expect(pushed.calls.map((c) => c.extra?.id).sort()).toEqual(["s1", "s2"]);
  });

  it("nothing is sent while there is no Super Admin, and nothing breaks", async () => {
    (db.tables.profiles as { role: string }[]).forEach((p) => (p.role = p.role === "admin" ? "view_admin" : p.role));
    const r = await run("10:30");
    expect(r).toMatchObject({ ok: true, sent: 0 });
  });

  it("a failed send is reported, and the next run tries it again", async () => {
    const bad = vi.fn(async () => ({ error: "boom", created: 0, emailed: 0, emailFailed: 0, batchId: null }));
    const r = await runStartReminders({ db, now: at("10:02"), notify: bad });
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toContain("boom");
    expect((await run("10:07")).sent).toBe(2);
  });
});
