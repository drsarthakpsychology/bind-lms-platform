import { weekday } from "../time";
import type {
  CannotFinishCode,
  CannotPlanCode,
  FreeSeatCode,
  ChangeCode,
  ChangeFacts,
  DecidedBy,
  EngineChange,
  EngineOutput,
  OpenedBy,
  PairSplitCode,
  ProblemCode,
  RankFacts,
  SeatRef,
  WaitingCode,
} from "./types";

/**
 * Plain words for every placement, move and removal, for the admin "why"
 * screen and the history. No jargon and no en or em dashes. Pure: dates are
 * formatted from the date string itself, never from the clock or the locale.
 */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** A function that gives a student's name for an id. Without one, students are "another student". */
export type NameOf = (userId: string) => string | null | undefined;

/** "Tue 8 Dec" */
export function fmtDay(date: string): string {
  const day = Number(date.slice(8, 10));
  const month = MONTHS[Number(date.slice(5, 7)) - 1] ?? "";
  return `${DAYS[weekday(date)] ?? ""} ${day} ${month}`.trim();
}

/** "Tue 8 Dec, morning" */
export function fmtSeat(s: SeatRef): string {
  return `${fmtDay(s.date)}, ${s.batch}`;
}

const roundOne = (n: number) => String(Math.round(n * 10) / 10);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function who(userId: string | undefined, nameOf?: NameOf): string {
  const n = userId && nameOf ? nameOf(userId) : null;
  return n && n.trim() ? n.trim() : "another student";
}

