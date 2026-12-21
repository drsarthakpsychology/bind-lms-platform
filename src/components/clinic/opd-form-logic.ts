/**
 * The ONE student OPD form (owner, 21 Dec 2026), pure rules shared by the
 * page, the must-fill pop-up and the tests. One question per screen:
 *
 *   1. Morning, evening or either (required)
 *   2. Dates you cannot come, or "I can come on all OPD days" (one required)
 *   3. The further questions that exist: days that suit you (while a round
 *      is taking answers) and "same day every week" (optional). Left out when
 *      there is nothing to ask.
 *   4. Review: everything on one card with Change per step, then Submit.
 *
 * Submit saves everything at once with the existing calls. After it: a
 * summary with Change until the admin's last day; after that day, read only.
 * The last day never locks out a student who has not filled yet (the server
 * sends `locked` only for a filled answer).
 */
import type { ClinicMyRound, ClinicMyTeam, ClinicOpdAvailability, ClinicOpdShift, ClinicTimePref } from "@/lib/app-api/contract";
import { asDays, awayItems, FORM_WORDS, marksIn, savePlan, type AwayDraft } from "./away-cal";
import { WEEKDAYS } from "./format";
import { tooFewLine } from "./round-format";

export type FormStep = "time" | "dates" | "more" | "review";

export const OPD_FORM = {
  title: "Your OPD form",
  stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
  timeQ: "Morning, evening or either?",
  datesQ: "Dates you cannot come",
  datesHelp: "Tap a day, or pick Several days in a row for a week or more. Use the arrows for the next month.",
  noDatesLeft: "No OPD dates are left to mark.",
  moreQ: "A few more questions",
  daysQ: "Days that suit you",
  daysHelp: "Tick every day that works for you.",
  daysSaved: "Days that suit you are saved. Only the admin can change them now.",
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
  summaryTitle: "Your OPD answers",
  locked: "Ask the admin to change it.",
  allDays: FORM_WORDS.allDays,
  noAway: FORM_WORDS.noAway,
  notYet: FORM_WORDS.notYet,
  roundClipped: (max: number) => `This round takes up to ${max} dates. The first ${max} go to it; all your dates are saved.`,
  wait: "Waiting for the admin",
} as const;

export const SHIFT_CHOICES: { id: ClinicOpdShift; pref: ClinicTimePref }[] = [
  { id: "morning", pref: "morning" },
  { id: "evening", pref: "evening" },
  { id: "both", pref: "either" },
];

export const toTimePref = (s: ClinicOpdShift): ClinicTimePref => (s === "both" ? "either" : s);
export const fromTimePref = (p: ClinicTimePref | null | undefined): ClinicOpdShift | null => (p ? (p === "either" ? "both" : p) : null);

/** What the further-questions step asks. */
export type MoreAsk = { weekdays: number[]; minWeekdays: number; fixedDay: boolean };

/** Days that suit you: only while the round takes answers and the student can still send theirs. */
export function asksWeekdays(round: ClinicMyRound | null | undefined): boolean {
  return Boolean(round?.ready && round.round && round.round.status === "open" && round.canEdit && round.round.weekdays.length > 0);
}

/** Same day every week: the team rotation (not a round), with a time of day, and no request waiting or approved. */
export function asksFixedDay(team: (ClinicMyTeam & { mode?: string }) | null | undefined): boolean {
  return Boolean(team?.ready && team.batch && team.mode !== "round" && team.canRequest);
}

export function moreAsk(round: ClinicMyRound | null | undefined, team: (ClinicMyTeam & { mode?: string }) | null | undefined): MoreAsk {
  const w = asksWeekdays(round);
  return { weekdays: w ? round!.round!.weekdays : [], minWeekdays: w ? round!.round!.minWeekdays : 0, fixedDay: asksFixedDay(team) };
}

/** The steps, in order. Step 3 is left out when there is nothing more to ask. */
export function stepsFor(more: MoreAsk): FormStep[] {
  return more.weekdays.length || more.fixedDay ? ["time", "dates", "more", "review"] : ["time", "dates", "review"];
}

export type FormState = { shift: ClinicOpdShift | null; draft: AwayDraft; allDays: boolean; weekdays: number[]; fixedDay: number | null; fixedWhy: string };

/** Which view: nothing to fill yet, read only, the summary with Change, or the steps. */
export function formView(a: ClinicOpdAvailability, round: ClinicMyRound | null | undefined): "notYet" | "locked" | "summary" | "fill" {
  if (a.datesSet === false) return "notYet";
  if (a.locked) return "locked";
  const filled = Boolean(a.shift) && !(asksWeekdays(round) && !round?.pref);
  return filled ? "summary" : "fill";
}

/** What stops Next on a step (null: Next can go). */
export function stepGap(step: FormStep, s: FormState, ctx: { askTime: boolean; askAway: boolean; more: MoreAsk }): string | null {
  if (step === "time") return ctx.askTime && !s.shift ? FORM_WORDS.needTime : null;
  if (step === "dates") return ctx.askAway && marksIn(s.draft) === 0 && !s.allDays ? FORM_WORDS.needAway : null;
  if (step === "more") {
    if (ctx.more.weekdays.length && s.weekdays.length < ctx.more.minWeekdays) return tooFewLine(ctx.more.minWeekdays);
    if (ctx.more.fixedDay && s.fixedDay !== null && s.fixedWhy.trim().length < 2) return OPD_FORM.needWhy;
    return null;
  }
  return null;
}

