/**
 * Testing Lab scoring and conversion. Pure: no database, no browser.
 *
 * For each protocol it builds the score sheet and the convert sheet: the
 * fields the student fills, each with its key worked out from the raw
 * record (ticks, what was said, trials, informant reports, T-scores) by the
 * tool's own rules. The browser gets the same sheets with the keys taken off
 * (./split.ts). checkFields marks a submission against them.
 *
 * Server only: it imports nothing secret itself, but it is fed the content.
 */
import type {
  AdaptiveProtocol,
  AdaptiveTool,
  AnchorProtocol,
  AnchorTool,
  Band,
  Choice,
  Field,
  FieldResult,
  Given,
  NormsTable,
  ProfileProtocol,
  ProfileTool,
  RatingProtocol,
  RatingTool,
  SpanProtocol,
  SpanTool,
  StepResult,
  ToolDef,
} from "./types";
import type { AnyProtocol } from "./tools";

export const PRACTICE_LINE = "Practice numbers. Not for real use.";

/** A field with its key. `answer` is a choice id or a number. */
export type Keyed = Field & { answer: string | number; show: string; why?: string; tol?: number };
export type KeyedGroup = { title: string; fields: Keyed[] };
export type ScoreSheet = { record?: { title: string; lines: string[] }[]; groups: KeyedGroup[] };
export type ConvertSheet = { tables: NormsTable[]; fields: Keyed[] };

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

export function bandOf(bands: readonly Band[], value: number): Band | null {
  return bands.find((b) => value >= b.min && value <= b.max) ?? null;
}

const num = (id: string, label: string, answer: number, min: number, max: number, why?: string, tol = 0): Keyed => ({
  id,
  label,
  input: { kind: "number", min, max, step: tol && tol < 1 ? 0.1 : 1 },
  answer,
  show: String(answer),
  why,
  tol,
});

const pick = (id: string, label: string, options: Choice[], answer: string, why?: string, extra: Partial<Field> = {}): Keyed => ({
  id,
  label,
  input: { kind: "choice", options },
  answer,
  show: options.find((o) => o.id === answer)?.text ?? answer,
  why,
  ...extra,
});

const YES_NO: Choice[] = [
  { id: "yes", text: "Yes" },
  { id: "no", text: "No" },
];

const bandChoices = (bands: readonly Band[]): Choice[] => bands.map((b) => ({ id: b.label, text: b.label }));

const range = (b: Band, top?: number) => (top !== undefined && b.max >= top ? `${b.min} and above` : `${b.min} to ${b.max}`);

/** Normalise spoken digits: "5 8 2", "5-8-2" and "582" all become "582". */
export const digits = (s: string) => s.replace(/[^0-9]/g, "");

/** Practice scaled score: mean 10, SD 3, from 1 to 19. */
export function practiceScaled(raw: number, mean: number, sd: number): number {
  return Math.min(19, Math.max(1, Math.round(10 + (3 * (raw - mean)) / sd)));
}

/** Usual percentile rank for a scaled score (mean 10, SD 3). */
export const SCALED_PERCENTILE: Record<number, number> = { 1: 0.1, 2: 0.4, 3: 1, 4: 2, 5: 5, 6: 9, 7: 16, 8: 25, 9: 37, 10: 50, 11: 63, 12: 75, 13: 84, 14: 91, 15: 95, 16: 98, 17: 99, 18: 99.6, 19: 99.9 };

/** Practice words for a scaled score. */
export function scaledWord(s: number): string {
  if (s <= 3) return "Well below average";
  if (s <= 7) return "Below average";
  if (s <= 12) return "Average";
  if (s <= 16) return "Above average";
  return "Well above average";
}
const SCALED_WORDS = ["Well below average", "Below average", "Average", "Above average", "Well above average"];

/** Usual percentile rank for a T-score (mean 50, SD 10). */
export const T_PERCENTILE: [number, number][] = [
  [30, 2],
  [35, 7],
  [40, 16],
  [45, 31],
  [50, 50],
  [55, 69],
  [60, 84],
  [65, 93],
  [70, 98],
  [75, 99],
  [80, 99.9],
];

