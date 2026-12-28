import { NextResponse } from "next/server";
import { runDoubtFollowups } from "./followup";
import { cronResponse, cronAuthorized, vercelJob } from "../respond";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Daily (vercel.json "crons"): give recent doubt answers their in-app notice,
 * and send the ONE follow-up email for notices still unopened after 48 hours.
 * Vercel Cron calls this with `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // A crash inside the sweep answers 500 (a failed run) and goes to Sentry.
  // Recorded in job_runs (start, end, result, error). A failed run is told to the admins. A throw is recorded, then passed on as before.
  return vercelJob("doubt-followup", "The reminder about answered doubts", async () => cronResponse("doubt-followup", await runDoubtFollowups()));
}
