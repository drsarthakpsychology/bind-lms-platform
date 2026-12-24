/**
 * Plain rules and words behind the OPD planner screens (the board, the week,
 * the student panel). Pure: no React, no server, so the screens and their
 * tests share one source. India time throughout (dates are YYYY-MM-DD).
 */
import type {
  ClinicOpdAwayRange,
  ClinicBatch,
  ClinicOpdBoard,
  ClinicOpdBoardRow,
  ClinicOpdDurationKey,
  ClinicOpdEngineMode,
  ClinicOpdPriority,
  ClinicOpdRun,
  ClinicOpdShift,
  ClinicOpdStudentStatus,
} from "@/lib/app-api/contract";
import type { FindChip } from "@/lib/admin/find";
import { addDays, dayShort, timeRange, weekdayOf, caseTarget } from "@/components/clinic/format";

/* ------------------------------------------------------------- words */

export const NOT_SET_UP = "OPD planning is not set up yet";
/** The planner is off (the same words as src/lib/clinic/engine/guard.ts ENGINE_OFF_LINE). */
export const ENGINE_OFF_LINE = "Automatic planning is off. You make the schedule in step 4.";
/** The server's words when the database update really is missing (guard.ts OPD_NOT_READY); any other reason is shown as the server says it. */
export const DB_MISSING = /database update/i;
export const NOT_SET_UP_LINE = "It starts once the OPD planning database update is run. Until then the OPD and OPD schedule pages work as before.";

export const MODE_LABEL: Record<ClinicOpdEngineMode, string> = { off: "Off", review: "Show me first", auto: "Automatic" };
export const MODE_HINT: Record<ClinicOpdEngineMode, string> = {
  off: "Nothing changes by itself. You add and remove days by hand.",
  review: "The planner suggests changes. You press Apply or Discard.",
  auto: "The planner writes changes itself and tells each student.",
};
export const PRIORITY_LABEL: Record<ClinicOpdPriority, string> = { high: "High", normal: "Normal", low: "Lower" };
export const SHIFT_LABEL: Record<ClinicOpdShift, string> = { morning: "Morning", evening: "Evening", both: "Either" };
export const BATCH_WORD: Record<ClinicBatch, string> = { morning: "morning", evening: "evening" };
export const STATUS_LABEL: Record<ClinicOpdStudentStatus, string> = {
  active: "Active",
  on_hold: "On hold",
  finished_by_admin: "Finished",
  withdrawn: "Withdrawn",
  needs_details: "Details missing",
};
export const DURATION_OPTIONS: { id: ClinicOpdDurationKey; label: string }[] = [
  { id: "1m", label: "1 month" },
  { id: "2m", label: "2 months" },
  { id: "3m", label: "3 months" },
  { id: "other", label: "Other" },
];
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** "Tue 8 Dec, morning" */
export function seatText(s: { date: string; batch: ClinicBatch }): string {
  return `${dayShort(s.date)}, ${BATCH_WORD[s.batch]}`;
}

/** "4 of 7" with the cases still to go. */
export function casesLine(c: ClinicOpdBoardRow["cases"]): string {
  if (!c.required) return c.done ? `${c.done} done, number needed not set` : "Number needed not set";
  return `${c.done} of ${caseTarget(c.required, c.extra ?? 0)}`;
}

/** "6:10 pm" or "Mon 7 Dec, 6:10 pm" for a moment in India time. */
export function whenText(iso: string | null | undefined, today: string): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const d = new Date(t + 330 * 60_000);
  const date = d.toISOString().slice(0, 10);
  const hh = d.toISOString().slice(11, 16);
  const clock = timeRange(hh, null);
  return date === today ? clock : `${dayShort(date)}, ${clock}`;
}