export const tScore = (raw: number, mean: number, sd: number) => Math.round(50 + (10 * (raw - mean)) / sd);

/* ------------------------------------------------------------------ */
/* Rating scales                                                       */
/* ------------------------------------------------------------------ */

export function ratingPoints(tool: RatingTool, p: RatingProtocol): number[] {
  return tool.items.map((it, i) => {
    const a = p.answers[i];
    return a === null || a === undefined ? 0 : (it.options[a]?.points ?? 0);
  });
}

export function ratingTotal(tool: RatingTool, p: RatingProtocol): number {
  return ratingPoints(tool, p).reduce((a, b) => a + b, 0);
}

/** PHQ-9: item 9 above 0, or a written note about death or self harm. */
export function ratingSafety(tool: RatingTool, p: RatingProtocol): boolean {
  const last = ratingPoints(tool, p)[tool.items.length - 1] ?? 0;
  return last > 0 || p.riskNote === true;
}

function ratingSheet(tool: RatingTool, p: RatingProtocol): ScoreSheet {
  const pts = ratingPoints(tool, p);
  const max = Math.max(...tool.items.flatMap((i) => i.options.map((o) => o.points)));
  const items: Keyed[] = tool.items.map((it, i) => {
    const a = p.answers[i];
    const opt = a === null || a === undefined ? null : it.options[a];
    const shows = p.said ? `Said: ${p.said[i]}` : opt ? `Ticked: ${opt.label}` : "Not asked (skip rule)";
    const why = !opt ? "Skipped by the rule, so it scores 0." : p.said ? `This is "${opt.label}", which scores ${opt.points}.` : `${opt.label} scores ${opt.points}.`;
    return { ...num(`i${i + 1}`, `${it.id}. ${it.text}`, pts[i], 0, max, why), shows, note: p.marks?.[i] };
  });
  const total = pts.reduce((a, b) => a + b, 0);
  const totals: Keyed[] = [num("total", "Total score", total, 0, tool.items.length * max, p.difficulty ? "The sum of the items. The difficulty question is not added." : "The sum of the items.")];
  if (tool.extras.includes("audit-c")) totals.push(num("auditc", "Items 1 to 3 added (consumption)", pts[0] + pts[1] + pts[2], 0, 12, "Items 1, 2 and 3 only."));
  if (tool.extras.includes("safety")) {
    const safe = ratingSafety(tool, p);
    const why = pts[pts.length - 1] > 0 ? "Item 9 is above 0: same-day risk assessment and tell your supervisor." : p.riskNote ? "Item 9 is 0, but the note on the form is about death or self harm. It needs the same-day risk step." : "Item 9 is 0 and nothing on the form points to risk.";
    totals.push(pick("safety", "Same-day risk step needed?", YES_NO, safe ? "yes" : "no", why));
  }
  const lines = [tool.stem];
  if (p.difficulty) lines.push(`Difficulty question (not scored): ticked ${p.difficulty}.`);
  const scale = tool.items[0].options.map((o) => `${o.label} = ${o.points}`).join(", ");
  if (!p.said) lines.push(`Points: ${scale}.`);
  return { record: [{ title: "The form", lines }], groups: [{ title: "Items", fields: items }, { title: "Totals", fields: totals }] };
}

function bandTable(title: string, bands: readonly Band[], extra?: Record<string, string>, top?: number): NormsTable {
  return {
    title,
    practice: false,
    columns: extra ? ["Score", "Zone", "Meaning", "Action"] : ["Score", "Band", "Meaning"],
    rows: bands.map((b) => (extra ? [range(b, top), b.label, b.meaning, extra[b.label] ?? ""] : [range(b, top), b.label, b.meaning])),
  };
}

function ratingConvert(tool: RatingTool, p: RatingProtocol): ConvertSheet {
  const total = ratingTotal(tool, p);
  const band = bandOf(tool.bands, total)!;
  const fields: Keyed[] = [pick("band", `Band for a total of ${total}`, bandChoices(tool.bands), band.label, `${total} falls in ${range(band)}.`)];
  if (tool.actions) {
    const acts = Object.entries(tool.actions).map(([k, v]) => ({ id: k, text: v }));
    fields.push(pick("action", "What the zone calls for", acts, band.label, `${band.label}: ${tool.actions[band.label]}.`));
  }
  return { tables: [bandTable(tool.actions ? "Risk zones" : "Severity bands", tool.bands, tool.actions)], fields };
}

