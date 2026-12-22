import { hhmm, instant } from "./time";

/**
 * "Session started, but attendance is not being tracked yet": the rules,
 * shared by the reminder run, the Clinic banner on the website and the app.
 *
 * Scanning never opens by itself. Only an admin pressing Start tracking opens
 * it (tracking.ts). This only makes sure nobody forgets:
 *   - from the planned start until the planned end, a session that is not
 *     being tracked shows a banner with a Start tracking button;
 *   - the Super Admins get one notice when the planned start arrives, and a
 *     second and last one 15 minutes later if it is still not started;
 *   - nothing after the session ends, and nothing before the attendance
 *     database step (the session rows have no tracking columns then).
 *
 * No server-only imports: the website's client screens read this too.
 */

/** Minutes after the planned start of the second (and last) reminder. */
export const SECOND_REMINDER_MIN = 15;

export const START_NOTICE_TITLE = "Session started. Attendance is not being tracked yet.";
export const START_NOTICE_AGAIN_TITLE = "Attendance is still not being tracked.";
/** The banner line on Clinic (website and app). */
export const START_BANNER_LINE = "Session started. Attendance is not being tracked yet.";

/** The app tap, and the website link, that open a session. */
export const sessionPath = (id: string) => `/admin/clinic/session/${encodeURIComponent(id)}`;

/** The columns this reads from a session row, or from the tracking an admin answer carries. */
type Timed = { /** OPD is marked by the admin, so nothing is ever tracked for it. */ kind?: string; date: string; start: string; end: string; status: "scheduled" | "cancelled" };

/**
 * The session has begun by the clock, has not ended, is not cancelled, and
 * nobody has pressed Start (`ready`: the database step ran; `startedAt`: the press).
 */
export function notTrackedByClock(s: Timed, tracking: { ready: boolean; startedAt: string | null }, now: number): boolean {
  if (s.kind === "opd_morning" || s.kind === "opd_evening") return false;
  if (s.status === "cancelled" || !tracking.ready || tracking.startedAt) return false;
  return now >= instant(s.date, s.start) && now < instant(s.date, s.end);
}

/** Which notice is due now: 1 at the start, 2 from 15 minutes after it; null when none (not begun, or over). */
export function dueReminder(s: Timed, tracking: { ready: boolean; startedAt: string | null }, now: number): 1 | 2 | null {
  if (!notTrackedByClock(s, tracking, now)) return null;
  return now >= instant(s.date, s.start) + SECOND_REMINDER_MIN * 60_000 ? 2 : 1;
}

/** The once-only key of one notice: the same key always means the same notice. */
export const reminderKey = (sessionId: string, n: 1 | 2) => `session-start-reminder:${sessionId}:${n}`;

/** "8:00 am" from "08:00" or "08:00:00". */
export function clockLabel(time: string): string {
  const [h, m] = hhmm(time).split(":").map(Number) as [number, number];
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** The notice a Super Admin gets: title, and the message with one link that opens the session. */
export function reminderNotice(n: 1 | 2, s: { id: string; title: string; start: string }): { title: string; html: string } {
  const name = s.title.trim() || "Your session";
  const line =
    n === 1
      ? `${name} was planned for ${clockLabel(s.start)}. Open it and press Start tracking so students can check in.`
      : `${name} was planned for ${clockLabel(s.start)} and tracking has still not started. Open it and press Start tracking so students can check in.`;
  return { title: n === 1 ? START_NOTICE_TITLE : START_NOTICE_AGAIN_TITLE, html: `<p>${esc(line)}</p><p><a href="${sessionPath(s.id)}">Open the session</a></p>` };
}