/** The planner strip: "Automatic. Last planned 6:10 pm." */
export function plannerLine(b: Pick<ClinicOpdBoard, "rules" | "lastRun" | "dirty">, today: string): string {
  // Off is a calm fact, never "not switched on": the admin makes the schedule by hand (owner, 21 Dec 2026).
  const parts = [b.rules.mode === "off" ? ENGINE_OFF_LINE : `Planner: ${MODE_LABEL[b.rules.mode]}.`];
  if (b.lastRun?.finishedAt) parts.push(`Last planned ${whenText(b.lastRun.finishedAt, today)}.`);
  if (b.rules.mode !== "off") parts.push(`Plans by itself every ${WEEKDAY_NAMES[b.rules.weeklyRunDay] ?? "week"} at ${timeRange(b.rules.weeklyRunTime, null)}.`);
  if (b.dirty && b.rules.mode !== "off") parts.push("Changes are waiting to be planned.");
  return parts.join(" ");
}

/** "3 added, 1 moved, 2 removed" (only the parts that happened). */
export function countsLine(c: ClinicOpdRun["counts"]): string {
  const bits = [c.added ? `${c.added} added` : "", c.moved ? `${c.moved} moved` : "", c.removed ? `${c.removed} removed` : ""].filter(Boolean);
  return bits.length ? bits.join(", ") : "No changes";
}

/** What the last run did, in one line, or null when there is nothing to say. */
export function runLine(r: ClinicOpdRun | null): { tone: "ok" | "alert" | "quiet"; text: string } | null {
  if (!r) return null;
  switch (r.status) {
    case "applied":
      return { tone: "ok", text: `Last plan: ${countsLine(r.counts)}.` };
    case "noop":
      return { tone: "quiet", text: "Last plan: nothing needed to change." };
    case "refused":
      return { tone: "alert", text: "The last plan was not written because it broke a rule. Nothing changed." };
    case "failed":
      return { tone: "alert", text: r.error ? `The last plan failed: ${r.error}` : "The last plan failed. Nothing changed. Press Plan now to try again." };
    case "stale":
      return { tone: "quiet", text: "The last plan was out of date and was not written. Press Plan now." };
    default:
      return null;
  }
}

/* ------------------------------------------------------- chips and finds */

/** Cannot finish before the internship ends (the planner's own words say how short). */
export function cannotFinish(r: ClinicOpdBoardRow): boolean {
  if (!r.note) return false;
  if (/ short, about |not enough OPD days|too close to give a new day/.test(r.note)) return true;
  return !r.lists.includes("waiting") && !r.lists.includes("not_started");
}

/** Something an admin should act on: cannot finish, nobody scheduled, details missing, or papers late. */
export function needsAttention(r: ClinicOpdBoardRow): boolean {
  if (r.status === "on_hold" || r.status === "withdrawn" || r.lists.includes("finished")) return false;
  return cannotFinish(r) || r.status === "needs_details" || r.papers.overdue > 0 || (r.lists.includes("to_schedule") && !r.lists.includes("waiting"));
}

export const BOARD_CHIPS: readonly FindChip<ClinicOpdBoardRow>[] = [
  { id: "all", label: "All" },
  { id: "attention", label: "Needs attention", test: needsAttention },
  { id: "cannot_finish", label: "Cannot finish", test: cannotFinish },
  { id: "papers_late", label: "Papers late", test: (r) => r.papers.overdue > 0 },
  { id: "to_review", label: "Papers to review", test: (r) => r.lists.includes("papers_review") },
  { id: "waiting", label: "Waiting", test: (r) => r.lists.includes("waiting") },
  { id: "not_started", label: "Not started", test: (r) => r.lists.includes("not_started") },
  { id: "on_hold", label: "On hold", test: (r) => r.status === "on_hold" },
  { id: "finished", label: "Finished", test: (r) => r.lists.includes("finished") },
  { id: "changed", label: "Changed this week", test: (r) => r.lists.includes("changed_week") },
];

