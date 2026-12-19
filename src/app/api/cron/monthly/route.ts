import { NextResponse } from "next/server";
import { trackJob } from "@/lib/jobs/runs";
import { cronCrash, cronResponse, cronAuthorized } from "../respond";
import { runMonthlyJob } from "@/lib/leagues/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/monthly: Vercel Cron on the 1st of each month. Issues the
 * monthly merit certificates (top 3 of each cohort) and the champion titles
 * ("Cortex Champion · Nov 2026") for the month that just ended. Idempotent.
 * Needs `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Recorded in job_runs (start, end, result, error).
  return trackJob("monthly", async () => {
    try {
      // Any error inside the job answers 500 (shown as a failed run) and goes to Sentry.
      return cronResponse("monthly", await runMonthlyJob(new Date()));
    } catch (e) {
      return cronCrash("monthly", e);
    }
  });
}
