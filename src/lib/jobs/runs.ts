import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * A record of every scheduled job run: when it started, when it ended,
 * whether it worked, and what it said. So the owner can see that the nightly
 * jobs ran, and which one failed.
 *
 *   return trackJob("standing", () => runTheJobAndAnswer());
 *
 * Tables: public.job_runs and the view public.job_runs_latest
 * (supabase/migrations_pending/2026_12_19_idempotency_and_job_runs.sql).
 * Before that step nothing is recorded and the job runs as before. Recording
 * never changes the job's answer and never makes it fail.
 */
export const JOB_RUNS_TABLE = "job_runs";
export const JOB_RUNS_LATEST = "job_runs_latest";
/** Jobs that run every few minutes: their history is kept for 14 days, the rest for 400. */
export const FREQUENT_JOBS = ["internal:clinic-reminders", "internal:task-reminders", "internal:start-reminders", "internal:keepalive", "internal:push-receipts", "internal:apk-sync", "internal:opd-plan", "internal:clock"] as const;
const JOB_RE = /^[a-z0-9:_-]{1,60}$/;
const MAX_TEXT = 2000;

type Db = ReturnType<typeof createAdminClient>;
type DbError = { code?: string; message?: string } | null | undefined;

function admin(): Db | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

export function jobRunsMissing(e: DbError): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || (/job_runs/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? ""));
}

async function start(db: Db | null, job: string, at: string): Promise<string | null> {
  if (!db) return null;
  try {
    const { data, error } = await db.from(JOB_RUNS_TABLE).insert({ job, started_at: at }).select("id").single();
    if (error) {
      if (!jobRunsMissing(error)) console.warn("job run not recorded:", error.code, error.message);
      return null;
    }
    return String((data as { id: string }).id);
  } catch {
    return null;
  }
}

async function finish(db: Db | null, id: string | null, values: { ok: boolean; summary: string | null; error: string | null }, at: string): Promise<void> {
  if (!db || !id) return;
  try {
    const { error } = await db.from(JOB_RUNS_TABLE).update({ finished_at: at, ok: values.ok, summary: values.summary?.slice(0, MAX_TEXT) ?? null, error: values.error?.slice(0, MAX_TEXT) ?? null }).eq("id", id);
    if (error) console.warn("job run end not recorded:", error.code, error.message);
  } catch {
    /* the record must never break the job */
  }
}

/** The error text of a cron answer: `errors: [...]` or `error: "..."`. */
function errorOf(text: string): string | null {
  try {
    const j = JSON.parse(text) as { error?: unknown; errors?: unknown };
    if (Array.isArray(j.errors) && j.errors.length) return j.errors.map(String).join(" | ");
    if (typeof j.error === "string" && j.error) return j.error;
  } catch {
    /* not JSON */
  }
  return null;
}

/**
 * Run a job and record it. The job's own answer (or its throw) is passed on
 * unchanged. A run counts as failed when it answers 400 or above, or throws.
 */
export async function trackJob(job: string, run: () => Promise<Response>, opts: { db?: Db | null; now?: () => number } = {}): Promise<Response> {
  if (!JOB_RE.test(job)) return run();
  const db = opts.db === undefined ? admin() : opts.db;
  const now = opts.now ?? Date.now;
  const id = await start(db, job, new Date(now()).toISOString());
  let res: Response;
  try {
    res = await run();
  } catch (e) {
    await finish(db, id, { ok: false, summary: null, error: e instanceof Error ? e.message : String(e) }, new Date(now()).toISOString());
    throw e;
  }
  if (id) {
    const text = await res.clone().text().catch(() => "");
    const ok = res.status < 400;
    await finish(db, id, { ok, summary: text || null, error: ok ? null : (errorOf(text) ?? `HTTP ${res.status}`) }, new Date(now()).toISOString());
  }
  return res;
}

export type JobState = {
  job: string;
  /** The newest run. */
  startedAt: string;
  finishedAt: string | null;
  /** True or false once it ended; null while it runs (or when it was cut off and never ended). */
  ok: boolean | null;
  summary: string | null;
  error: string | null;
};
export type JobFailure = { job: string; startedAt: string; finishedAt: string | null; error: string | null };
export type JobRunsReport = { ready: boolean; jobs: JobState[]; failures: JobFailure[] };

/**
 * For an admin page: the newest run of every job, and the latest failed runs.
 * `ready: false` before the database step. Never throws.
 */
export async function loadJobRuns(opts: { db?: Db | null; failures?: number } = {}): Promise<JobRunsReport> {
  const empty: JobRunsReport = { ready: false, jobs: [], failures: [] };
  const db = opts.db === undefined ? admin() : opts.db;
  if (!db) return empty;
  try {
    const [latest, failed] = await Promise.all([
      db.from(JOB_RUNS_LATEST).select("job, started_at, finished_at, ok, summary, error").order("job", { ascending: true }).limit(200),
      db.from(JOB_RUNS_TABLE).select("job, started_at, finished_at, error").eq("ok", false).order("started_at", { ascending: false }).limit(opts.failures ?? 20),
    ]);
    if (latest.error || failed.error) return empty;
    type R = { job: string; started_at: string; finished_at: string | null; ok: boolean | null; summary: string | null; error: string | null };
    return {
      ready: true,
      jobs: ((latest.data ?? []) as R[]).map((r) => ({ job: r.job, startedAt: r.started_at, finishedAt: r.finished_at ?? null, ok: r.ok ?? null, summary: r.summary ?? null, error: r.error ?? null })),
      failures: ((failed.data ?? []) as R[]).map((r) => ({ job: r.job, startedAt: r.started_at, finishedAt: r.finished_at ?? null, error: r.error ?? null })),
    };
  } catch {
    return empty;
  }
}

/** Housekeeping: 14 days for the every-few-minutes jobs, 400 days for the rest. Never throws. */
export async function pruneJobRuns(db: Db | null = admin(), now = Date.now()): Promise<{ ready: boolean; error?: string }> {
  if (!db) return { ready: false };
  try {
    const a = await db.from(JOB_RUNS_TABLE).delete().in("job", [...FREQUENT_JOBS]).lt("started_at", new Date(now - 14 * 86_400_000).toISOString());
    if (a.error) return jobRunsMissing(a.error) ? { ready: false } : { ready: true, error: a.error.message };
    const b = await db.from(JOB_RUNS_TABLE).delete().lt("started_at", new Date(now - 400 * 86_400_000).toISOString());
    return b.error ? { ready: true, error: b.error.message } : { ready: true };
  } catch (e) {
    return { ready: true, error: e instanceof Error ? e.message : "failed" };
  }
}