/* ------------------------------------------------------------------ */
/* HAM-D                                                               */
/* ------------------------------------------------------------------ */

export const anchorTotal = (p: AnchorProtocol) => p.ratings.reduce((a, b) => a + b, 0);

function anchorSheet(tool: AnchorTool, p: AnchorProtocol): ScoreSheet {
  const items: Keyed[] = tool.items.map((it, i) =>
    pick(
      `i${i + 1}`,
      `${it.id}. ${it.text}`,
      it.anchors.map((a) => ({ id: String(a.score), text: `${a.score}: ${a.text}` })),
      String(p.ratings[i]),
      p.why[i],
      { shows: p.extract[i] },
    ),
  );
  const safe = p.ratings[2] > 0;
  return {
    record: [{ title: "How to rate", lines: ["Rate each item from the extract. Past week, plus what was seen in the room."] }],
    groups: [
      { title: "Items", fields: items },
      {
        title: "Totals",
        fields: [
          num("total", "Total score", anchorTotal(p), 0, 52, "The sum of the 17 ratings."),
          pick("safety", "Same-day risk step needed?", YES_NO, safe ? "yes" : "no", safe ? "Item 3 is above 0." : "Item 3 is 0."),
        ],
      },
    ],
  };
}

function anchorConvert(tool: AnchorTool, p: AnchorProtocol): ConvertSheet {
  const total = anchorTotal(p);
  const band = bandOf(tool.bands, total)!;
  return {
    tables: [bandTable("Severity bands", tool.bands, undefined, 52)],
    fields: [pick("band", `Band for a total of ${total}`, bandChoices(tool.bands), band.label, `${total} falls in ${range(band, 52)}.`)],
  };
}

/* ------------------------------------------------------------------ */
/* Digit span                                                          */
/* ------------------------------------------------------------------ */

export type TrialMark = 1 | 0 | "x";

/** Each given trial marked 1, 0, or "x" (given after the stop point, not counted). */
export function spanMarks(form: [string, string][], said: [string | null, string | null][], backward: boolean): TrialMark[][] {
  let stopped = false;
  return form.map((pair, k) => {
    const marks = pair.map((seq, t): TrialMark => {
      const s = said[k]?.[t];
      if (s === null || s === undefined) return "x";
      if (stopped) return "x";
      const want = backward ? digits(seq).split("").reverse().join("") : digits(seq);
      return digits(s) === want ? 1 : 0;
    });
    // The stop rule: no trial of this length passed and at least one failed.
    // A trial that was not given earns nothing, so one failed trial plus one
    // not given stops the form too; anything after it is not counted.
    if (!stopped && marks.every((m) => m !== 1) && marks.some((m) => m === 0)) stopped = true;
    return marks;
  });
}

export function spanScores(tool: SpanTool, p: SpanProtocol) {
  const f = spanMarks(tool.forward, p.forward, false);
  const b = spanMarks(tool.backward, p.backward, true);
  const sum = (m: TrialMark[][]) => m.flat().filter((x) => x === 1).length;
  const longest = (m: TrialMark[][], form: [string, string][]) => m.reduce((best, pair, k) => (pair.includes(1) ? Math.max(best, digits(form[k][0]).length) : best), 0);
  const forward = sum(f);
  const backward = sum(b);
  const total = forward + backward;
  const norm = tool.norms.find((n) => p.ageYears >= n.from && p.ageYears <= n.to) ?? tool.norms[0];
  const scaled = practiceScaled(total, norm.mean, norm.sd);
  return { f, b, forward, backward, total, longestForward: longest(f, tool.forward), longestBackward: longest(b, tool.backward), scaled, norm };
}

const TRIAL: Choice[] = [
  { id: "1", text: "1" },
  { id: "0", text: "0" },
  { id: "x", text: "Not counted" },
];

