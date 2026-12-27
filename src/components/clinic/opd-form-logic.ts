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
import type { AnswerValue, FormField, HowBase } from "@/lib/forms/fields";
import { asDays, awayItems, FORM_WORDS, marksIn, savePlan, type AwayDraft } from "./away-cal";
import { WEEKDAYS } from "./format";
import { tooFewLine } from "./round-format";

export type FormStep = "time" | "dates" | "more";

export const OPD_FORM = {
  title: "My OPD answers",
  timeQ: "Morning, evening or either?",
  datesQ: "Dates you cannot come",
  datesHelp: "Tap a day, or pick Several days in a row for a week or more. Use the arrows for the next month.",
  noDatesLeft: "No OPD dates are left to mark.",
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
  noAway: FORM_WORDS.noAway,
  notYet: FORM_WORDS.notYet,
  roundClipped: (max: number) => `This round takes up to ${max} dates. The first ${max} go to it; all your dates are saved.`,
  wait: "Waiting for the admin",
} as const;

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

/** The round answer's dates away: my dates inside the round, up to its most. */
export function roundAway(draft: AwayDraft, roundDates: readonly string[], max: number): { dates: string[]; clipped: boolean } {
  const all = asDays(draft, roundDates).filter((d) => roundDates.includes(d)).sort();
  return { dates: all.slice(0, Math.max(0, max)), clipped: all.length > max };
}

/**
 * Submit pressed again after a failure: a stretch that did go is not taken off or added a second time (the server
 * would refuse it, and the form could never be sent), and one he has since unmarked comes off again.
 */
export function onceStretches(): (st: NonNullable<SubmitDeps["stretch"]>, wanted: readonly { from: string; to: string }[]) => Promise<NonNullable<SubmitDeps["stretch"]>> {
  const gone = new Set<string>();
  const made = new Map<string, { range: { id: string; status: string } | null }>();
  const key = (x: { from: string; to: string }) => `${x.from}|${x.to}`;
  return async (st, wanted) => {
    const keep = new Set(wanted.map(key));
    for (const [k, v] of [...made]) {
      if (keep.has(k)) continue;
      const r = v.range ? await st.remove(v.range.id).catch(() => null) : null;
      if (!v.range || r?.ok) made.delete(k);
    }
    return {
      remove: async (id) => {
        if (gone.has(id)) return { ok: true, data: null };
        const r = await st.remove(id);
        if (r.ok) gone.add(id);
        return r;
      },
      add: async (b) => {
        const had = made.get(key(b));
        if (had) return { ok: true, data: had };
        const r = await st.add(b);
        if (r.ok) made.set(key(b), { range: r.data.range });
        return r;
      },
    };
  };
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
 * answer, the same-day request (a first time of day goes last, see timeLast).
 * Stops at the first failure with its words.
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
  // The must-fill form closes as soon as the time of day is saved. When more has to be saved after it, a first
  // answer sends the time LAST, or a later part that fails would fail with nobody seeing it.
  const after = (stretches && a.canEdit && step.add.length > 0) || (more.weekdays.length > 0 && Boolean(round?.round && deps.savePref)) || (more.fixedDay && s.fixedDay !== null);
  const timeLast = !a.shift && Boolean(body.shift) && after;
  if (!timeLast || body.away) {
    const r = await call(deps.save(timeLast ? { away: body.away } : body));
    if (!r.ok) return fail(r.error);
  }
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
  if (timeLast) {
    const r = await call(deps.save(body));
    if (!r.ok) return fail(r.error);
  }
  return { ok: true, waits };
}

/* ------------------------------------------------- the form's questions */

type Ctx = Parameters<typeof stepGap>[2];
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
export function opdHow(ctx: Ctx, timeLabel: (s: ClinicOpdShift) => string): Record<"time" | "dates" | "weekdays" | "fixed" | "why", HowBase> {
  const few = stepGap("more", { ...opdState({}), weekdays: [] }, ctx) ?? undefined;
  return {
    time: { names: { morning: timeLabel("morning"), evening: timeLabel("evening"), both: timeLabel("both") }, missing: FORM_WORDS.needTime },
    dates: {
      missing: FORM_WORDS.needAway,
      check: (_v, all) => stepGap("dates", opdState(all), ctx),
      say: (v) => awayItems(readDates(v).draft).map((i) => i.words).join(", ") || OPD_FORM.noAway,
    },
    weekdays: { names: Object.fromEntries(ctx.more.weekdays.map((d) => [String(d), WEEKDAYS[d]!])), missing: few, check: (v) => (v.length < ctx.more.minWeekdays ? (few ?? null) : null) },
    fixed: { names: { "0": OPD_FORM.fixedNone, ...Object.fromEntries(FIXED.map((d) => [d, WEEKDAYS[Number(d)]!])) } },
    why: { max: 300, missing: OPD_FORM.needWhy, check: (v) => (String(v).trim().length < 2 ? OPD_FORM.needWhy : null) },
  };
}
