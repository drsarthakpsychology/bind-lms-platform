import { NextResponse } from "next/server";
import { cronCrash, cronResponse, cronAuthorized, vercelJob } from "../respond";
import { runStandingJob } from "@/lib/leagues/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/standing: Vercel Cron, Monday and Thursday 13:30 UTC
 * (19:00 IST). On Mondays it closes last week's leagues first. Then it saves
 * points, sends each student one short standing update, snapshots ranks and
 * awards milestones. Idempotent. Needs `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // Recorded in job_runs (start, end, result, error). A failed run is told to the admins.
  return vercelJob("standing", "The weekly points job", async () => {
    try {
      // Any error inside the job answers 500 (shown as a failed run) and goes to Sentry.
      return cronResponse("standing", await runStandingJob(new Date()));
    } catch (e) {
      return cronCrash("standing", e);
    }
  });
}