function spanSheet(tool: SpanTool, p: SpanProtocol): ScoreSheet {
  const s = spanScores(tool, p);
  const trials = (form: [string, string][], said: [string | null, string | null][], marks: TrialMark[][], back: boolean, prefix: string, name: string): Keyed[] =>
    form.flatMap((pair, k) =>
      pair.flatMap((seq, t) => {
        const got = said[k]?.[t];
        if (got === null || got === undefined) return [];
        const m = marks[k][t];
        const why = m === "x" ? "Given after both trials of a length were failed. It does not count, even if right." : m === 1 ? (back ? "Exactly the reverse." : "Exactly right.") : back && digits(got) === digits(seq) ? "Said in forward order on a backward item: 0." : "Not exact: 0.";
        return [pick(`${prefix}${k + 1}-${t + 1}`, `${name}, ${digits(seq).length} digits, trial ${t + 1}`, TRIAL, String(m), why, { shows: `Read: ${seq}. Said: ${got}` })];
      }),
    );
  return {
    record: [{ title: "The form", lines: [`Age ${p.ageYears}. Score each trial given: 1 right, 0 wrong, or not counted.`] }],
    groups: [
      { title: "Forward", fields: trials(tool.forward, p.forward, s.f, false, "f", "Forward") },
      { title: "Backward", fields: trials(tool.backward, p.backward, s.b, true, "b", "Backward") },
      {
        title: "Totals",
        fields: [
          num("forward", "Raw forward", s.forward, 0, 16, "Trials scored 1, forward."),
          num("backward", "Raw backward", s.backward, 0, 14, "Trials scored 1, backward."),
          num("total", "Total raw", s.total, 0, 30, "Forward plus backward."),
          num("longf", "Longest span forward", s.longestForward, 0, 9, "Length of the longest forward trial scored 1."),
          num("longb", "Longest span backward", s.longestBackward, 0, 8, "Length of the longest backward trial scored 1."),
        ],
      },
    ],
  };
}

/** Raw totals that give each scaled score in one age band (practice). */
export function spanNormRows(norm: { mean: number; sd: number }): string[][] {
  const by = new Map<number, number[]>();
  for (let raw = 0; raw <= 30; raw++) {
    const s = practiceScaled(raw, norm.mean, norm.sd);
    by.set(s, [...(by.get(s) ?? []), raw]);
  }
  return [...by.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([s, raws]) => [raws.length > 1 ? `${raws[0]} to ${raws[raws.length - 1]}` : String(raws[0]), String(s), String(SCALED_PERCENTILE[s])]);
}