/** The one short state word of a row, most urgent first. */
export function rowState(r: ClinicOpdBoardRow): { tone: "ok" | "warn" | "alert" | "info" | "quiet"; text: string } {
  if (r.status === "on_hold") return { tone: "quiet", text: "On hold" };
  if (r.status === "withdrawn") return { tone: "quiet", text: "Withdrawn" };
  if (r.lists.includes("finished")) return { tone: "ok", text: "Finished" };
  if (cannotFinish(r)) return { tone: "alert", text: "Cannot finish" };
  if (r.status === "needs_details") return { tone: "warn", text: "Details missing" };
  if (r.lists.includes("not_started")) return { tone: "quiet", text: r.startDate ? `Starts ${dayShort(r.startDate)}` : "Not started" };
  if (r.lists.includes("waiting")) return { tone: "warn", text: "Waiting" };
  if (r.next) return { tone: "info", text: `Next ${seatText(r.next)}` };
  return { tone: "warn", text: "No day yet" };
}

/** Papers in a few words: "2 late", "1 due", "3 to review". */
export function papersText(p: ClinicOpdBoardRow["papers"]): string {
  const bits = [p.overdue ? `${p.overdue} late` : "", p.due ? `${p.due} due` : "", p.toReview ? `${p.toReview} to review` : ""].filter(Boolean);
  return bits.join(", ") || "None due";
}

/* --------------------------------------------------------------- week */

export type OpdWeekSession = {
  date: string;
  batch: ClinicBatch;
  /** Seats in all; null for a past day or a day outside the planning range. */
  seats: number | null;
  open: boolean;
  closed: "holiday" | "cancelled" | null;
  people: { userId: string; name: string | null; pinned: boolean }[];
};
export type OpdWeek = { start: string; today: string; days: { date: string; sessions: OpdWeekSession[] }[] };

/** Monday to Saturday of the week starting `start`, both times of day, with seats and names. */
export function weekGrid(input: {
  start: string;
  today: string;
  sessions: readonly { date: string; batch: ClinicBatch; seats: number; open: boolean; closedReason?: "holiday" | "cancelled" }[];
  days: readonly { userId: string; date: string; batch: ClinicBatch; pinned: boolean }[];
  names: ReadonlyMap<string, { name: string | null }>;
  holidays: readonly string[];
  cancelled: readonly { date: string; batch: ClinicBatch }[];
}): OpdWeek {
  const out: OpdWeek["days"] = [];
  for (let i = 0; i < 6; i++) {
    const date = addDays(input.start, i);
    const sessions = (["morning", "evening"] as const).map((batch): OpdWeekSession => {
      const s = input.sessions.find((x) => x.date === date && x.batch === batch);
      const holiday = input.holidays.includes(date);
      const cancelled = input.cancelled.some((c) => c.date === date && c.batch === batch);
      const people = input.days
        .filter((d) => d.date === date && d.batch === batch)
        .map((d) => ({ userId: d.userId, name: input.names.get(d.userId)?.name ?? null, pinned: d.pinned }))
        .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
      return {
        date,
        batch,
        seats: s ? s.seats : null,
        open: s ? s.open && !holiday && !cancelled : false,
        closed: holiday ? "holiday" : cancelled ? "cancelled" : (s?.closedReason ?? null),
        people,
      };
    });
    out.push({ date, sessions: sessions.filter((s) => s.seats !== null || s.people.length || s.closed) });
  }
  return { start: input.start, today: input.today, days: out };
}

/** "4 of 6 seats", "Full", "2 over" or "No OPD". */
export function seatsText(s: OpdWeekSession): string {
  if (s.closed === "holiday") return "Holiday";
  if (s.closed === "cancelled") return "Cancelled";
  if (s.seats === null) return s.people.length ? `${s.people.length} came` : "No OPD";
  if (!s.open && !s.people.length) return "No OPD";
  const used = s.people.length;
  if (used > s.seats) return `${used} of ${s.seats} seats, ${used - s.seats} over`;
  return `${used} of ${s.seats} seats`;
}