function capital(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "another student finished their cases" */
function openedText(o: OpenedBy | null | undefined, nameOf?: NameOf): string | null {
  if (!o) return null;
  const n = who(o.userId, nameOf);
  switch (o.code) {
    case "released_done":
      return `${n} finished their cases`;
    case "released_surplus":
      return `${n} needs fewer visits now`;
    case "pulled_forward":
    case "bumped_by_priority":
      return `${n} moved to another day`;
    case "removed_away":
    case "removed_leave":
      return `${n} is away that day`;
    case "removed_withdrawn":
      return `${n} left the OPD list`;
    case "removed_on_hold":
      return `${n} is on hold`;
    default:
      return `${n} no longer has that day`;
  }
}

function removedSentence(code: ChangeCode, from: SeatRef): string {
  const day = fmtDay(from.date);
  const seat = fmtSeat(from);
  switch (code) {
    case "released_done":
      return `All cases are done, so ${day} is no longer needed.`;
    case "released_surplus":
      return `Fewer visits are needed now, so ${day} was freed.`;
    case "removed_away":
      return `Away on ${day}, so that day was taken off.`;
    case "removed_leave":
      return `On approved leave on ${day}, so that day was taken off.`;
    case "removed_holiday":
      return `${capital(day)} is a holiday. There is no OPD that day.`;
    case "removed_cancelled":
      return `${capital(seat)} was cancelled.`;
    case "removed_closed":
      return `There is no OPD on ${seat}.`;
    case "removed_seats_cut":
      return `${capital(seat)} has fewer seats now.`;
    case "removed_shift":
      return `${capital(seat)} is not in this student's time of day any more.`;
    case "removed_before_start":
      return `${capital(day)} is before this student's OPD start date.`;
    case "removed_after_end":
      return `${capital(day)} is after this student's last date.`;
    case "removed_withdrawn":
      return `This student is no longer on the OPD list, so ${day} was freed.`;
    case "removed_on_hold":
      return `This student is on hold, so ${day} was freed.`;
    case "removed_duplicate":
      return `This student had two OPD days on ${day}. One was taken off.`;
    default:
      return `${capital(day)} was taken off.`;
  }
}

/**
 * One or two plain sentences for a change. Used for `EngineChange.reason`
 * (no names) and, with `nameOf`, for the admin screens.
 */
export function changeReason(c: Pick<EngineChange, "kind" | "code" | "from" | "to" | "facts">, nameOf?: NameOf): string {
  const f: ChangeFacts = c.facts ?? {};
  const opened = openedText(f.openedBy, nameOf);
  if (c.kind === "added" && c.to) {
    const need = f.need && f.need > 0 ? `Needs ${plural(f.need, "more visit", "more visits")}. ` : "";
    if (f.tookSeatFrom) {
      const still = f.otherCanFinish ? " and can still finish" : "";
      return `${need}High priority, so ${fmtSeat(c.to)} was taken from ${who(f.tookSeatFrom, nameOf)}, who was given another day${still}.`;
    }
    return `${need}${capital(fmtSeat(c.to))} is the earliest free seat that fits their dates.${opened ? ` The seat opened because ${opened}.` : ""}`;
  }
  if (c.kind === "removed" && c.from) return removedSentence(c.code, c.from);
  if (c.kind === "moved" && c.from && c.to) {
    if (c.code === "pulled_forward") {
      const gain = f.gainDays ?? 0;
      return `Moved ${plural(Math.abs(gain), "day", "days")} earlier, from ${fmtDay(c.from.date)} to ${fmtSeat(c.to)}.${opened ? ` The seat opened because ${opened}.` : ""}`;
    }
    if (c.code === "bumped_by_priority") {
      const still = f.otherCanFinish ? " This student can still finish too." : "";
      return `Moved from ${fmtDay(c.from.date)} to ${fmtSeat(c.to)} to make room for ${f.bumpedFor && nameOf ? who(f.bumpedFor, nameOf) : "a High priority student"}.${still}`;
    }
    return `${removedSentence(c.code, c.from)} New day: ${fmtSeat(c.to)}.`;
  }
  return "Changed.";
}

/** Short reason a student is still waiting for days (admin list). */
export function waitingText(code: WaitingCode, facts: { startDate?: string } = {}): string {
  switch (code) {
    case "on_hold":
      return "On hold";
    case "needs_details":
      return "Internship details missing";
    case "before_start":
      return facts.startDate ? `Starts on ${fmtDay(facts.startDate)}` : "Has not started yet";
    case "no_sessions":
      return "No OPD days between their start and last date";
    case "away_all":
      return "Away on every open day";
    case "shift_closed":
      return "No OPD in their time of day";
    case "shift_full":
      return "Their time of day is full. The other one has room";
    case "week_limit":
      return "Already has the most days allowed in a week";
    case "recently_freed":
      return "The only free day was just taken from them. It is not given back for two days";
    default:
      return "No free seat on the days they can come";
  }
}

export function cannotFinishText(code: CannotFinishCode, facts: { lastDate: string | null; visitsShort: number; casesShort: number }): string {
  const by = facts.lastDate ? ` before ${fmtDay(facts.lastDate)}` : "";
  const short = `${plural(facts.visitsShort, "visit", "visits")} short, about ${plural(facts.casesShort, "case", "cases")}`;
  switch (code) {
    case "internship_over":
      return `Their last date${facts.lastDate ? `, ${fmtDay(facts.lastDate)},` : ""} is too close to give a new day. ${capital(short)}.`;
    case "not_enough_days":
      return `There are not enough OPD days they can come${by}, even if every seat were free. ${capital(short)}.`;
    default:
      return `The days they can come${by} are full. ${capital(short)}.`;
  }
}

export function cannotPlanText(code: CannotPlanCode): string {
  switch (code) {
    default:
      return "How many cases this student needs is missing or not a number. Their days were left as they are. Set the number of cases to plan them.";
  }
}

const FREE_WORDS: Record<FreeSeatCode, string> = {
  too_close: "Too close to fill by itself.",
  held_back: "Someone could use it, but the limits on changes hold them back.",
  nobody_needs: "No one needs this day.",
  nobody_eligible: "Nobody else can come that day.",
};

export function freeText(seat: SeatRef, free: number, code: FreeSeatCode): string {
  return `${capital(fmtSeat(seat))}: ${free} free. ${FREE_WORDS[code]}`;
}

export function problemText(code: ProblemCode, seat?: SeatRef, extra?: { over?: number; perVisit?: number }): string {
  switch (code) {
    case "cases_per_visit_limited":
      return `This student's cases in one visit looked wrong, so ${roundOne(extra?.perVisit ?? 1)} was used to plan. Check their case counts.`;
    case "cohort_cases_per_visit_limited":
      return `Cases in one visit looked wrong for the cohort, so ${roundOne(extra?.perVisit ?? 1)} was used to plan. Check the setting.`;
    case "overfull":
      return `${seat ? capital(fmtSeat(seat)) : "A session"} has ${plural(extra?.over ?? 1, "student", "students")} more than its seats. Nobody was taken off automatically.`;
    case "held_before_start":
      return `${seat ? capital(fmtDay(seat.date)) : "A day"} is before this student's OPD start date. It is too close to change automatically.`;
    case "held_wrong_shift":
      return `${seat ? capital(fmtSeat(seat)) : "A day"} is not in this student's time of day. It is too close to change automatically.`;
    default:
      return "Planning stopped before it had tried everything. Plan again to finish.";
  }
}

/** Why a linked student is not on the session their travel partner is on: "Ravi is away that day" (the board adds the name). */
export function pairSplitText(code: PairSplitCode): string {
  switch (code) {
    case "away":
      return "is away that day";
    case "leave":
      return "is on approved leave that day";
    case "on_hold":
      return "is on hold";
    case "needs_details":
      return "has not finished their OPD details";
    case "before_start":
      return "has not started OPD yet then";
    case "after_end":
      return "has finished the internship by then";
    case "time_of_day":
      return "comes at another time of day";
    case "other_time":
      return "has the other time of day that date";
    case "done":
      return "has finished their cases";
    case "enough_days":
      return "already has every day they need";
    case "too_close":
      return "could not be added so close to the day";
    case "closed":
      return "cannot come, that session is closed";
    case "full":
      return "could not get a seat there, it was full";
    case "recently_freed":
      return "had that day freed lately";
    case "week_limit":
      return "already has the most days for that week";
    default:
      return "keeps the days they already had, to avoid moving them";
  }
}

/** "Meera: lower priority." */
export function decidedByText(by: DecidedBy): string {
  switch (by) {
    case "at_risk":
      return "has more spare days before their internship ends";
    case "priority":
      return "lower priority";
    case "slack":
      return "has more days left to choose from";
    case "progress":
      return "has done more of their cases";
    case "waited":
      return "started OPD more recently";
    case "pair":
      return "does not travel with a student already in this session";
    case "team":
      return "has no team mate in this session";
    default:
      return "equal on everything else, so a fixed draw decided, and it gives the same answer every time";
  }
}

function rankLines(r: RankFacts): string[] {
  const out: string[] = [];
  out.push(r.tier === 0 ? "High priority." : r.tier === 2 ? "Lower priority." : "Normal priority.");
  out.push(`Needs ${plural(r.need, "more visit", "more visits")}.`);
  if (r.atRisk) out.push("No spare days before their last date.");
  else out.push(`${capital(plural(r.usableDates, "open day", "open days"))} they can still come.`);
  out.push(`${Math.round(r.progress * 100)} percent of their cases done.`);
  return out;
}

/** The three blocks of the "why this day" view for one added or moved day. */
export function explainDay(out: Pick<EngineOutput, "why" | "changes">, userId: string, seat: SeatRef, nameOf?: NameOf): { why: string[]; others: string[]; rules: string[] } | null {
  const w = out.why[`${userId}|${seat.date}|${seat.batch}`];
  if (!w) return null;
  const change = out.changes.find((c) => c.userId === userId && c.to?.date === seat.date && c.to.batch === seat.batch);
  const why: string[] = [];
  if (change) why.push(changeReason(change, nameOf));
  if (w.facts.rank) why.push(...rankLines(w.facts.rank));
  const others = (w.facts.runnersUp ?? []).map((r) => `Why not ${who(r.userId, nameOf)}: ${decidedByText(r.decidedBy)}.`);
  const rules: string[] = ["Start date", "Last date", "Time of day", "Dates away", "Seats in the session"];
  if (w.code === "pulled_forward") rules.push("Smallest gain for a move", "Most automatic changes in a week");
  if (w.code === "bumped_by_priority" || w.facts.tookSeatFrom) {
    rules.push("High priority may take a seat");
    if (w.facts.otherCanFinish) rules.push("The other student can still finish");
  }
  if (change?.forced && w.code !== "bumped_by_priority") rules.push("The old day could not stay");
  return { why, others, rules };
}

/** True when a text has an en or em dash (used by tests). */
export function hasDash(text: string): boolean {
  return /[\u2013\u2014]/.test(text);
}