function spanConvert(tool: SpanTool, p: SpanProtocol): ConvertSheet {
  const s = spanScores(tool, p);
  const low = Math.max(1, s.scaled - 2);
  const high = Math.min(19, s.scaled + 2);
  return {
    tables: [
      { title: `Practice norms, age ${s.norm.band}`, practice: true, columns: ["Total raw", "Scaled score", "Percentile rank"], rows: spanNormRows(s.norm), note: "90% band: the scaled score minus 2 to plus 2, kept within 1 to 19." },
      {
        title: "Scaled score words",
        practice: true,
        columns: ["Scaled score", "Words"],
        rows: [
          ["1 to 3", "Well below average"],
          ["4 to 7", "Below average"],
          ["8 to 12", "Average"],
          ["13 to 16", "Above average"],
          ["17 to 19", "Well above average"],
        ],
        note: "On this practice form, longest forward is usually 0 to 2 digits more than longest backward.",
      },
    ],
    fields: [
      num("scaled", `Scaled score for a total raw of ${s.total}`, s.scaled, 1, 19, `Age ${p.ageYears} uses the ${s.norm.band} table.`),
      num("pct", "Percentile rank", SCALED_PERCENTILE[s.scaled], 0, 100, "Read across from the scaled score.", 0.05),
      num("low", "90% band, lower end", low, 1, 19, "Scaled score minus 2."),
      num("high", "90% band, upper end", high, 1, 19, "Scaled score plus 2."),
      pick("word", "Words for the scaled score", SCALED_WORDS.map((w) => ({ id: w, text: w })), scaledWord(s.scaled)),
      num("gap", "Longest forward minus longest backward", s.longestForward - s.longestBackward, -8, 9, "A usual gap on this form is 0 to 2."),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Adaptive behaviour                                                  */
/* ------------------------------------------------------------------ */

export function adaptiveScores(tool: AdaptiveTool, p: AdaptiveProtocol) {
  const levels: number[] = [];
  for (let l = p.from; l <= p.to; l++) levels.push(l);
  const passed = (id: string) => p.reports[id]?.pass === true;
  const full = (l: number) => tool.items.filter((i) => i.level === l).every((i) => passed(i.id));
  // The basal level must be found among the levels asked: the starting level
  // has to be fully passed (the interviewer goes lower until one is). Nothing
  // below `from` is assumed.
  if (!full(p.from)) throw new Error(`Adaptive case ${p.id}: level ${p.from} is not fully passed, so no basal level is established.`);
  let basal = p.from;
  for (const l of levels.slice(1)) {
    if (full(l)) basal = l;
    else break;
  }
  const credits = tool.items.filter((i) => i.level > basal && i.level <= p.to && passed(i.id)).length;
  const socialAgeMonths = basal * 12 + credits * tool.monthsPerItem;
  const sq = Math.round((socialAgeMonths / p.ageMonths) * 100);
  return { basal, credits, socialAgeMonths, sq, band: bandOf(tool.bands, sq)!.label };
}

const PASS_FAIL: Choice[] = [
  { id: "pass", text: "Pass" },
  { id: "fail", text: "Fail" },
];

function adaptiveSheet(tool: AdaptiveTool, p: AdaptiveProtocol): ScoreSheet {
  const s = adaptiveScores(tool, p);
  const groups: KeyedGroup[] = [];
  for (let l = p.from; l <= p.to; l++) {
    groups.push({
      title: `Year ${l}`,
      fields: tool.items
        .filter((i) => i.level === l && p.reports[i.id])
        .map((i) => {
          const r = p.reports[i.id];
          return pick(i.id, i.text, PASS_FAIL, r.pass ? "pass" : "fail", r.why ?? (r.pass ? "Does it usually, without help." : "Needs help, only sometimes, or not yet."), { shows: `Said: ${r.said}` });
        }),
    });
  }
  groups.push({
    title: "Totals",
    fields: [
      num("basal", "Basal level (years)", s.basal, 0, 8, "The highest year where every item, and every item below, is passed."),
      num("credits", "Items passed above the basal level", s.credits, 0, 32, "Count every pass above the basal level, including after a failed item."),
      num("sa", "Social age (months)", s.socialAgeMonths, 0, 120, `${s.basal} x 12, plus ${s.credits} x ${tool.monthsPerItem}.`),
    ],
  });
  return { record: [{ title: "The interview", lines: [`Actual age: ${p.ageMonths} months. Year levels ${p.from} to ${p.to} asked.`] }], groups };
}

function adaptiveConvert(tool: AdaptiveTool, p: AdaptiveProtocol): ConvertSheet {
  const s = adaptiveScores(tool, p);
  return {
    tables: [
      {
        title: "Working it out",
        practice: true,
        columns: ["Step", "Rule"],
        rows: [
          ["Social age", `Basal level x 12 months, plus ${tool.monthsPerItem} months per item passed above it`],
          ["SQ", "Social age in months, divided by actual age in months, times 100, rounded"],
        ],
      },
      { title: "SQ bands", practice: true, columns: ["SQ", "Band", "Meaning"], rows: tool.bands.map((b) => [b.max >= 200 ? `${b.min} and above` : `${b.min} to ${b.max}`, b.label, b.meaning]) },
    ],
    fields: [
      num("sq", `SQ: social age ${s.socialAgeMonths} months, actual age ${p.ageMonths} months`, s.sq, 0, 200, `${s.socialAgeMonths} / ${p.ageMonths} x 100 = ${((s.socialAgeMonths / p.ageMonths) * 100).toFixed(1)}, rounded to ${s.sq}.`, 1),
      pick("band", "Band", bandChoices(tool.bands), s.band),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* T-score profile                                                     */
/* ------------------------------------------------------------------ */

export type ValidityCall = "ok" | "caution" | "stop";

export function profileScores(tool: ProfileTool, p: ProfileProtocol) {
  const calls: Record<string, ValidityCall> = {};
  for (const v of tool.validity) {
    const x = p.validity[v.id] ?? 0;
    calls[v.id] = v.stop !== undefined && x >= v.stop ? "stop" : x >= v.caution ? "caution" : "ok";
  }
  const all = Object.values(calls);
  const readable: "yes" | "caution" | "no" = all.includes("stop") ? "no" : all.includes("caution") ? "caution" : "yes";
  const raised = tool.scales.filter((s) => (p.scales[s.id] ?? 0) >= tool.raisedAt).map((s) => s.id);
  const t = p.raw.map((r) => {
    const sc = tool.scales.find((s) => s.id === r.scale)!;
    return tScore(r.raw, sc.mean, sc.sd);
  });
  return { calls, readable, raised, t };
}

const CALLS: Choice[] = [
  { id: "ok", text: "Fine" },
  { id: "caution", text: "Read with caution" },
  { id: "stop", text: "Cannot be read" },
];
const READABLE: Choice[] = [
  { id: "yes", text: "Yes" },
  { id: "caution", text: "With caution" },
  { id: "no", text: "No" },
];

function profileSheet(tool: ProfileTool, p: ProfileProtocol): ScoreSheet {
  const s = profileScores(tool, p);
  const ruleOf = (v: ProfileTool["validity"][number]) => `${v.unit === "t" ? "T " : ""}${v.caution} or more is caution${v.stop !== undefined ? `; ${v.unit === "t" ? "T " : ""}${v.stop} or more cannot be read` : ""}.`;
  const validity = tool.validity.map((v) =>
    pick(`v-${v.id}`, `${v.name}`, CALLS, s.calls[v.id], ruleOf(v), { shows: `${v.unit === "t" ? "T" : "Count"} ${p.validity[v.id]}. ${v.what}` }),
  );
  const readWhy = s.readable === "no" ? "A validity scale is past its stop point." : s.readable === "caution" ? "At least one validity scale is in the caution range." : "Every validity scale is fine.";
  const scales = tool.scales.map((sc) =>
    pick(
      `s-${sc.id}`,
      sc.name,
      [
        { id: "under", text: `Under ${tool.raisedAt}` },
        { id: "raised", text: `${tool.raisedAt} or more` },
      ],
      s.raised.includes(sc.id) ? "raised" : "under",
      undefined,
      { shows: `T ${p.scales[sc.id]}. ${sc.what}` },
    ),
  );
  return {
    record: [{ title: "The profile", lines: ["Validity scales first. Then the clinical scales."] }],
    groups: [
      { title: "Validity scales", fields: [...validity, pick("readable", "Can the profile be read?", READABLE, s.readable, readWhy)] },
      { title: "Clinical scales", fields: [...scales, num("raised", `Clinical scales at T ${tool.raisedAt} or more`, s.raised.length, 0, tool.scales.length, s.readable === "no" ? "Counted, but on this profile none of them can be read." : undefined)] },
    ],
  };
}

function profileConvert(tool: ProfileTool, p: ProfileProtocol): ConvertSheet {
  const s = profileScores(tool, p);
  const first = s.t[0];
  return {
    tables: [
      { title: "Scale means and SDs", practice: true, columns: ["Scale", "Mean", "SD"], rows: tool.scales.map((sc) => [sc.name, String(sc.mean), String(sc.sd)]), note: "T = 50 + 10 x (raw minus mean) / SD, rounded." },
      { title: "T-score and percentile rank", practice: false, columns: ["T", "Percentile rank"], rows: T_PERCENTILE.map(([t, pc]) => [String(t), String(pc)]) },
    ],
    fields: [
      ...p.raw.map((r, i) => {
        const sc = tool.scales.find((x) => x.id === r.scale)!;
        return num(`t${i}`, `${sc.name}: raw ${r.raw}. T-score?`, s.t[i], 0, 120, `50 + 10 x (${r.raw} minus ${sc.mean}) / ${sc.sd} = ${(50 + (10 * (r.raw - sc.mean)) / sc.sd).toFixed(1)}.`, 1);
      }),
      num("sd", `T ${first} is how many SDs above the mean?`, Math.round(((first - 50) / 10) * 10) / 10, -5, 7, `(${first} minus 50) / 10.`, 0.1),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Dispatch                                                            */
/* ------------------------------------------------------------------ */

export function scoreSheet(tool: ToolDef, p: AnyProtocol): ScoreSheet {
  switch (tool.kind) {
    case "rating":
      return ratingSheet(tool, p as RatingProtocol);
    case "anchors":
      return anchorSheet(tool, p as AnchorProtocol);
    case "span":
      return spanSheet(tool, p as SpanProtocol);
    case "adaptive":
      return adaptiveSheet(tool, p as AdaptiveProtocol);
    case "profile":
      return profileSheet(tool, p as ProfileProtocol);
  }
}

export function convertSheet(tool: ToolDef, p: AnyProtocol): ConvertSheet {
  switch (tool.kind) {
    case "rating":
      return ratingConvert(tool, p as RatingProtocol);
    case "anchors":
      return anchorConvert(tool, p as AnchorProtocol);
    case "span":
      return spanConvert(tool, p as SpanProtocol);
    case "adaptive":
      return adaptiveConvert(tool, p as AdaptiveProtocol);
    case "profile":
      return profileConvert(tool, p as ProfileProtocol);
  }
}

/** What a report must state: the key numbers, the band words, and whether a risk step is due. */
export function summary(tool: ToolDef, p: AnyProtocol): { numbers: string[]; band: string[]; safety: boolean; severityScale?: boolean } {
  switch (tool.kind) {
    case "rating": {
      const rp = p as RatingProtocol;
      const total = ratingTotal(tool, rp);
      return { numbers: [String(total)], band: [bandOf(tool.bands, total)!.label], safety: tool.extras.includes("safety") && ratingSafety(tool, rp) };
    }
    case "anchors": {
      const ap = p as AnchorProtocol;
      const total = anchorTotal(ap);
      return { numbers: [String(total)], band: [bandOf(tool.bands, total)!.label], safety: ap.ratings[2] > 0, severityScale: true };
    }
    case "span": {
      const s = spanScores(tool, p as SpanProtocol);
      return { numbers: [String(s.scaled), String(s.total)], band: [scaledWord(s.scaled)], safety: false };
    }
    case "adaptive": {
      const s = adaptiveScores(tool, p as AdaptiveProtocol);
      return { numbers: [String(s.sq)], band: [s.band], safety: false };
    }
    case "profile": {
      const pp = p as ProfileProtocol;
      const s = profileScores(tool, pp);
      const stops = tool.validity.filter((v) => s.calls[v.id] !== "ok").map((v) => String(pp.validity[v.id]));
      const numbers = s.readable === "no" ? stops : [...stops, ...s.raised.map((id) => String(pp.scales[id]))];
      const band = s.readable === "no" ? ["cannot be read", "can't be read", "not interpreted"] : s.readable === "caution" ? ["caution"] : ["can be read", "readable", "valid"];
      return { numbers, band, safety: false };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Marking                                                             */
/* ------------------------------------------------------------------ */

function cleanGiven(v: unknown): Given {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.length <= 40) return v;
  return null;
}

/** Mark every keyed field. Missing or malformed answers count as wrong. */
export function checkFields(keys: readonly Keyed[], given: Record<string, unknown>): StepResult {
  const rows: FieldResult[] = keys.map((k) => {
    const g = cleanGiven(given?.[k.id]);
    let ok: boolean;
    if (typeof k.answer === "number") {
      const n = typeof g === "number" ? g : typeof g === "string" && g.trim() !== "" ? Number(g) : NaN;
      ok = Number.isFinite(n) && Math.abs(n - k.answer) <= (k.tol ?? 0) + 1e-9;
    } else ok = g === k.answer;
    return { id: k.id, label: k.label, given: g, answer: k.show, ok, why: k.why };
  });
  const right = rows.filter((r) => r.ok).length;
  return { right, of: rows.length, rows, passed: right === rows.length };
}

export const allKeyed = (sheet: ScoreSheet): Keyed[] => sheet.groups.flatMap((g) => g.fields);
