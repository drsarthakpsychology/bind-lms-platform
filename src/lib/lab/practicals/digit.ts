/**
 * Practical 6: digit span, forwards against backwards. The trial logic is
 * the older Lab task's, kept as it was: digits shown one a second, two tries
 * at each length, forwards from 3 digits and backwards from 2, up to 10, and
 * a direction stops when both tries at one length are wrong. The span is the
 * longest length passed (either try right). New here: one practice try before
 * each direction, never scored.
 *
 * The plan holds every try up to 10 digits; the task skips the rest of a
 * direction once the stop rule is met (spanNext), so the stored rows are only
 * the tries the student really did.
 */
import type { Planned, Practical, RunMode, RunSummary, TrialRow } from "../practical";
import { digitSequence, spanCorrect, spanFromTrials, spanShouldStop } from "../scoring";
import { seeded } from "../trials";
import { pairedNumbers, pairedPlan, type PairedOpts } from "./shared";

export const SPAN_MAX = 10;
export const SPAN_START = { forward: 3, backward: 2 } as const;
/** Each digit is on for 750 ms, then a 250 ms blank: one digit a second, as before. */
export const DIGIT_ON_MS = 750;
export const DIGIT_OFF_MS = 250;
/** One digit: the smallest gap in span that counts as backwards being shorter. */
export const SPAN_MARGIN = 1;
const TRIES = 2;
const PRACTICE_LEN = { forward: 3, backward: 2 } as const;
const CONDITIONS = [
  { id: "forward", label: "Forwards" },
  { id: "backward", label: "Backwards" },
];
type Dir = "forward" | "backward";

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const one = (dir: Dir, len: number, p: boolean): Planned => ({ c: dir, b: len, p, stim: { t: "digits", digits: digitSequence(len, rand), backward: dir === "backward", onMs: DIGIT_ON_MS, offMs: DIGIT_OFF_MS }, answer: "", pads: [], fore: 600 });
  const out: Planned[] = [];
  for (const dir of ["forward", "backward"] as const) {
    out.push(one(dir, PRACTICE_LEN[dir], true));
    for (let len = SPAN_START[dir]; len <= SPAN_MAX; len++) for (let k = 0; k < TRIES; k++) out.push(one(dir, len, false));
  }
  return out;
}

/** The typed answer as stored: digits only, at most 12. */
export const typedDigits = (typed: string): string => typed.replace(/\D/g, "").slice(0, 12);

/** One finished try, as stored. */
export function spanRow(t: Planned, typed: string): TrialRow {
  const shown = t.stim.t === "digits" ? t.stim.digits : [];
  const row: TrialRow = { c: t.c, b: t.b, ok: spanCorrect(shown, typed, t.c === "backward"), s: shown.join(""), r: typedDigits(typed) };
  if (t.p) row.p = true;
  return row;
}

/**
 * Right or wrong, worked out again from the digits shown and typed; the device's own `ok` is not trusted.
 * A row without both is wrong.
 */
export function spanRight(r: TrialRow): boolean {
  if (typeof r.s !== "string" || typeof r.r !== "string" || !/^\d+$/.test(r.s)) return false;
  const want = r.c === "backward" ? [...r.s].reverse().join("") : r.s;
  return r.r === want;
}

const asTries = (rows: readonly TrialRow[], dir: string) => rows.filter((r) => !r.p && r.c === dir).map((r) => ({ length: r.b, correct: spanRight(r) }));

/**
 * Which try comes next, after the try at `at` was answered (rows include it).
 * Both tries at one length wrong: the direction stops and the next direction
 * starts (with its practice try). Returns plan.length when the run is over.
 */
