import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureMessage: vi.fn(), captureException: vi.fn() }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));
const drains = vi.hoisted(() => ({ cert: vi.fn(async () => ({ sent: 2, left: 0, error: null as string | null })), people: vi.fn(async () => ({ error: null as string | null, sent: 1, failed: 0, left: 0 })) }));
vi.mock("@/lib/certificates/server", () => ({ drainEmailQueue: drains.cert }));
const tasks = vi.hoisted(() => ({ run: vi.fn(async () => ({ errors: [] as string[], scanned: 1, soon: 1, due: 0, sent: 3 })) }));
vi.mock("@/lib/notify/tasks", () => ({ runTaskReminders: tasks.run }));
vi.mock("@/lib/email/personal", () => ({ sendWaitingPersonal: drains.people, ALL_WAITING: { all: true } }));

import { GET } from "./route";
import { drainAllowed } from "@/lib/email/drain-gate";

const call = (task: string) => GET(new Request(`https://x.test/api/internal/cron?task=${task}`, { headers: { authorization: "Bearer s3cret" } }));

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "s3cret");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("RESEND_API_KEY", "k");
  drains.cert.mockClear();
  drains.people.mockClear();
});

describe("internal cron tasks", () => {
  it("refuses without the secret", async () => {
    const r = await GET(new Request("https://x.test/api/internal/cron?task=keepalive"));
    expect(r.status).toBe(401);
  });

  it("keepalive really reads the database, and fails when it cannot", async () => {
    db = fakeDb({ profiles: [{ id: "u1" }] });
    expect((await call("keepalive")).status).toBe(200);
    db = fakeDb({}, { missingTables: ["profiles"] });
    expect((await call("keepalive")).status).toBe(500);
  });

  it("alumni switch-over counts the students it changed", async () => {
    db = fakeDb({ profiles: [{ id: "a", role: "student", cohort_ended_at: "2026-01-01T00:00:00Z" }, { id: "b", role: "student", cohort_ended_at: "2099-01-01T00:00:00Z" }] });
    const r = await call("alumni-transition");
    expect(await r.json()).toMatchObject({ ok: true, transitioned: 1 });
    expect(db.tables.profiles[0].role).toBe("alumni");
  });

  it("scheduled release counts the modules it released", async () => {
    db = fakeDb({ modules: [{ id: "m", state: "scheduled", release_at: "2026-01-01T00:00:00Z" }] });
    expect(await (await call("release-scheduled")).json()).toMatchObject({ released: 1 });
  });

  it("the old daily digest stub no longer writes an error row", async () => {
    db = fakeDb({ ai_usage_log: [] });
    const r = await call("send-reminders");
    expect(r.status).toBe(200);
    expect(db.tables.ai_usage_log).toHaveLength(0);
  });

  it("drains the email queues on the live site", async () => {
    db = fakeDb({});
    const r = await call("drain-email-queues");
    expect(await r.json()).toMatchObject({ ok: true, certificates: { sent: 2 }, peopleAndForms: { sent: 1 } });
    expect(drains.cert).toHaveBeenCalledTimes(1);
    expect(drains.people).toHaveBeenCalledWith(db, { all: true });
  });

  it("never drains on a preview site or without email", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    db = fakeDb({});
    expect(await (await call("drain-email-queues")).json()).toMatchObject({ skipped: "not the live site" });
    expect(drains.cert).not.toHaveBeenCalled();
    expect(drainAllowed({ VERCEL_ENV: "production" })).toEqual({ ok: false, why: "email is not set up" });
    expect(drainAllowed({ VERCEL_ENV: "development", RESEND_API_KEY: "k" }).ok).toBe(false);
  });

  it("a drain error answers 500 so the run fails and alerts", async () => {
    drains.people.mockResolvedValueOnce({ error: "Couldn't read the waiting emails.", sent: 0, failed: 0, left: 0 });
    db = fakeDb({});
    expect((await call("drain-email-queues")).status).toBe(500);
  });

  it("task-reminders runs the lecture task reminders, and a failure answers 500", async () => {
    const ok = await call("task-reminders");
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ ok: true, task: "task-reminders", sent: 3 });
    tasks.run.mockResolvedValueOnce({ errors: ["boom"], scanned: 0, soon: 0, due: 0, sent: 0 });
    expect((await call("task-reminders")).status).toBe(500);
    const r = await GET(new Request("https://x.test/api/internal/cron?task=task-reminders"));
    expect(r.status).toBe(401);
  });

  describe("job run records", () => {
    const runs = () => db.tables.job_runs ?? [];
    beforeEach(() => vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "k"));

    it("a run writes its start, end and result", async () => {
      db = fakeDb({ profiles: [{ id: "u1" }], job_runs: [] });
      expect((await call("keepalive")).status).toBe(200);
      expect(runs()).toHaveLength(1);
      expect(runs()[0]).toMatchObject({ job: "internal:keepalive", ok: true, error: null });
      expect(runs()[0].started_at).toBeTruthy();
      expect(runs()[0].finished_at).toBeTruthy();
    });
    it("a failed run is recorded as failed, with the error, and still answers 500", async () => {
      tasks.run.mockResolvedValueOnce({ errors: ["boom"], scanned: 0, soon: 0, due: 0, sent: 0 });
      db = fakeDb({ job_runs: [] });
      expect((await call("task-reminders")).status).toBe(500);
      expect(runs()[0]).toMatchObject({ job: "internal:task-reminders", ok: false, error: "boom" });
    });
    it("a crash is recorded as failed", async () => {
      tasks.run.mockRejectedValueOnce(new Error("exploded"));
      db = fakeDb({ job_runs: [] });
      expect((await call("task-reminders")).status).toBe(500);
      expect(runs()[0]).toMatchObject({ ok: false, error: "exploded" });
    });
    it("before the SQL step (no job_runs table) the job runs and answers as before", async () => {
      db = fakeDb({ profiles: [{ id: "u1" }] }, { missingTables: ["job_runs"] });
      expect((await call("keepalive")).status).toBe(200);
    });
    it("an unknown task, or a call without the secret, records nothing", async () => {
      db = fakeDb({ job_runs: [] });
      expect((await call("nope")).status).toBe(400);
      expect((await GET(new Request("https://x.test/api/internal/cron?task=keepalive"))).status).toBe(401);
      expect(runs()).toEqual([]);
    });
    it("the nightly clean-up also clears old keys, failed pushes and job records, and is quiet before their SQL step", async () => {
      const old = "2025-01-01T00:00:00Z";
      db = fakeDb({ ai_usage_log: [], provider_health: [], idempotency_keys: [{ key: "k-old", created_at: old }], push_retry: [{ id: "p-old", created_at: old }], job_runs: [{ id: "j-old", job: "monthly", started_at: old }] });
      expect((await call("prune-logs")).status).toBe(200);
      expect(db.tables.idempotency_keys).toEqual([]);
      expect(db.tables.push_retry).toEqual([]);
      expect(runs().map((r) => r.job)).toEqual(["internal:prune-logs"]);
      db = fakeDb({ ai_usage_log: [], provider_health: [] }, { missingTables: ["idempotency_keys", "push_retry", "job_runs"] });
      expect((await call("prune-logs")).status).toBe(200);
    });
  });
});
