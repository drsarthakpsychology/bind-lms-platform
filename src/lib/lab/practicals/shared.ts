/**
 * Pieces shared by the practicals: the paired t walk-through over a lab group,
 * and small helpers. Pure.
 */
import type { StatStep, StatsPlan, Table } from "../practical";
import { fmt, pairedT, round, type Work } from "../stats";

export const pct = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** A roughly normal number (mean 0, SD 1) from a seeded generator. */
export function gaussian(rand: () => number): number {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** A typed-number step from one line of working. The last hint always shows the sum itself. */
export function numStep(work: Work, prompt: string, dp: number, hints: string[], unit?: string): StatStep {
  return { id: work.id, kind: "number", prompt, answer: work.value, dp, unit, hints: [...hints, work.formula], working: work.formula };
}

export type PairedOpts = {
  /** Column names: the two conditions. The difference is second minus first. */
  first: string;
  second: string;
  unit: string;
  /** The student's own two means, or null when they have no usable run. */
  own: { first: number; second: number } | null;
  /** Sample participants (made up for practice), as [first, second]. */
  group: readonly (readonly [number, number])[];
  /** What a positive difference means ("slower when the word and ink clash"). */
  positiveMeans: string;
  /** Sentence for a reliable result, and for one that is not. */
  ifReliable: string;
  ifNot: string;
};

/**
 * The paired t test over a lab group of the student plus sample participants.
 * A real practical pools the class; one person cannot run a t test across
 * people alone, so the other rows are sample participants and are labelled so.
 */
export function pairedPlan(o: PairedOpts): StatsPlan {
  const rows = o.own ? [[o.own.first, o.own.second] as const, ...o.group] : [...o.group];
  const a = rows.map((r) => r[0]);
  const b = rows.map((r) => r[1]);
  const t = pairedT(a, b, 2);
  const by = Object.fromEntries(t.steps.map((s) => [s.id, s])) as Record<string, Work>;
  const n = rows.length;
  const name = (i: number) => (o.own && i === 0 ? "You" : `P${o.own ? i : i + 1}`);
  // The student works out the first two differences; the rest are filled in.
  const table: Table = {
    caption: "Lab group",
    head: ["Participant", `${o.first}${o.unit ? ` (${o.unit.trim()})` : ""}`, `${o.second}${o.unit ? ` (${o.unit.trim()})` : ""}`, "Difference"],
    rows: rows.map((r, i) => [name(i), r[0], r[1], i < 2 ? "?" : fmt(t.value.diffs[i], 0)]),
    note: "You work out the two differences marked with a question mark.",
  };
  const d = t.value;
  const steps: StatStep[] = [
    numStep(by.d1, `Difference score for ${name(0)}: ${o.second} minus ${o.first}.`, 0, [`Take the ${o.second} score and subtract the ${o.first} score.`], o.unit),
    numStep(by.d2, `Difference score for ${name(1)}.`, 0, ["Same sum, next row. A minus answer is fine: it means the difference went the other way."], o.unit),
    numStep(by.meanD, `Mean of all ${n} difference scores.`, 2, [`Add the ${n} differences, then divide by ${n}.`, `The differences are ${d.diffs.map((x) => fmt(x, 0)).join(", ")}.`], o.unit),
    numStep(by.ss, "Sum of squares: take each difference minus the mean, square it, and add them all up.", 2, ["Do one row at a time: (difference - mean) × (difference - mean).", `The mean difference is ${fmt(d.meanD)}.`]),
    numStep(by.sdD, "Standard deviation of the differences.", 2, [`Divide the sum of squares by N - 1, which is ${n - 1}. Then take the square root.`]),
    numStep(by.se, "Standard error of the mean difference.", 2, [`Divide the SD by the square root of N. The square root of ${n} is ${fmt(Math.sqrt(n))}.`]),
    numStep(by.t, "t.", 2, ["t is the mean difference divided by the standard error."]),
    numStep(by.df, "Degrees of freedom.", 0, ["For a paired t test, df is the number of pairs minus 1."]),
    {
      id: "decide",
      kind: "choice",
      prompt: `For df = ${d.df}, t must be at least as big as ${fmt(d.critical)} (ignoring the sign) to be reliable at the 5% level (this is what reports call statistically significant, p < .05, two-tailed). Your t is ${fmt(d.t)}. What do you conclude?`,
      options: ["The difference is reliable at the 5% level", "The difference is not reliable at the 5% level", "A t test cannot be used on these scores"],
      answer: d.reliable ? 0 : 1,
      hints: [`Compare ${fmt(Math.abs(d.t))} with ${fmt(d.critical)}. Is the first at least as big as the second?`],
      working: d.reliable ? `${fmt(Math.abs(d.t))} is at least as big as ${fmt(d.critical)}, so a difference this size would be rare if there were no real effect. ${o.ifReliable}` : `${fmt(Math.abs(d.t))} is smaller than ${fmt(d.critical)}, so this group does not show a reliable difference. ${o.ifNot}`,
    },
    {
      id: "read",
      kind: "choice",
      prompt: "How far can this result be trusted?",
      options: ["It proves the effect for everyone", "It shows how the test works; a real class sample is needed to test the hypothesis", "It tells us nothing at all"],
      answer: 1,
      hints: ["Think about how many people are in the table, and who they are."],
      working: o.own
        ? `A reliable t in a real group of ${n} would be evidence, not proof. Here only your row is real; the other ${n - 1} are made up for practice, so this t shows how the test works, not what is true of people. A real practical would pool the whole class.`
        : "All rows are made up for practice, so this t shows how the test works, not what is true of people. A real practical would pool the whole class.",
    },
  ];
  return {
    test: "Paired t test",
    why: `Each person did both conditions, so the scores come in pairs. The test asks: is the mean difference (${o.positiveMeans}) bigger than chance would give?`,
    dataNote: o.own ? `Row one is your own run. P1 to P${o.group.length} are sample participants, made up for practice.` : "All rows are sample participants, made up for practice, because this run has no usable timed data of your own.",
    tables: [table],
    steps,
  };
}

/** The numbers a paired-t report must give: both means for the student, and the group's t. */
export function pairedNumbers(o: PairedOpts): { t: number; df: number; reliable: boolean; meanD: number } {
  const rows = o.own ? [[o.own.first, o.own.second] as const, ...o.group] : [...o.group];
  const t = pairedT(rows.map((r) => r[0]), rows.map((r) => r[1]), 2).value;
  return { t: t.t, df: t.df, reliable: t.reliable, meanD: round(t.meanD, 2) };
}
