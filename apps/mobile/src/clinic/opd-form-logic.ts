import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { asDays, awayItems, draftFrom, FORM_WORDS, marksIn, savePlan, type AwayDraft } from "./away-cal";
import { canTakeBack } from "./plan";
import { PREF_WORDS } from "./rounds";
import { WEEKDAY_LONG } from "./teams";

/**
 * The ONE student OPD form in the app (owner, 21 Dec 2026), the same rules as
 * the website (src/components/clinic/opd-form-logic.ts). One question per
 * screen:
 *
 *   1. Morning, evening or either (required)
 *   2. Dates you cannot come, or "I can come on all OPD days" (one required)
 *   3. The further questions that exist: days that suit you (while a round
 *      takes answers) and "same day every week" (optional). Left out when
 *      there is nothing to ask.
 *   4. Review: everything on one card with Change per step, then Submit.
 *
 * Submit saves everything at once with the existing calls. After it: a
 * summary with Change until the admin's last day; after that day, read only.
 * The last day never locks out a student who has not filled yet (the server
 * sends `locked` only for a filled answer).
 */

export type FormStep = "time" | "dates" | "more" | "review";

/** The draft the calendar starts from: single days that can still change, and my stretches (an old declined one is left out). */
export function startDraft(a: W.ClinicOpdAvailability): AwayDraft {
  const open = (d: string) => !a.editableFrom || d >= a.editableFrom;
  const ranges = (a.ranges ?? []).filter((g) => g.status !== "declined" || open(g.to));
  return draftFrom(a.away.filter(open), ranges, (g) => canTakeBack(g as W.ClinicOpdAwayRange, a.editableFrom));
}

export const OPD_FORM = {
  title: "Your OPD form",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  timeQ: "Morning, evening or either?",
  datesQ: "Dates you cannot come",
  datesHelp: "Tap a day, or pick Several days in a row for a week or more. Use the arrows for the next month.",
  noDatesLeft: "No OPD dates are left to mark.",
  closed: "Dates away cannot be changed right now. Ask the admin if you need to.",
  moreQ: "A few more questions",
  daysQ: "Days that suit you",
  daysHelp: "Tick every day that works for you.",
  fixedQ: "Same day every week? (optional)",
  fixedHelp: "Only if you must come on one weekday. The admin decides.",
  fixedWhy: "Why",
  fixedNone: "No",
  needWhy: "Write a few words about why.",
  review: "Check your answers",
  back: "Back",
  next: "Next",
  submit: "Submit",
  sending: "Sending",
  change: "Change",
  saved: "Saved. You can change this until the last day the admin set.",
  savedWait: (max: number) => `Saved. More than ${max} days in a row waits for the admin's OK.`,
  locked: "Ask the admin to change it.",
  allDays: FORM_WORDS.allDays,
  allDaysBusy: FORM_WORDS.allDaysBusy,
  noAway: FORM_WORDS.noAway,
  notYet: FORM_WORDS.notYet,
  roundClipped: (max: number) => `This round takes up to ${max} dates. The first ${max} go to it; all your dates are saved.`,
  wait: "Waiting for the admin",
} as const;

export const toTimePref = (s: W.ClinicOpdShift): W.ClinicTimePref => (s === "both" ? "either" : s);
export const fromTimePref = (p: W.ClinicTimePref | null | undefined): W.ClinicOpdShift | null => (p ? (p === "either" ? "both" : p) : null);

export type MoreAsk = { weekdays: number[]; minWeekdays: number; fixedDay: boolean };
type Team = (W.ClinicMyTeam & { mode?: string }) | null | undefined;

/** Days that suit you: only while the round takes answers and the student can still send theirs. */
export function asksWeekdays(round: W.ClinicMyRound | null | undefined): boolean {
  return Boolean(round?.ready && round.round && round.round.status === "open" && round.canEdit && round.invited !== false && round.round.weekdays.length > 0);
}

/** Same day every week: the team rotation (not a round), with a time of day, and no request waiting or approved. */
export function asksFixedDay(team: Team): boolean {
  return Boolean(team?.ready && team.batch && team.mode !== "round" && team.canRequest);
}

export function moreAsk(round: W.ClinicMyRound | null | undefined, team: Team): MoreAsk {
  const w = asksWeekdays(round);
  return { weekdays: w ? round!.round!.weekdays : [], minWeekdays: w ? round!.round!.minWeekdays : 0, fixedDay: asksFixedDay(team) };
}

/** The steps, in order. Step 3 is left out when there is nothing more to ask. */
export function stepsFor(more: MoreAsk): FormStep[] {
  return more.weekdays.length || more.fixedDay ? ["time", "dates", "more", "review"] : ["time", "dates", "review"];
}

export type FormState = { shift: W.ClinicOpdShift | null; draft: AwayDraft; allDays: boolean; weekdays: number[]; fixedDay: number | null; fixedWhy: string };

/** Which view: nothing to fill yet, read only, the summary with Change, or the steps. */
export function formView(a: W.ClinicOpdAvailability, round: W.ClinicMyRound | null | undefined): "notYet" | "locked" | "summary" | "fill" {
  if (a.datesSet === false) return "notYet";
  if (a.locked) return "locked";
  const filled = Boolean(a.shift) && !(asksWeekdays(round) && !round?.pref);
  return filled ? "summary" : "fill";
}

