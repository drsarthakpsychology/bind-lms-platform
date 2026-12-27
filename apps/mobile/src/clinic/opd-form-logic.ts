import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import type { AnswerValue, FormField, HowBase } from "@/forms/fields";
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

export type FormStep = "time" | "dates" | "more";

/** The draft the calendar starts from: single days that can still change, and my stretches (an old declined one is left out). */
export function startDraft(a: W.ClinicOpdAvailability): AwayDraft {
  const open = (d: string) => !a.editableFrom || d >= a.editableFrom;
  const ranges = (a.ranges ?? []).filter((g) => g.status !== "declined" || open(g.to));
  return draftFrom(a.away.filter(open), ranges, (g) => canTakeBack(g as W.ClinicOpdAwayRange, a.editableFrom));
}

export const OPD_FORM = {
  title: "My OPD answers",
  timeQ: "Morning, evening or either?",
  datesQ: "Dates you cannot come",
  datesHelp: "Tap a day, or pick Several days in a row for a week or more. Use the arrows for the next month.",
  noDatesLeft: "No OPD dates are left to mark.",
  closed: "Dates away cannot be changed right now. Ask the admin if you need to.",
  daysQ: "Days that suit you",
  daysHelp: "Tick every day that works for you.",
  fixedQ: "Same day every week?",
  fixedHelp: "Only if you must come on one weekday. The admin decides.",
  fixedWhy: "Why",
  fixedNone: "No",
  needWhy: "Write a few words about why.",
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

/** The round answer's dates away: my dates inside the round, up to its most. */
export function roundAway(draft: AwayDraft, roundDates: readonly string[], max: number): { dates: string[]; clipped: boolean } {
  const all = asDays(draft, roundDates).filter((d) => roundDates.includes(d)).sort();
  return { dates: all.slice(0, Math.max(0, max)), clipped: all.length > max };
}

/** The existing app calls (each throws on failure, like every app call). */
export type SubmitDeps = {
  save: (body: W.ClinicOpdAvailabilityBody) => Promise<unknown>;
  addRange?: (b: { from: string; to: string }) => Promise<{ range: { id?: string; status: string } | null }>;
  removeRange?: (id: string) => Promise<unknown>;
  savePref?: (b: W.ClinicRoundPrefBody) => Promise<unknown>;
  askFixedDay?: (b: W.ClinicDayRequestBody) => Promise<unknown>;
};

type Span = { from: string; to: string };
/**
 * Submit pressed again after a failure: a stretch that did go is not taken off or added a second time (the server
 * would refuse it, and the form could never be sent), and one the student has since unmarked comes off again.
 * One memory for one open form; `wanted` are the new stretches marked now. The website has the same rule.
 */
export function onceStretches(): (deps: SubmitDeps, wanted: readonly Span[]) => Promise<SubmitDeps> {
  const gone = new Set<string>();
  const made = new Map<string, { range: { id?: string; status: string } | null }>();
  const key = (x: Span) => `${x.from}|${x.to}`;
  return async (deps, wanted) => {
    const { addRange, removeRange } = deps;
    if (!addRange || !removeRange) return deps;
    const keep = new Set(wanted.map(key));
    for (const [k, v] of [...made]) {
      if (keep.has(k)) continue;
      const off = v.range?.id ? await removeRange(v.range.id).then(() => true, () => false) : true;
      if (off) made.delete(k);
    }
    return {
      ...deps,
      removeRange: async (id) => {
        if (gone.has(id)) return;
        await removeRange(id);
        gone.add(id);
      },
      addRange: async (b) => {
        const had = made.get(key(b));
        if (had) return had;
        const r = await addRange(b);
        made.set(key(b), r);
        return r;
      },
    };
  };
}

/**
 * Submit: every answer at once, in this order: stretches taken off, time and
 * single days, new stretches, the round answer, the same-day request (a first
 * time of day goes last, see timeLast). Stops at the first failure with its words.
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
    // The must-fill form closes as soon as the time of day is saved. When more has to be saved after it, a first
    // answer sends the time LAST, or a later part that fails would fail with nobody seeing it.
    const after = (stretches && a.canEdit && step.add.length > 0) || (more.weekdays.length > 0 && Boolean(round?.round && deps.savePref)) || (more.fixedDay && s.fixedDay !== null);
    const timeLast = !a.shift && Boolean(body.shift) && after;
    if (!timeLast || body.away) await deps.save(timeLast ? { away: body.away } : body);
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
    if (timeLast) await deps.save(body);
  } catch (e) {
    return { ok: false, error: messageOf(e) || "Could not save. Check your connection and try again." };
  }
  return { ok: true, waits };
}

/* ------------------------------------------------- the form's questions */

type Ctx = StepCtx;
type Values = Readonly<Record<string, AnswerValue | undefined>>;
const FIXED = ["1", "2", "3", "4", "5", "6"];

/** One question a screen. Which ones exist, and the rules, are the same as ever (stepGap). */
export function opdFields(ctx: Ctx): FormField[] {
  const { more } = ctx;
  return [
    { key: "time", type: "single_choice", label: OPD_FORM.timeQ, required: ctx.askTime, options: ["morning", "evening", "both"] },
    { key: "dates", type: "long_text", label: OPD_FORM.datesQ, required: ctx.askAway, ...(ctx.askAway ? { help: OPD_FORM.datesHelp } : {}) },
    ...(more.weekdays.length ? [{ key: "weekdays", type: "multiple_choice", label: OPD_FORM.daysQ, required: more.minWeekdays > 0, help: OPD_FORM.daysHelp, options: more.weekdays.map(String) } satisfies FormField] : []),
    ...(more.fixedDay
      ? [
          { key: "fixed", type: "single_choice", label: OPD_FORM.fixedQ, required: false, help: OPD_FORM.fixedHelp, options: ["0", ...FIXED] } satisfies FormField,
          { key: "why", type: "text", label: OPD_FORM.fixedWhy, required: true, showIf: { key: "fixed", is: FIXED } } satisfies FormField,
        ]
      : []),
  ];
}

/** The dates answer: the calendar's draft and the all-days tick, as one string. */
export const writeDates = (draft: AwayDraft, allDays: boolean): string => (marksIn(draft) || allDays ? JSON.stringify({ draft, allDays }) : "");
export function readDates(v: unknown): { draft: AwayDraft; allDays: boolean } {
  try {
    const d = JSON.parse(String(v || "null")) as { draft?: AwayDraft; allDays?: boolean } | null;
    if (d?.draft && Array.isArray(d.draft.days) && Array.isArray(d.draft.spans)) return { draft: d.draft, allDays: d.allDays === true };
  } catch {
    /* not an answer */
  }
  return { draft: { days: [], spans: [] }, allDays: false };
}

/** The saved answers as the form's first ones, and the form's answers as the state Submit works from. */
export const opdStart = (s: FormState): Record<string, AnswerValue> => ({ time: s.shift ?? "", dates: writeDates(s.draft, s.allDays), weekdays: s.weekdays.map(String), fixed: s.fixedDay === null ? "0" : String(s.fixedDay), why: s.fixedWhy });
export function opdState(v: Values): FormState {
  const { draft, allDays } = readDates(v.dates);
  const time = typeof v.time === "string" ? v.time : "";
  const fixed = Number(v.fixed ?? 0);
  return {
    shift: time === "morning" || time === "evening" || time === "both" ? time : null,
    draft,
    allDays: allDays && marksIn(draft) === 0,
    weekdays: (Array.isArray(v.weekdays) ? v.weekdays : []).map(Number),
    fixedDay: fixed > 0 ? fixed : null,
    fixedWhy: typeof v.why === "string" ? v.why : "",
  };
}

/** Words and rules for each question. The dates are drawn by the form itself. */
export function opdHow(ctx: Ctx, timeLabel: (s: W.ClinicOpdShift) => string): Record<"time" | "dates" | "weekdays" | "fixed" | "why", HowBase> {
  const few = stepGap("more", { ...opdState({}), weekdays: [] }, ctx) ?? undefined;
  return {
    time: { names: { morning: timeLabel("morning"), evening: timeLabel("evening"), both: timeLabel("both") }, missing: FORM_WORDS.needTime },
    dates: {
      missing: FORM_WORDS.needAway,
      check: (_v, all) => stepGap("dates", opdState(all), ctx),
      say: (v) => awayItems(readDates(v).draft).map((i) => i.words).join(", ") || OPD_FORM.noAway,
    },
    weekdays: { names: Object.fromEntries(ctx.more.weekdays.map((d) => [String(d), WEEKDAY_LONG[d]!])), missing: few, check: (v) => (v.length < ctx.more.minWeekdays ? (few ?? null) : null) },
    fixed: { names: { "0": OPD_FORM.fixedNone, ...Object.fromEntries(FIXED.map((d) => [d, WEEKDAY_LONG[Number(d)]!])) } },
    why: { max: 300, missing: OPD_FORM.needWhy, check: (v) => (String(v).trim().length < 2 ? OPD_FORM.needWhy : null) },
  };
}
