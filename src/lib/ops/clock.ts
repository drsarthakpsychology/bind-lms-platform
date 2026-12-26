import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { JOB_RUNS_TABLE, jobRunsMissing } from "@/lib/jobs/runs";

/**
 * Is the exact clock (pg_cron in the database, supabase/migrations_pending/2026_12_26_clock.sql)
 * still calling? It says "I am here" every 10 minutes, day and night, with the
 * task `clock`; the call is a row in job_runs. GitHub, the slow second clock,
 * never calls that task, so it cannot hide a database clock that stopped.
 */
export const CLOCK_JOB = "internal:clock";
/** No call for this long means it stopped. */
export const CLOCK_QUIET_MS = 30 * 60_000;

/** off: never called. late: it called before, and stopped. unknown: could not be read. */
export type ClockState = { state: "ok" | "late" | "off" | "unknown"; lastAt: string | null };

export function clockState(lastAt: string | null, now: number): ClockState {
  const at = Date.parse(lastAt ?? "");
  if (!Number.isFinite(at)) return { state: "off", lastAt: null };
  return { state: now - at > CLOCK_QUIET_MS ? "late" : "ok", lastAt };
}

/** Never throws. */
export async function loadClock(db: Pick<ReturnType<typeof createAdminClient>, "from"> = createAdminClient(), now = Date.now()): Promise<ClockState> {
  try {
    const { data, error } = await db.from(JOB_RUNS_TABLE).select("started_at").eq("job", CLOCK_JOB).order("started_at", { ascending: false }).limit(1);
    if (error) {
      if (!jobRunsMissing(error)) console.warn("clock not read:", error.code, error.message);
      return { state: "unknown", lastAt: null };
    }
    return clockState(((data ?? []) as { started_at: string }[])[0]?.started_at ?? null, now);
  } catch {
    return { state: "unknown", lastAt: null };
  }
}

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** The one line an admin reads. */
export function clockLine(c: ClockState): string {
  if (c.state === "ok") return `Reminders go out on time. Last check ${when(c.lastAt!)}.`;
  if (c.state === "late") return `The clock for reminders stopped. Last check ${when(c.lastAt!)}. Reminders can come late or not at all.`;
  if (c.state === "off") return "The exact clock for reminders is not switched on yet. Reminders can come late or not at all.";
  return "Could not check the clock for reminders. Reload the page to try again.";
}
