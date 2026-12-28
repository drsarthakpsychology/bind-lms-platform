import * as Sentry from "@sentry/nextjs";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { trackJob } from "@/lib/jobs/runs";

/**
 * True when the request carries `Authorization: Bearer $CRON_SECRET`.
 * Fails closed with no secret set. Compared in constant time (both sides
 * hashed to the same length first), so the answer time says nothing about
 * how much of a guess was right.
 */
export function cronAuthorized(authorization: string | null, secret: string | undefined = process.env.CRON_SECRET): boolean {
  if (!secret) return false;
  const want = createHash("sha256").update(`Bearer ${secret}`).digest();
  const got = createHash("sha256").update(authorization ?? "").digest();
  return timingSafeEqual(want, got);
}

/**
 * How every scheduled job answers. Any error inside the job makes it answer
 * HTTP 500 (so the scheduler, GitHub and Vercel show the run as failed) and
 * is sent to Sentry; a clean run answers 200. Never hides a failure behind
 * `ok: false` with a 200.
 */
export function cronStatus(errors: readonly string[] | null | undefined): 200 | 500 {
  return errors && errors.length ? 500 : 200;
}

export function cronResponse(task: string, body: Record<string, unknown> & { errors?: readonly string[] | null }): NextResponse {
  const errors = body.errors ?? [];
  const status = cronStatus(errors);
  if (status === 500) {
    try {
      Sentry.captureMessage(`cron ${task} failed: ${errors.slice(0, 5).join(" | ")}`, { level: "error", tags: { cron: task }, extra: { errors: errors.slice(0, 20) } });
    } catch {
      /* reporting must never break the answer */
    }
  }
  return NextResponse.json({ ok: status === 200, task, ...body }, { status });
}

/** A job that threw: 500 and Sentry. */
export function cronCrash(task: string, e: unknown): NextResponse {
  try {
    Sentry.captureException(e, { tags: { cron: task } });
  } catch {
    /* ignore */
  }
  return NextResponse.json({ ok: false, task, error: e instanceof Error ? e.message : "failed" }, { status: 500 });
}

/**
 * A job that Vercel starts: recorded in job_runs, and when it fails the admins
 * get a notice. Jobs from GitHub have their own alarm (_failure-alert.yml);
 * without this nobody would hear of these. The notice never changes the answer.
 */
export async function vercelJob(job: string, name: string, run: () => Promise<Response>): Promise<Response> {
  const tell = async () => {
    try {
      const { reportJobFailed } = await import("@/lib/ops/alerts");
      const r = await reportJobFailed(`${name} did not finish.`);
      if (r.error) console.error("job notice not sent:", job, r.error);
    } catch (e) {
      console.error("job notice not sent:", job, e instanceof Error ? e.message : e);
    }
  };
  try {
    const res = await trackJob(job, run);
    if (res.status >= 400) await tell();
    return res;
  } catch (e) {
    await tell();
    throw e;
  }
}