/** The Monday of the week holding `date` (Sunday belongs to the week before). */
export function mondayOfDate(date: string): string {
  const wd = weekdayOf(date);
  return addDays(date, wd === 0 ? -6 : 1 - wd);
}

/* ------------------------------------------------------- student panel */

export type OpdStudentDay = {
  id: string;
  date: string;
  batch: ClinicBatch;
  pinned: boolean;
  /** Added or changed by hand: the planner never moves it. */
  byAdmin: boolean;
  past: boolean;
  logged: { cases: number; absent: boolean } | null;
  attended: boolean;
  /** True when this is a voluntary extra day. */
  extra?: boolean;
};
export type OpdStudentDetail = {
  userId: string;
  days: OpdStudentDay[];
  /** Stretches of days away (absent before the update). */
  ranges?: ClinicOpdAwayRange[];
  away: string[];
  blocked: string[];
  priority: ClinicOpdPriority;
  note: string | null;
  casesPerVisit: number | null;
  status: Exclude<ClinicOpdStudentStatus, "needs_details">;
  durationKey: ClinicOpdDurationKey | null;
  durationWeeks: number | null;
  shift: ClinicOpdShift | null;
  startOverride: string | null;
  endOverride: string | null;
};

/** A past day in words: "4 cases", "Absent", "Came, cases not sent", "Not logged". */
export function pastDayText(d: OpdStudentDay): string {
  if (d.logged) return d.logged.absent ? "Absent" : `${d.logged.cases} ${d.logged.cases === 1 ? "case" : "cases"}`;
  return d.attended ? "Came, cases not sent yet" : "Not logged";
}

/** The undo of a day change, when there is one that puts things back exactly. */
export function undoOf(action: "add" | "remove" | "pin" | "unpin"): "add" | "remove" | "pin" | "unpin" {
  // A remove is undone with the server's own restore (see undoFor in board-student.tsx); "add" here is only the shape.
  return action === "add" ? "remove" : action === "remove" ? "add" : action === "pin" ? "unpin" : "pin";
}

/** The toast line after a day change. */
export function doneText(action: "add" | "remove" | "pin" | "unpin" | "move", name: string | null, seat: { date: string; batch: ClinicBatch }, to?: { date: string; batch: ClinicBatch }): string {
  const who = name?.trim() || "The student";
  switch (action) {
    case "add":
      return `${who} added on ${seatText(seat)}.`;
    case "remove":
      return `${who} removed from ${seatText(seat)}.`;
    case "pin":
      return `${seatText(seat)} fixed. The planner will not move it.`;
    case "unpin":
      return `${seatText(seat)} unfixed. The planner may move it.`;
    case "move":
      return `${who} moved to ${to ? seatText(to) : "the new day"}.`;
  }
}

/** Dates typed as a list ("2026-12-21, 2026-12-22") to clean YYYY-MM-DD dates, sorted, no repeats. */
export function parseDates(text: string): { dates: string[]; bad: string[] } {
  const bits = text.split(/[\s,]+/).map((b) => b.trim()).filter(Boolean);
  const ok = new Set<string>();
  const bad: string[] = [];
  for (const b of bits) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(b) && !Number.isNaN(Date.parse(`${b}T00:00:00Z`))) ok.add(b);
    else bad.push(b);
  }
  return { dates: [...ok].sort(), bad };
}

/** The OPD weekday name of a date: "Sunday" has no OPD. */
export function isSunday(date: string): boolean {
  return weekdayOf(date) === 0;
}

/** "Mon 4 Jan to Sun 31 Jan, 28 days" */
export function rangeText(r: { from: string; to: string; days: number }): string {
  return r.from === r.to ? `${dayShort(r.from)}, 1 day` : `${dayShort(r.from)} to ${dayShort(r.to)}, ${r.days} days`;
}

/** The status of a stretch in a few words ("" when it is in use). */
export function rangeStatusText(status: ClinicOpdAwayRange["status"]): string {
  return status === "pending" ? "Waiting for approval" : status === "declined" ? "Declined" : "";
}