export function spanNext(plan: readonly Planned[], rows: readonly TrialRow[], at: number): number {
  const t = plan[at];
  if (!t) return plan.length;
  if (!t.p && spanShouldStop(asTries(rows, t.c), t.b)) {
    const next = plan.findIndex((x, i) => i > at && x.c !== t.c);
    return next < 0 ? plan.length : next;
  }
  return at + 1;
}

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const fwd = asTries(rows, "forward");
  const back = asTries(rows, "backward");
  const forward = spanFromTrials(fwd);
  const backward = spanFromTrials(back);
  const right = (xs: { correct: boolean }[]) => xs.filter((x) => x.correct).length;
  const usable = fwd.length >= TRIES && back.length >= TRIES;
  const cond = (id: string, label: string, xs: { correct: boolean }[], span: number) => ({ id, label, n: xs.length, kept: xs.length, errors: xs.length - right(xs), tooFast: 0, tooSlow: 0, mean: span, sd: 0 });
  return {
    mode,
    conditions: [cond("forward", "Forwards", fwd, forward), cond("backward", "Backwards", back, backward)],
    measures: { forward, backward, gap: forward - backward, forwardRight: right(fwd), backwardRight: right(back), forwardTries: fwd.length, backwardTries: back.length },
    diff: usable ? forward - backward : null,
    usable,
  };
}

/** A made-up but realistic run: the chance of a right answer falls as the list gets longer, and faster backwards. */
function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const chance = (dir: Dir, len: number) => {
    const easy = dir === "forward" ? 5 : 3;
    return len <= easy ? 0.95 : Math.max(0.05, 0.95 - (len - easy) * (dir === "forward" ? 0.22 : 0.27));
  };
  const p = plan(seed);
  const rows: TrialRow[] = [];
  let at = p.findIndex((t) => !t.p);
  while (at >= 0 && at < p.length) {
    const t = p[at];
    if (t.p) {
      at += 1;
      continue;
    }
    const shown = t.stim.t === "digits" ? t.stim.digits : [];
    const want = t.c === "backward" ? [...shown].reverse() : shown;
    const ok = rand() < chance(t.c as Dir, t.b);
    // A wrong answer swaps two neighbouring digits, the most common slip.
    const typed = ok ? want.join("") : [...want.slice(0, -2), want[want.length - 1], want[want.length - 2]].join("");
    rows.push(spanRow(t, typed));
    at = spanNext(p, rows, at);
  }
  return rows;
}

/** Sample participants: [span backwards, span forwards]. Made up for practice. */
const GROUP: [number, number][] = [
  [5, 7],
  [4, 6],
  [5, 6],
  [4, 7],
  [6, 6],
  [5, 8],
  [3, 5],
];

function paired(s: RunSummary): PairedOpts {
  return {
    first: "Backwards",
    second: "Forwards",
    unit: " digits",
    own: s.usable ? { first: s.measures.backward, second: s.measures.forward } : null,
    group: GROUP,
    positiveMeans: "a longer span forwards than backwards",
    ifReliable: "In this practice group, the span was shorter backwards.",
    ifNot: "That does not show the direction makes no difference, only that this small group did not show it clearly.",
  };
}

