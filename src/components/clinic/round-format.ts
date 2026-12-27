import { hoursWords } from "@/lib/times";
import type { ClinicBatch, ClinicBatchTimes, ClinicChangeRequest, ClinicMyRound, ClinicRoundDay, ClinicTimePref } from "@/lib/app-api/contract";
import { localDate, localTime } from "@/lib/clinic/time";
import { BATCH_LABEL, WEEKDAYS_SHORT, clock, dayShort, timeRange } from "./format";

/**
 * Plain words for the OPD preference screens (student side). Pure, so the
 * wording is tested in one place. No dashes, no small counts, no jargon.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** India is UTC+05:30 all year: getTimezoneOffset() is -330 there. */
export const INDIA_OFFSET = -330;

/** True when the device clock is not on India time (then times say "India time"). */
export function offIndia(offsetMinutes: number): boolean {
  return offsetMinutes !== INDIA_OFFSET;
}

/** Adds " India time" after a time when the device is elsewhere. */
export function withIndia(text: string, off: boolean): string {
  return off ? `${text} India time` : text;
}

/** "Morning, 11 am to 2 pm"; "Either is fine". */
export function timeChoice(p: ClinicTimePref, times?: ClinicBatchTimes | null): string {
  if (p === "either") return "Either is fine";
  return times ? `${BATCH_LABEL[p]}, ${hoursWords(times[p].start, times[p].end)}` : BATCH_LABEL[p];
}

/** "Morning, 11 am to 2 pm" for a placed time of day. */
export function batchWithTime(b: ClinicBatch, times?: ClinicBatchTimes | null): string {
  return timeChoice(b, times);
}

/** "Sun 20 Dec, 9 pm" for an ISO instant, always in India time. */
export function closeWords(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  return `${dayShort(localDate(ms))}, ${clock(localTime(ms))}`;
}

