/**
 * The OPD list answers as round preferences (owner, 20 Dec 2026): students
 * answer once, on the OPD list pop-up or OPD page (morning or evening, days
 * they cannot come, stretches away). The schedule (step 4) is made from those
 * answers; a round's own answers, where a student has one, still win.
 *
 * Pure: the caller reads the rows. No database here.
 */
import type { ClinicTimePref } from "@/lib/app-api/contract";
import { addDays, weekday } from "./time";

export type ListStudentRow = { user_id: string; shift: "morning" | "evening" | "both" | null; on_list?: boolean | null; status?: string | null; updated_at?: string | null };
export type ListAwayRow = { user_id: string; date: string; kind: string };
export type ListRangeRow = { user_id: string; from_date: string; to_date: string; status: string };

export type ListPref = { user_id: string; time_pref: ClinicTimePref; weekdays: number[]; unavailable: string[]; submitted_at: string | null };

/** The list is in use once any student is on it or taken off it. */
export const listInUse = (rows: readonly Pick<ListStudentRow, "on_list">[]) => rows.some((r) => r.on_list === true || r.on_list === false);

/** Who takes part by the list: null when the cohort has no list (everyone), else the ticked students. */
export function listTaking(rows: readonly ListStudentRow[]): Set<string> | null {
  if (!listInUse(rows)) return null;
  return new Set(rows.filter((r) => r.on_list === true && (r.status ?? "active") !== "withdrawn").map((r) => r.user_id));
}

/** shift "both" is "either" in a round. */
export const timePrefOf = (shift: ListStudentRow["shift"]): ClinicTimePref | null => (shift === "both" ? "either" : shift === "morning" || shift === "evening" ? shift : null);

/**
 * One answer per student who picked a time of day: single dates away (not
 * admin blocks) plus every Monday to Saturday date of a stretch that is
 * approved or waiting, within [from, to] when given.
 */
export function listPrefs(input: { students: readonly ListStudentRow[]; away: readonly ListAwayRow[]; ranges: readonly ListRangeRow[]; from?: string; to?: string }): Map<string, ListPref> {
  const inWindow = (d: string) => (!input.from || d >= input.from) && (!input.to || d <= input.to);
  const awayBy = new Map<string, Set<string>>();
  const add = (u: string, d: string) => {
    if (!inWindow(d)) return;
    (awayBy.get(u) ?? awayBy.set(u, new Set()).get(u)!).add(d);
  };
  // Days the student marked away and days the admin blocked are both days off.
  for (const a of input.away) if (a.kind === "away" || a.kind === "blocked") add(a.user_id, a.date);
  for (const r of input.ranges) {
    if (r.status !== "approved" && r.status !== "pending") continue;
    if (r.to_date < r.from_date) continue;
    let n = 0;
    for (let d = r.from_date; d <= r.to_date && n < 400; d = addDays(d, 1), n++) if (weekday(d) !== 0) add(r.user_id, d);
  }
  const out = new Map<string, ListPref>();
  const taking = listTaking(input.students);
  for (const s of input.students) {
    const t = timePrefOf(s.shift);
    if (!t) continue;
    if (taking && !taking.has(s.user_id)) continue;
    out.set(s.user_id, { user_id: s.user_id, time_pref: t, weekdays: [], unavailable: [...(awayBy.get(s.user_id) ?? [])].sort(), submitted_at: s.updated_at ?? null });
  }
  return out;
}