export const DIGIT_SPAN: Practical = {
  id: "digit-span",
  kind: "span",
  conditions: CONDITIONS,
  pads: {},
  cutoffs: null,
  intro: {
    task: ["Digits appear one at a time. When they stop, type them back in the same order.", "Then the second part: type them back in reverse order. 4 7 2 becomes 2 7 4.", "Two tries at each length, and the lists get longer. Do not write anything down."],
    size: "One practice try before each part. Each part stops when both tries at one length are wrong. About 6 minutes.",
    untimed: "Each digit stays on screen until you press Next.",
  },
  plan,
  summarise,
  sampleRows,
  // forward and backward are the keys the Lab home and older app builds already read.
  headline: (s) => ({ forward: s.measures.forward, backward: s.measures.backward }),
  design: {
    design: {
      q: "You did both parts yourself, forwards and backwards. What is this design called?",
      options: ["Independent groups (between participants)", "Repeated measures (within participants)", "Matched pairs", "A correlational study"],
      answer: 1,
      why: "The same person gives a span in both conditions, so each person is their own comparison.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["How many digits you got right", "The direction you typed the digits back: same order or reverse order", "How fast the digits appeared", "Which digits were used"],
      answer: 1,
      why: "Same order or reverse order is the only planned difference between the two parts.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The longest list you typed back correctly (your span)", "How long you took to type", "How many digits were shown in all", "Which digit you forgot"],
      answer: 0,
      why: "Your span in each part is the longest length where at least one of the two tries was right.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "Every digit was shown for the same time", ok: true, why: "One digit a second in the timed version." },
        { text: "Two tries at every length, in both parts", ok: true, why: "So one unlucky slip does not end a part." },
        { text: "The same stopping rule in both parts", ok: true, why: "Each part stopped when both tries at one length were wrong." },
        { text: "The digits were picked at random, with no digit straight after itself", ok: true, why: "So a list could not be an easy pattern like 1 2 3 4." },
        { text: "Which part came first", ok: false, why: "Not balanced. Forwards always came first, so practice could help the backwards part and tiredness could hurt it. Worth a line in your discussion." },
        { text: "Whether you grouped the digits or said them under your breath", ok: false, why: "Not controlled. A strategy like grouping can lengthen your span, and it is worth a line in your discussion." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the two directions", words: ["backward*", "forward*", "revers*", "same order", "opposite"] },
        { label: "what is measured", words: ["span", "digit*", "number*", "recall*", "remember*", "repeat*", "memory", "length"] },
        { label: "a direction", words: ["fewer", "less", "lower", "shorter", "smaller", "worse", "more", "longer", "higher", "bigger", "better", "greater", "drop*", "reduce*"] },
      ],
      model: "The span will be shorter backwards than forwards.",
      nullModel: "The span will be the same forwards and backwards.",
    },
  },
  data: (s) => {
    const m = s.measures;
    return {
      tables: [
        {
          caption: "Your tries",
          head: ["Part", "Tries", "Right", "Span (digits)"],
          rows: [
            ["Forwards", m.forwardTries, m.forwardRight, m.forward],
            ["Backwards", m.backwardTries, m.backwardRight, m.backward],
          ],
          note: "Your span is the longest length where at least one of the two tries was right.",
        },
      ],
      chart: s.usable ? { kind: "bars", label: "Your span", unit: " digits", items: [{ label: "Forwards", value: m.forward }, { label: "Backwards", value: m.backward, highlight: true }] } : null,
      exclusions: ["The practice try before each part is never counted.", "Only the digits you type count, in order. Spaces and other marks are ignored.", "Nothing else is left out."],
      reading: !s.usable
        ? "Both parts were not finished, so there is too little to work with. Run it again somewhere quiet."
        : m.gap > 0
          ? `Your span was ${m.forward} forwards and ${m.backward} backwards.`
          : `Your span backwards was not shorter than forwards (${m.forward} forwards, ${m.backward} backwards).`,
    };
  },
  classSpec: {
    label: "Forwards minus backwards",
    unit: " digits",
    dp: 0,
    meaning: "Above zero means your span was shorter backwards.",
    sample: [2, 1, 2, 3, 1, 0, 2, 1, 2, 1, 3, 2, 1, 2, -1, 2, 1, 1, 2, 0, 3, 2, 1, 2],
  },
  stats: (s) => pairedPlan(paired(s)),
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the two parts, how the digits were shown, the stopping rule, and what was kept the same.",
      results: "Your span forwards and backwards, and the t test from the lab group with its df.",
      discussion: "Did your own spans support the hypothesis? Why might reversing the digits be harder than holding them? Give one limitation.",
    },
    ivWords: ["forward*", "backward*", "revers*", "direction*", "same order"],
    dvWords: ["span", "digit*", "recall*", "repeat*", "remember*", "length"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "both conditions", "both parts", "each participant"] },
      { label: "the digits", words: ["digit*", "number*"] },
      { label: "a control", words: ["random*", "one second", "same time", "two tries", "two trials", "stop*", "practice", "same rule", "controlled", "equal*"] },
    ],
    numbers: (s) => {
      const t = pairedNumbers(paired(s));
      return [
        ...(s.usable ? [{ label: "Span forwards", value: s.measures.forward, dp: 0 }, { label: "Span backwards", value: s.measures.backward, dp: 0 }] : []),
        { label: "t", value: t.t, dp: 2 },
        { label: "df", value: t.df, dp: 0 },
      ];
    },
    statWords: ["t", "t test", "t-test", "paired"],
    // The student's own spans, never the made-up lab group.
    supported: (s) => s.usable && s.measures.gap >= SPAN_MARGIN,
    basis: `Counted as supported when your own span backwards is at least ${SPAN_MARGIN} digit shorter than forwards. The lab group t is not used for this, because that group is made up.`,
  },
};