/** The first step with something missing (review when none). */
export function firstGap(steps: readonly FormStep[], s: FormState, ctx: Parameters<typeof stepGap>[2]): FormStep {
  return steps.find((st) => st !== "review" && stepGap(st, s, ctx)) ?? "review";
}

/** The round answer's dates away: my dates inside the round, up to its most. */
export function roundAway(draft: AwayDraft, roundDates: readonly string[], max: number): { dates: string[]; clipped: boolean } {
  const all = asDays(draft, roundDates).filter((d) => roundDates.includes(d)).sort();
  return { dates: all.slice(0, Math.max(0, max)), clipped: all.length > max };
}

/** The review card lines, one per step. */
export function reviewLines(s: FormState, more: MoreAsk, timeLabel: (s: ClinicOpdShift) => string): { step: FormStep; label: string; value: string }[] {
  const items = awayItems(s.draft);
  const out: { step: FormStep; label: string; value: string }[] = [
    { step: "time", label: "Time", value: s.shift ? timeLabel(s.shift) : "Not chosen" },
    { step: "dates", label: OPD_FORM.datesQ, value: items.length ? items.map((i) => i.words).join(", ") : OPD_FORM.noAway },
  ];
  if (more.weekdays.length) out.push({ step: "more", label: OPD_FORM.daysQ, value: s.weekdays.length ? [...s.weekdays].sort((a, b) => a - b).map((d) => WEEKDAYS[d]).join(", ") : "None ticked" });
  if (more.fixedDay) out.push({ step: "more", label: "Same day every week", value: s.fixedDay === null ? OPD_FORM.fixedNone : `Every ${WEEKDAYS[s.fixedDay]}. ${s.fixedWhy.trim()}` });
  return out;
}

type R<T = unknown> = { ok: true; data: T } | { ok: false; error: string; code?: string };

export type SubmitDeps = {
  save: (body: { shift?: ClinicOpdShift; away?: string[] }) => Promise<R>;
  stretch?: { add: (b: { from: string; to: string }) => Promise<R<{ range: { id: string; status: string } | null }>>; remove: (id: string) => Promise<R> };
  savePref?: (b: { roundId: string; timePref: ClinicTimePref; weekdays: number[]; unavailable: string[] }) => Promise<R>;
  askFixedDay?: (b: { weekday: number; reason: string }) => Promise<R>;
};

/**
 * Submit: every answer at once, with the existing calls, in this order:
 * stretches taken off, time and single days, new stretches, the round
 * answer, the same-day request. Stops at the first failure with its words.
 */
export async function submitAll(
  input: { a: ClinicOpdAvailability; base: AwayDraft; s: FormState; more: MoreAsk; round: ClinicMyRound | null | undefined },
  deps: SubmitDeps,
): Promise<{ ok: true; waits: boolean } | { ok: false; error: string }> {
  const { a, base, s, more, round } = input;
  const stretches = Boolean(deps.stretch) && a.ranges !== undefined;
  const step = savePlan(base, s.draft);
  const open = a.openDates.filter((d) => d >= a.editableFrom && !a.blocked.includes(d));
  const fail = (e: string) => ({ ok: false as const, error: e || "Could not save. Check your connection and try again." });
  const call = async <T>(p: Promise<R<T>>): Promise<R<T>> => p.catch(() => ({ ok: false as const, error: "" }));
  if (a.canEdit && stretches) {
    for (const id of step.remove) {
      const r = await call(deps.stretch!.remove(id));
      if (!r.ok) return fail(r.error);
    }
  }
  const body: { shift?: ClinicOpdShift; away?: string[] } = {};
  if (a.canEditDetails && s.shift) body.shift = s.shift;
  if (a.canEdit) body.away = (stretches ? step.days : asDays(s.draft, open)).filter((d) => d >= a.editableFrom).sort();
  const r = await call(deps.save(body));
  if (!r.ok) return fail(r.error);
  let waits = false;
  if (a.canEdit && stretches) {
    for (const add of step.add) {
      const x = await call(deps.stretch!.add(add));
      if (!x.ok) return fail(x.error);
      if (x.data.range?.status === "pending") waits = true;
    }
  }
  if (more.weekdays.length && round?.round && deps.savePref && s.shift) {
    const away = roundAway(s.draft, round.round.openDates, round.round.maxUnavailable);
    const p = await call(deps.savePref({ roundId: round.round.id, timePref: toTimePref(s.shift), weekdays: [...s.weekdays].sort((x, y) => x - y), unavailable: away.dates }));
    if (!p.ok) return fail(p.error);
  }
  if (more.fixedDay && s.fixedDay !== null && deps.askFixedDay) {
    const f = await call(deps.askFixedDay({ weekday: s.fixedDay, reason: s.fixedWhy.trim() }));
    if (!f.ok) return fail(f.error);
  }
  return { ok: true, waits };
}