export type StepCtx = { askTime: boolean; askAway: boolean; more: MoreAsk };

/** What stops Next on a step (null: Next can go). */
export function stepGap(step: FormStep, s: FormState, ctx: StepCtx): string | null {
  if (step === "time") return ctx.askTime && !s.shift ? FORM_WORDS.needTime : null;
  if (step === "dates") return ctx.askAway && marksIn(s.draft) === 0 && !s.allDays ? FORM_WORDS.needAway : null;
  if (step === "more") {
    if (ctx.more.weekdays.length && s.weekdays.length < ctx.more.minWeekdays) return PREF_WORDS.tooFew(ctx.more.minWeekdays);
    if (ctx.more.fixedDay && s.fixedDay !== null && s.fixedWhy.trim().length < 2) return OPD_FORM.needWhy;
  }
  return null;
}

export function firstGap(steps: readonly FormStep[], s: FormState, ctx: StepCtx): FormStep {
  return steps.find((st) => st !== "review" && stepGap(st, s, ctx)) ?? "review";
}

/** The round answer's dates away: my dates inside the round, up to its most. */
export function roundAway(draft: AwayDraft, roundDates: readonly string[], max: number): { dates: string[]; clipped: boolean } {
  const all = asDays(draft, roundDates).filter((d) => roundDates.includes(d)).sort();
  return { dates: all.slice(0, Math.max(0, max)), clipped: all.length > max };
}

export function reviewLines(s: FormState, more: MoreAsk, timeLabel: (s: W.ClinicOpdShift) => string): { step: FormStep; label: string; value: string }[] {
  const items = awayItems(s.draft);
  const out: { step: FormStep; label: string; value: string }[] = [
    { step: "time", label: "Time", value: s.shift ? timeLabel(s.shift) : "Not chosen" },
    { step: "dates", label: OPD_FORM.datesQ, value: items.length ? items.map((i) => i.words).join(", ") : OPD_FORM.noAway },
  ];
  if (more.weekdays.length) out.push({ step: "more", label: OPD_FORM.daysQ, value: s.weekdays.length ? [...s.weekdays].sort((a, b) => a - b).map((d) => WEEKDAY_LONG[d]).join(", ") : "None ticked" });
  if (more.fixedDay) out.push({ step: "more", label: "Same day every week", value: s.fixedDay === null ? OPD_FORM.fixedNone : `Every ${WEEKDAY_LONG[s.fixedDay]}. ${s.fixedWhy.trim()}` });
  return out;
}

/** The existing app calls (each throws on failure, like every app call). */
export type SubmitDeps = {
  save: (body: W.ClinicOpdAvailabilityBody) => Promise<unknown>;
  addRange?: (b: { from: string; to: string }) => Promise<{ range: { status: string } | null }>;
  removeRange?: (id: string) => Promise<unknown>;
  savePref?: (b: W.ClinicRoundPrefBody) => Promise<unknown>;
  askFixedDay?: (b: W.ClinicDayRequestBody) => Promise<unknown>;
};

/**
 * Submit: every answer at once, in this order: stretches taken off, time and
 * single days, new stretches, the round answer, the same-day request. Stops
 * at the first failure with its words.
 */
export async function submitAll(
  input: { a: W.ClinicOpdAvailability; base: AwayDraft; s: FormState; more: MoreAsk; round: W.ClinicMyRound | null | undefined },
  deps: SubmitDeps,
): Promise<{ ok: true; waits: boolean } | { ok: false; error: string }> {
  const { a, base, s, more, round } = input;
  const stretches = Boolean(deps.addRange && deps.removeRange) && a.ranges !== undefined;
  const step = savePlan(base, s.draft);
  const open = a.openDates.filter((d) => (!a.editableFrom || d >= a.editableFrom) && !a.blocked.includes(d));
  let waits = false;
  try {
    if (a.canEdit && stretches) for (const id of step.remove) await deps.removeRange!(id);
    const body: W.ClinicOpdAvailabilityBody = {};
    if (a.canEditDetails && s.shift) body.shift = s.shift;
    if (a.canEdit) body.away = (stretches ? step.days : asDays(s.draft, open)).filter((d) => !a.editableFrom || d >= a.editableFrom).sort();
    await deps.save(body);
    if (a.canEdit && stretches) {
      for (const add of step.add) {
        const x = await deps.addRange!(add);
        if (x.range?.status === "pending") waits = true;
      }
    }
    if (more.weekdays.length && round?.round && deps.savePref && s.shift) {
      const away = roundAway(s.draft, round.round.openDates, round.round.maxUnavailable);
      await deps.savePref({ roundId: round.round.id, timePref: toTimePref(s.shift), weekdays: [...s.weekdays].sort((x, y) => x - y), unavailable: away.dates });
    }
    if (more.fixedDay && s.fixedDay !== null && deps.askFixedDay) await deps.askFixedDay({ weekday: s.fixedDay, reason: s.fixedWhy.trim() });
  } catch (e) {
    return { ok: false, error: messageOf(e) || "Could not save. Check your connection and try again." };
  }
  return { ok: true, waits };
}
