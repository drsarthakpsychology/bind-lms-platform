import "server-only";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { visitTotals, type VisitTotals } from "@/lib/db/counts";
import { keepAlive, tracked } from "@/lib/db/keep-alive";

/** One sum of everyone's page time is shared by all requests this long. */
export const VISITS_TTL_SECONDS = 60;
const DAY_MS = 86400000;
type Packed = [string, VisitTotals][];

/** Nothing came back: a failed read looks the same, so it is never shared. */
class NoTotals extends Error {
  readonly noTotals = true;
}

async function readAt(minute: number): Promise<Packed> {
  const now = (minute + 1) * VISITS_TTL_SECONDS * 1000;
  return [...(await visitTotals(createAdminClient(), new Date(now - 30 * DAY_MS).toISOString(), new Date(now - 7 * DAY_MS).toISOString()))];
}

/**
 * The minute is part of the key. A shared copy is otherwise still handed out once
 * after its time is over (fine for the board, src/lib/standing/board.ts), and here
 * that would show who was on hours ago as "on now".
 */
const shared = unstable_cache(
  async (minute: number) => {
    const rows = await tracked(readAt(minute));
    if (!rows.length) throw new NoTotals("no visit totals");
    return rows;
  },
  ["visit-totals-v1"],
  { revalidate: VISITS_TTL_SECONDS },
);

/** Page time per student over 30 days (and the last 7), at most a minute old. */
export async function loadVisitTotals(now = Date.now()): Promise<Map<string, VisitTotals>> {
  const minute = Math.floor(now / (VISITS_TTL_SECONDS * 1000));
  keepAlive();
  try {
    return new Map(await shared(minute));
  } catch (e) {
    // Just read and empty: asking again now only adds load.
    if (e && typeof e === "object" && (e as { noTotals?: unknown }).noTotals === true) return new Map();
    // The shared cache is not there (tests, scripts): read fresh.
    return new Map(await readAt(minute));
  }
}
