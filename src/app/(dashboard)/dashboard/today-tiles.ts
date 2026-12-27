import { addDays, timeRange } from "@/components/clinic/format";
import type { ClinicMyOpdPlan, ClinicMyTeam, ClinicTodayRoundFields } from "@/lib/app-api/contract";
import type { ClinicMySession, ClinicToday } from "@/lib/clinic/types";
import { isOpdKind } from "@/lib/clinic/scannable";
import { sessionTimes } from "@/lib/clinic/tracking";

/**
 * What the student's Today tiles say (Blocks). Pure: the page loads, this
 * decides, home-blocks.tsx draws. OPD and classes are two different things and
 * never share a tile. India time throughout.
 */

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The big words of a date tile: "Today", "Tomorrow" or "5 Jan". */
export function bigDay(date: string, today: string | null): string {
  if (today && date === today) return "Today";
  if (today && date === addDays(today, 1)) return "Tomorrow";
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTH[m - 1]}`;
}
const weekday = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-IN", { weekday: "long", timeZone: "UTC" });

/** "Tuesday", or "Tuesday, in 13 days" when it is more than a day off. */
const dayAway = (date: string, today: string | null) => {
  const n = today ? Math.round((Date.parse(date) - Date.parse(today)) / 86400000) : 0;
  return n > 1 ? `${weekday(date)}, in ${n} days` : weekday(date);
};

const endsAt = (s: Pick<ClinicMySession, "date" | "end">) => Date.parse(`${s.date}T${s.end.slice(0, 5)}:00+05:30`);

/** The next class still to come: not OPD, not cancelled, not over. */
export function nextClass(sessions: readonly ClinicMySession[], now: number): ClinicMySession | null {
  return (
    sessions
      .filter((s) => !isOpdKind(s.kind) && s.status !== "cancelled" && endsAt(s) > now)
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))[0] ?? null
  );
}

export type DateTile = { big: string; day: string; time: string; line: string | null; now: boolean };

/** `href` opens that day in the month on the Clinic page. */
export type ClassTile = DateTile & { title: string; href: string };

export function classTile(s: ClinicMySession | null, today: string): ClassTile | null {
  if (!s) return null;
  const where = s.kind === "online_class" || s.onlineLink ? "Online" : s.place;
  return {
    big: bigDay(s.date, today),
    day: weekday(s.date),
    time: timeRange(s.start, s.end),
    title: s.title || "Class",
    href: `/clinic?day=${s.date}#clinic-day`,
    line: s.my.status === "on_leave" ? "You are on leave" : (where ?? null),
    now: s.date === today,
  };
}

export type OpdTile = ({ kind: "day" } & DateTile) | { kind: "words"; title: string; meta: string | null } | null;

/** The OPD tile: the next OPD day, or in plain words why there is none. Null when this student does no OPD. */
export function opdTile(today: (ClinicToday & ClinicTodayRoundFields) | null, plan: ClinicMyOpdPlan | null, team: string | null, statusWords: string | null): OpdTile {
  const now = today?.date ?? null;
  if (today?.opd && now) return { kind: "day", big: "Today", day: weekday(now), time: timeRange(today.opd.start, today.opd.end), line: team, now: true };
  const planned = plan?.upcoming.find((d) => !now || d.date >= now) ?? null;
  const next: { date: string; start: string | null; end: string | null } | null = planned ?? today?.nextOpd ?? null;
  if (next) return { kind: "day", big: bigDay(next.date, now), day: dayAway(next.date, now), time: timeRange(next.start, next.end), line: team ?? today?.nextOpd?.teamName ?? null, now: false };
  if (!plan) return null;
  return { kind: "words", title: plan.status === "finished" ? "All done" : "No day yet", meta: statusWords };
}

/** Case count: "2/8", and cases past the needed number said as extra. Null when no cases are asked for. */
export function casesTile(plan: ClinicMyOpdPlan | null): { big: string; meta: string; done: number; required: number; papers: number } | null {
  if (!plan || !plan.cases.required) return null;
  const { done, required } = plan.cases;
  const over = Math.max(0, done - required);
  return {
    big: `${Math.min(done, required)}/${required}`,
    meta: over ? `All done, and ${over} extra` : done >= required ? "All done" : `${required - done} to go`,
    done: Math.min(done, required),
    required,
    papers: plan.papers.due + plan.papers.overdue + plan.papers.changes,
  };
}

/** What waits to be sent, in the app's words. A day's count and its PDF go together, so an OPD day is one thing. Null when nothing waits. */
export function toSendLine(days: number, papers: number): string | null {
  if (days) return `${days} OPD ${days === 1 ? "day" : "days"} to send`;
  return papers ? `${papers} ${papers === 1 ? "PDF" : "PDFs"} to send` : null;
}

/** My team in one line: the lead first, then how many. Null with no team. */
export function teamTile(t: ClinicMyTeam | null): { title: string; meta: string } | null {
  const team = t?.ready ? t.team : null;
  if (!team) return null;
  const n = team.members.length;
  const lead = team.lead?.name?.split(" ")[0];
  return { title: /^team /i.test(team.name) ? team.name : `Team ${team.name}`, meta: [lead ? `${lead} leads` : null, `${n} ${n === 1 ? "person" : "people"}`].filter(Boolean).join(", ") };
}

/** Not OPD, not cancelled, not over, not on leave and not already scanned out. A class that has not started yet counts: the scan screen says so. */
function canScanSession(s: ClinicMySession, now: number): boolean {
  if (isOpdKind(s.kind) || s.status === "cancelled" || s.my.outAt || s.my.status === "on_leave") return false;
  return now <= sessionTimes(s).closesAt;
}

/** A class I can still scan today (never OPD). `open`: the scan window is open, so it is the main action. */
export function scanTile(sessions: readonly ClinicMySession[], now: number): { title: string; open: boolean; out: boolean } | null {
  const s = sessions.find((x) => canScanSession(x, now) && x.open) ?? sessions.find((x) => canScanSession(x, now));
  if (!s) return null;
  return { title: s.title || "Class", open: s.open, out: s.my.status === "in" };
}
