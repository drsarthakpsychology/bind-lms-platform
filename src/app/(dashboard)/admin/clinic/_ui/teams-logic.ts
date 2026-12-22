import type { ClinicScheduleSync } from "@/lib/app-api/contract";

/** Plain words for the OPD teams screens (no React, so tests read them directly). */

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** "11:00" as "11 am", "14:00" as "2 pm", "17:30" as "5:30 pm". */
export function clock12(t: string): string {
  const [h = 0, m = 0] = t.split(":").map(Number);
  const h12 = h % 12 || 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** What an automatic schedule update did, in one line (null when nothing changed). */
export function scheduleSyncLine(s: ClinicScheduleSync | null): string | null {
  if (!s) return null;
  const parts: string[] = [];
  if (s.newTeams.length) parts.push(`New ${s.newTeams.length === 1 ? "team" : "teams"}: ${s.newTeams.join(", ")}`);
  const changed = s.added + s.removed + s.moved;
  if (changed) parts.push(`Schedule updated: ${s.added} OPD days added, ${s.removed} removed${s.moved ? `, ${s.moved} moved` : ""}`);
  if (s.notified) parts.push(`${s.notified} ${s.notified === 1 ? "student" : "students"} told`);
  return parts.length ? `${parts.join(". ")}.` : "Saved. The schedule did not need to change.";
}

/** What "Message team" says after a send: how many reached, and who was not. */
export function messageLine(r: { notified: number; failed: number }): string {
  if (r.failed && r.notified) return `${r.notified} told, ${r.failed} not told.`;
  if (r.failed) return "Nobody was reached. Try again.";
  return `Message sent to ${r.notified} ${r.notified === 1 ? "student" : "students"}.`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-08|morning" as "Tue 8 Dec, morning". */
export function dayKeyLabel(k: string): string {
  const [date = "", batch = ""] = k.split("|");
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const wd = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  return `${WEEKDAY_SHORT[wd]} ${d} ${MONTHS[mo - 1]}${batch ? `, ${batch}` : ""}`;
}
