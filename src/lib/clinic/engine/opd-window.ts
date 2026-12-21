import "server-only";
import type { Db } from "../data";
import { isDate } from "../time";

/**
 * The cohort's OPD start and end dates: ONE source for every screen.
 *
 * The admin sets them in the OPD settings (step 1, "OPD dates"). Opening a
 * round, changing a round's dates and publishing also write them there, so
 * the settings always hold the dates the admin picked last.
 *
 * Why this exists (21 Dec 2026): a round opened from the OPD list kept its
 * dates on the round only, the settings stayed empty, and the student form
 * (which read the settings) showed no calendar. A cohort in that state still
 * reads the newest round that is not cancelled, until the admin saves dates.
 */

export type OpdWindow = { start: string | null; end: string | null; source: "settings" | "round" | null };

type RoundDates = { start_date?: string | null; end_date?: string | null; params?: { startDate?: string; endDate?: string } | null };

const day = (v: unknown): string | null => (typeof v === "string" && isDate(v.slice(0, 10)) ? v.slice(0, 10) : null);

/** Pure: the settings dates, else the round's (its changed dates first). */
export function windowOf(settings: Record<string, unknown> | null, round: RoundDates | null): OpdWindow {
  const s = { start: day(settings?.start_date), end: day(settings?.end_date) };
  if (s.start && s.end) return { ...s, source: "settings" };
  const r = round ? { start: day(round.params?.startDate) ?? day(round.start_date), end: day(round.params?.endDate) ?? day(round.end_date) } : { start: null, end: null };
  if (r.start && r.end) return { ...r, source: "round" };
  return { start: s.start ?? r.start, end: s.end ?? r.end, source: null };
}

/** True when both OPD dates are set: only then are students asked. */
export const windowSet = (w: OpdWindow) => Boolean(w.start && w.end);

/** The cohort's OPD dates. Any failure reading the rounds leaves the settings as they are. */
export async function opdWindow(db: Db, cohortId: string, settings: Record<string, unknown> | null): Promise<OpdWindow> {
  const first = windowOf(settings, null);
  if (first.source === "settings") return first;
  let round: RoundDates | null = null;
  try {
    const r = (await db.from("clinic_opd_rounds").select("*").eq("cohort_id", cohortId).neq("status", "cancelled").order("created_at", { ascending: false }).limit(1)) as { data: RoundDates[] | null; error: unknown };
    round = !r.error && Array.isArray(r.data) ? (r.data[0] ?? null) : null;
  } catch {
    round = null;
  }
  return windowOf(settings, round);
}
