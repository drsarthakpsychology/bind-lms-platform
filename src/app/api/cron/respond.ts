import * as Sentry from "@sentry/nextjs";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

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
