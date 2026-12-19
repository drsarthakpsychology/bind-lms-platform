import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));

import { JOB_RUNS_LATEST, JOB_RUNS_TABLE, loadJobRuns, pruneJobRuns, trackJob } from "./runs";

let db: TestDb;
let clock: number;
const T0 = Date.parse("2026-12-19T19:00:00Z");
const opts = () => ({ db: db as never, now: () => clock });
const runs = () => db.tables[JOB_RUNS_TABLE];
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => {
  clock = T0;
  db = makeTestDb({ [JOB_RUNS_TABLE]: [], [JOB_RUNS_LATEST]: [] });
});

describe("trackJob", () => {
  it("writes the start, then the end with the result, and passes the answer on unchanged", async () => {
    const res = await trackJob(
      "standing",
      async () => {
        expect(runs()).toHaveLength(1);
        expect(runs()[0]).toMatchObject({ job: "standing", started_at: new Date(T0).toISOString() });
        expect(runs()[0].finished_at).toBeUndefined();
        clock += 4000;
        return json({ ok: true, task: "standing", sent: 12 });
      },
      opts(),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, task: "standing", sent: 12 });
    expect(runs()[0]).toMatchObject({ ok: true, error: null, finished_at: new Date(T0 + 4000).toISOString() });
    expect(String(runs()[0].summary)).toContain('"sent":12');
  });
  it("a job that answers 500 is recorded as failed, with its errors", async () => {
    const res = await trackJob("monthly", async () => json({ ok: false, errors: ["read ran out of time", "x"] }, 500), opts());
    expect(res.status).toBe(500);
    expect(runs()[0]).toMatchObject({ ok: false, error: "read ran out of time | x" });
  });
  it("a job that throws is recorded as failed, and the throw is passed on", async () => {
    await expect(trackJob("doubt-followup", async () => { throw new Error("boom"); }, opts())).rejects.toThrow("boom");
    expect(runs()[0]).toMatchObject({ job: "doubt-followup", ok: false, error: "boom" });
    expect(runs()[0].finished_at).toBeTruthy();
  });
  it("before the SQL step (no table), or with no database: the job runs and answers as before", async () => {
    db = makeTestDb({}, [JOB_RUNS_TABLE]);
    expect((await trackJob("standing", async () => json({ ok: true }), opts())).status).toBe(200);
    expect((await trackJob("standing", async () => json({ ok: true }), { db: null })).status).toBe(200);
  });
  it("a record that cannot be written never fails the job", async () => {
    const broken = { from: () => { throw new Error("db down"); } };
    expect((await trackJob("standing", async () => json({ ok: true }), { db: broken as never })).status).toBe(200);
  });
});

describe("loadJobRuns (for an admin page)", () => {
  it("gives the newest run of each job and the latest failures", async () => {
    db.tables[JOB_RUNS_LATEST].push({ job: "standing", started_at: "2026-12-17T13:30:00Z", finished_at: "2026-12-17T13:30:09Z", ok: true, summary: "{}", error: null }, { job: "monthly", started_at: "2026-12-01T00:30:00Z", finished_at: null, ok: null, summary: null, error: null });
    runs().push({ job: "standing", started_at: "2026-12-14T13:30:00Z", finished_at: "2026-12-14T13:30:02Z", ok: false, error: "timeout" }, { job: "standing", started_at: "2026-12-17T13:30:00Z", ok: true });
    const r = await loadJobRuns({ db: db as never });
    expect(r.ready).toBe(true);
    expect(r.jobs).toEqual([
      { job: "monthly", startedAt: "2026-12-01T00:30:00Z", finishedAt: null, ok: null, summary: null, error: null },
      { job: "standing", startedAt: "2026-12-17T13:30:00Z", finishedAt: "2026-12-17T13:30:09Z", ok: true, summary: "{}", error: null },
    ]);
    expect(r.failures).toEqual([{ job: "standing", startedAt: "2026-12-14T13:30:00Z", finishedAt: "2026-12-14T13:30:02Z", error: "timeout" }]);
  });
  it("not ready before the SQL step", async () => {
    expect(await loadJobRuns({ db: makeTestDb({}, [JOB_RUNS_TABLE, JOB_RUNS_LATEST]) as never })).toEqual({ ready: false, jobs: [], failures: [] });
    expect(await loadJobRuns({ db: null })).toEqual({ ready: false, jobs: [], failures: [] });
  });
});

describe("pruneJobRuns", () => {
  it("keeps 14 days of the every-few-minutes jobs and over a year of the rest", async () => {
    const days = (n: number) => new Date(T0 - n * 86_400_000).toISOString();
    runs().push({ id: "a", job: "internal:clinic-reminders", started_at: days(20) }, { id: "b", job: "internal:clinic-reminders", started_at: days(2) }, { id: "c", job: "monthly", started_at: days(40) }, { id: "d", job: "monthly", started_at: days(500) });
    expect(await pruneJobRuns(db as never, T0)).toEqual({ ready: true });
    expect(runs().map((r) => r.id)).toEqual(["b", "c"]);
    expect(await pruneJobRuns(makeTestDb({}, [JOB_RUNS_TABLE]) as never, T0)).toEqual({ ready: false });
  });
});
