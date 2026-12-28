import { NextResponse } from "next/server";
import { cronCrash, cronResponse, cronAuthorized, vercelJob } from "../respond";
import { runMonthlyJob } from "@/lib/leagues/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/monthly: Vercel Cron, once a day from the 1st to the 7th
 * (06:00 India time). Prepares the merit certificate drafts (top 3 of each
 * cohort) and gives the "First in Dec 2026" titles for the month that just
 * ended. The first Monday is always among those days: before it the month's
 * last week is not over and the job does nothing and says so; the days after
 * it only finish a run that failed. Safe to run any number of times.
 * Needs `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Recorded in job_runs (start, end, result, error). A failed run is told to the admins.
  return vercelJob("monthly", "The monthly certificates job", async () => {
    try {
      // Any error inside the job answers 500 (shown as a failed run) and goes to Sentry.
      return cronResponse("monthly", await runMonthlyJob(new Date()));
    } catch (e) {
      return cronCrash("monthly", e);
    }
  });
}