/** "3 Jan". */
export function dayMonth(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]}`;
}

/** "Morning. Mon, Wed, Fri. Away on 3 Jan, 9 Jan." */
export function prefSummary(pref: NonNullable<ClinicMyRound["pref"]>): string {
  const time = pref.timePref === "either" ? "Morning or evening" : BATCH_LABEL[pref.timePref];
  const parts = [`${time}.`];
  if (pref.weekdays.length) parts.push(`${[...pref.weekdays].sort((a, b) => a - b).map((d) => WEEKDAYS_SHORT[d]).join(", ")}.`);
  if (pref.unavailable.length) parts.push(`Away on ${[...pref.unavailable].sort().map(dayMonth).join(", ")}.`);
  return parts.join(" ");
}

/**
 * Which preference part of the OPD screen a round answer asks for. "none": show what shows today.
 * "published": no form. A published schedule (`schedule`) can come with an open or closed next round: show both.
 */
export type PrefState = "none" | "open_empty" | "open_filled" | "open_locked" | "closed_filled" | "closed_empty" | "published";

export function prefState(data: ClinicMyRound | null | undefined): PrefState {
  if (!data || !data.ready || !data.round) return "none";
  const r = data.round;
  if (r.status === "published") return "published";
  if (r.status === "open" && data.canEdit) return data.pref ? "open_filled" : "open_empty";
  // Saved once (newer servers): read only until the admin lets them change it.
  if (r.status === "open" && data.pref && data.locked === true) return "open_locked";
  return data.pref ? "closed_filled" : "closed_empty";
}

export const PREF = {
  heading: "My OPD preference",
  lead: "Tell us what suits you. We try to give everyone what they ask for. This is a preference, not a confirmed slot.",
  time: "Morning or evening",
  days: "Days that suit you",
  daysHelp: "Tick every day that works for you. The more you tick, the easier it is to give you one of them.",
  away: "Dates you cannot come",
  awayHelp: "You will not be given OPD on these dates.",
  atLimit: "That is the most dates you can mark. Remove some to add others, or ask the admin.",
  save: "Save my preference",
  saving: "Saving",
  closedNow: "Preferences are closed now. Your last saved answer is kept.",
  closedFilled: "Preferences are closed. Your OPD days show here once the schedule is ready.",
  closedEmpty: "You did not send a preference. You will be placed where there is room.",
  locked: "Your preference is saved. Only the admin can change it now.",
  confirmSave: "Save your preference? You cannot change it later. Only the admin can.",
  confirmYes: "Save",
  goBack: "Go back",
} as const;

/** The popup on Home for an invited student who has not saved yet. */
export const PREF_POPUP = {
  title: "Fill your OPD preference",
  line: "Tell us what suits you for OPD. Save it once; only the admin can change it after.",
  fill: "Fill now",
  later: "Later",
} as const;

/** The line under the pop-up title. Students never see a closing date for answers (owner, 20 Dec 2026). */
export function openUntilLine(): string {
  return "Morning or evening, and days you cannot come";
}

/** Show the Home popup: invited, open, can still save, not saved. Never on an older server (no `invited`). */
export function showPrefPopup(data: ClinicMyRound | null | undefined): boolean {
  if (!data || !data.ready || !data.round || data.invited === undefined || data.invited === false) return false;
  return data.round.status === "open" && data.canEdit && !data.pref;
}

/** "Saved. You can change it for now." (no closing date for students). */
export function savedLine(): string {
  return "Saved. You can change it for now.";
}

/** "Tick at least two days." / "Tick at least one day." */
export function tooFewLine(min: number): string {
  return min >= 2 ? "Tick at least two days." : "Tick at least one day.";
}

/** The Home and Clinic card while answers are open. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- kept for callers that still pass it
export function prefCard(due: { closesAt: string; filled: boolean }, _off?: boolean): { title: string; meta: string } {
  return due.filled ? { title: "Your OPD preference is saved", meta: "Only the admin can change it now" } : { title: "Fill your OPD preference", meta: "Morning or evening, and days you cannot come" };
}

/** "Cortex" as "Team Cortex" (a name that already starts with Team stays). */
export function teamWord(name: string): string {
  return /^team\b/i.test(name.trim()) ? name.trim() : `Team ${name.trim()}`;
}

/** "Team Cortex. Morning, 11 am to 2 pm." */
export function myOpdLine(team: { name: string; batch: ClinicBatch }, times: ClinicBatchTimes | null | undefined, off: boolean): string {
  return `${teamWord(team.name)}. ${withIndia(batchWithTime(team.batch, times), off)}.`;
}

/** "Tue 5 Jan, 11 am to 2 pm". */
export function dayLine(d: Pick<ClinicRoundDay, "date" | "start" | "end">): string {
  const t = timeRange(d.start, d.end);
  return t ? `${dayShort(d.date)}, ${t}` : dayShort(d.date);
}

/** "Next OPD: Tue 5 Jan, 11 am to 2 pm". */
export function nextOpdLine(n: { date: string; start: string | null; end: string | null }, off: boolean): string {
  const t = timeRange(n.start, n.end);
  return `Next OPD: ${dayShort(n.date)}${t ? `, ${withIndia(t, off)}` : ""}`;
}

/** What a change request asks for, in a few words. */
export function changeAsk(c: Pick<ClinicChangeRequest, "kind" | "fromDate" | "toBatch">): string {
  if (c.kind === "date") return c.fromDate ? `I cannot come on ${dayShort(c.fromDate)}` : "I cannot come on one of my dates";
  if (c.kind === "batch") return c.toBatch ? `Move me to the ${c.toBatch}` : "Move me to another time of day";
  return "Something else";
}

export const CHANGE_STATUS: Record<ClinicChangeRequest["status"], { text: string; tone: "ok" | "warn" | "alert" | "quiet" }> = {
  pending: { text: "Waiting", tone: "warn" },
  approved: { text: "Approved", tone: "ok" },
  rejected: { text: "Not approved", tone: "alert" },
  withdrawn: { text: "Withdrawn", tone: "quiet" },
};

/** A published schedule this student is not in. */
export const NOT_IN_SCHEDULE = "You are not in this schedule yet. Ask the admin to add you.";

/** True when the newest schedule is published and this student has no team and no OPD days in it. */
export function notInSchedule(data: ClinicMyRound | null | undefined): boolean {
  if (!data?.ready || !data.round) return false;
  const s = data.schedule;
  if (!s) return data.round.status === "published";
  return !s.team && !s.days.length;
}

export const CHANGE_SENT = "Request sent. The admin will reply. Your days stay the same until then.";
