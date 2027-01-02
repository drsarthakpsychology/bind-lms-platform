import type { ClinicAdminDayTaps, ClinicBatch } from "@/lib/app-api/contract";
import { momentWords, timeWords } from "@/lib/times";

/**
 * Where one student stands on one OPD day, as one word, the same on the OPD page, the calendar and the
 * session page (the app says the same: apps/mobile/src/next/opd/words.ts). Pure. Reached and left are what
 * the student said; Came and Did not come are what an admin marked. Nobody is "Did not come" by silence.
 */
export type OpdStandKind = "coming" | "reached" | "came" | "absent" | "leave" | "moved" | "cancelled" | "open";
export type OpdStand = { kind: OpdStandKind; word: string; /** The times, or the new day. */ line: string | null };
export type MovedTo = { date: string; batch: ClinicBatch | null } | null;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const short = (d: string) => `${DAYS[new Date(`${d}T00:00:00Z`).getUTCDay()]} ${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;

const by = (t: ClinicAdminDayTaps) => (t.reached?.byAdmin ? ", marked by an admin" : "");
/** "Reached 9:10 am, left 1:05 pm", "Late, comes at 9:30 am". Null: they said nothing. */
export function tapLine(t: ClinicAdminDayTaps | null | undefined): string | null {
  if (!t) return null;
  if (t.reached) return `Reached ${momentWords(t.reached.at)}${by(t)}${t.left ? `, left ${momentWords(t.left.at)}` : ""}`;
  if (t.left) return `Left ${momentWords(t.left.at)}`;
  if (t.notThere) return "Says: I did not go";
  return t.late ? `Late, comes at ${timeWords(t.late.newTime)}` : null;
}

export function opdStand(x: { cancelled?: boolean; leave?: boolean; came?: boolean; absent?: boolean; /** The OPD has ended. */ over: boolean; taps?: ClinicAdminDayTaps | null }): OpdStand {
  const line = tapLine(x.taps);
  if (x.cancelled) return { kind: "cancelled", word: "Cancelled", line: null };
  if (x.came) return { kind: "came", word: "Came", line };
  if (x.leave) return { kind: "leave", word: "On leave", line: null };
  if (x.absent) return { kind: "absent", word: "Did not come", line };
  if (x.taps?.reached) return { kind: "reached", word: `Reached ${momentWords(x.taps.reached.at)}`, line: [x.taps.left ? `Left ${momentWords(x.taps.left.at)}` : "", x.taps.reached.byAdmin ? "Marked by an admin" : ""].filter(Boolean).join(". ") || null };
  return x.over ? { kind: "open", word: "Not marked", line } : { kind: "coming", word: "Coming", line };
}

/** Someone who was planned for the day and is not on it any more. */
export const goneStand = (to: MovedTo): OpdStand => (to ? { kind: "moved", word: "Moved", line: `To ${short(to.date)}${to.batch ? `, ${to.batch}` : ""}` } : { kind: "cancelled", word: "Cancelled", line: null });
