import "server-only";
import { waitingUntil } from "@/lib/cohorts/joining";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * A student added ahead, in the app: until their first day only their own
 * details, settings and notices open (the website's layout does the same with
 * BEFORE_START). Home opens too: it is the screen that says "You start on ...".
 */
const OPEN_BEFORE_START = ["/auth", "/config", "/devices", "/home", "/me/details", "/me/photo", "/me/deletion-request", "/notifications", "/people", "/public", "/settings", "/test-mode"];

export function openBeforeStart(path: string): boolean {
  return path === "/me" || OPEN_BEFORE_START.some((p) => path === p || path.startsWith(`${p}/`));
}

/** "Has started" is remembered for a minute per person; "still waiting" never, so the first day opens on time. */
const STARTED_MS = 60_000;
const started = new Map<string, number>();
export const clearFirstDayCache = () => started.clear();

/** Their first day while it is still to come, else null. Never throws: a failed read closes nothing. */
export async function firstDayAhead(userId: string, now: number): Promise<string | null> {
  if ((started.get(userId) ?? 0) > now) return null;
  const day = await waitingUntil(createAdminClient(), userId, now).catch(() => null);
  if (!day) {
    if (started.size > 5_000) started.clear();
    started.set(userId, now + STARTED_MS);
  }
  return day;
}

/** "This opens on 5 January, your first day." */
export function beforeStartLine(day: string): string {
  return `This opens on ${new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" })}, your first day.`;
}
