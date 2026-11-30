import type { FigureDef } from "../types";
import { Arrow, Box, Dot, FILL, L, Line, T } from "./kit";

/**
 * Research methods, statistics and psychometrics pictures: the four outcomes
 * of a significance test, choosing a test from the kind of outcome, and the
 * target picture for reliability and validity. Box words stay short; the
 * labels carry the teaching.
 */

/* ---------- 1. Type I and Type II errors ---------- */
// Checked: decision table for null hypothesis testing; alpha is the Type I error rate, beta the Type II rate, power is
// 1 minus beta; lowering alpha with n fixed lowers power (standard statistics texts).
const EC = [80, 184];
const ER = [40, 112];
const errorGrid: FigureDef = {
  id: "error-types-grid",
  title: "Four outcomes of a significance test",
  viewBox: "0 0 290 214",
  summary: "A two by two grid: what is really true about the null hypothesis against what the test decided, giving two correct decisions, a Type I error (false positive) and a Type II error (false negative).",
  art: (
    <g>
      <Box x={EC[0]} y={4} w={100} h={30} tone="d" text="H0 really true" size={9.5} />
      <Box x={EC[1]} y={4} w={100} h={30} tone="d" text="H0 really false" size={9.5} />
      <Box x={4} y={ER[0]} w={72} h={66} tone="d" text={["test says:", "reject H0"]} size={9.5} />
      <Box x={4} y={ER[1]} w={72} h={66} tone="d" text={["test says:", "keep H0"]} size={9.5} />
      <Box x={EC[0]} y={ER[0]} w={100} h={66} tone="c" text={["Type I error", "false positive", "chance: alpha"]} size={9.5} />
      <Box x={EC[1]} y={ER[0]} w={100} h={66} tone="b" text={["correct", "a real effect found", "chance: power"]} size={9.5} />
      <Box x={EC[0]} y={ER[1]} w={100} h={66} tone="b" text={["correct", "no effect, none", "claimed"]} size={9.5} />
      <Box x={EC[1]} y={ER[1]} w={100} h={66} tone="c" text={["Type II error", "false negative", "chance: beta"]} size={9.5} />
      <T x={145} y={200} size={9.5} muted>smaller alpha: fewer Type I, more Type II</T>
    </g>
  ),
  labels: [
    L("t1", "Type I error", EC[0] + 50, ER[0] + 33, "Rejecting a null hypothesis that is true: claiming an effect that is not there. Its probability is alpha, set before the study, usually .05."),
    L("pow", "Power", EC[1] + 50, ER[0] + 33, "The chance of finding an effect that is really there, 1 minus beta. Aim for .80 or more. It rises with a bigger sample, a bigger effect and less noisy measures."),
    L("ok", "Correct retention", EC[0] + 50, ER[1] + 33, "No real effect, and the test does not claim one. Its probability is 1 minus alpha."),
    L("t2", "Type II error", EC[1] + 50, ER[1] + 33, "Keeping a null hypothesis that is false: missing a real effect. Its probability is beta. Small samples make it common."),
    L("trade", "The trade-off", 145, 196, "With the sample fixed, moving alpha from .05 to .01 makes false positives rarer but misses more real effects. A bigger sample lowers both."),
  ],
};

/* ---------- 2. choosing a test ---------- */
// Checked: test choice by level of measurement of the outcome, number of groups and independent or related samples;
// non-parametric partners (Mann-Whitney U, Wilcoxon signed-rank, Kruskal-Wallis, Friedman, Spearman); chi-square,
// McNemar, goodness of fit and Fisher's exact test for counts (standard statistics texts).
const TCOL = [4, 99, 194];
const TROW = (i: number) => 96 + i * 40;
const TREE: [head: string[], boxes: string[][]][] = [
  [["scores", "near normal"], [["2 groups:", "independent t"], ["same people:", "paired t"], ["3 or more:", "one-way ANOVA"], ["relation:", "Pearson r"]]],
  [["ranks", "or skewed"], [["2 groups:", "Mann-Whitney U"], ["same people:", "Wilcoxon"], ["3 or more:", "Kruskal-Wallis"], ["relation:", "Spearman rho"]]],
  [["counts", "in categories"], [["2 groups:", "chi-square"], ["same people:", "McNemar"], ["one variable:", "goodness of fit"], ["tiny counts:", "Fisher's exact"]]],
];
const testTree: FigureDef = {
  id: "test-choice-tree",
  title: "Choosing a test from the kind of outcome",
  viewBox: "0 0 290 262",
  summary: "Start from the kind of outcome (scores, ranks or counts), then ask how many groups there are and whether the same people give every score, to land on the test.",
  art: (
    <g>
      <Box x={70} y={6} w={150} h={30} tone="e" text="What kind of outcome?" size={10} />
      {TREE.map(([head, boxes], c) => (
        <g key={c}>
          <Arrow x1={145} y1={36} x2={TCOL[c] + 46} y2={50} size={5} w={1.2} />
          <Box x={TCOL[c]} y={52} w={92} h={36} tone={(["a", "b", "d"] as const)[c]} text={head} size={9.5} />
          {boxes.map((t, i) => (
            <Box key={i} x={TCOL[c] + 4} y={TROW(i)} w={84} h={34} tone="n" text={t} size={9.5} thin />
          ))}
        </g>
      ))}
      <Line x1={4} y1={256} x2={286} y2={256} tone="grey" w={0.6} />
    </g>
  ),
  labels: [
    L("start", "Start with the outcome", 145, 21, "Ask what the dependent variable is: a score on a scale, a rank or rating that is skewed, or a count of people in categories."),
    L("scores", "Scores: parametric tests", TCOL[0] + 46, 70, "Interval or ratio scores, roughly normal in each group, with similar spread: use t tests, ANOVA, Pearson r and regression."),
    L("ranks", "Ranks: non-parametric partners", TCOL[1] + 46, 70, "Ordinal data, or scores badly skewed in small samples: each parametric test has a rank-based partner that compares medians or ranks."),
    L("counts", "Counts: chi-square family", TCOL[2] + 46, 70, "Nominal data are counts of people in categories. Chi-square needs expected counts of about 5 or more in each cell; with tiny tables use Fisher's exact test."),
    L("same", "Same people or matched pairs", TCOL[1] + 46, TROW(1) + 17, "When every person gives a score in each condition (before and after, or matched pairs), use the related test: paired t, Wilcoxon signed-rank or McNemar."),
    L("many", "Three or more groups", TCOL[0] + 46, TROW(2) + 17, "Several t tests on three groups inflate false positives. One ANOVA (or Kruskal-Wallis for ranks) tests them all at once, then post hoc tests find which differ."),
  ],
};

/* ---------- 3. reliability and validity: the target ---------- */
// Checked: the target analogy for random error (spread, low reliability) and systematic error (offset, low validity);
// reliability is necessary but not sufficient for validity (standard psychometrics texts).
const TX = [50, 145, 240];
const TY = 62;
const SHOTS: [number, number][][] = [
  [[-26, -18], [20, -24], [-14, 22], [28, 14], [4, -30], [-30, 6]],
  [[17, -21], [22, -17], [19, -14], [25, -22], [21, -25], [15, -16]],
  [[-3, 2], [3, -2], [1, 4], [-4, -3], [4, 3], [-1, -4]],
];
const target: FigureDef = {
  id: "reliability-validity-target",
  title: "Reliability and validity on a target",
  viewBox: "0 0 290 150",
  summary: "Three targets: shots scattered all over (neither reliable nor valid), shots tightly grouped away from the centre (reliable but not valid), and shots tightly grouped on the centre (reliable and valid).",
  art: (
    <g>
      {TX.map((cx, k) => (
        <g key={k}>
          {[40, 27, 14].map((r, i) => (
            <circle key={r} cx={cx} cy={TY} r={r} className={`${i === 2 ? FILL.e : i === 1 ? FILL.a : FILL.n} stroke-foreground`} strokeWidth={1.2} />
          ))}
          <circle cx={cx} cy={TY} r={4} className="fill-foreground" />
          {SHOTS[k].map(([dx, dy], i) => (
            <Dot key={i} x={cx + dx} y={TY + dy} r={3.2} tone="red" />
          ))}
        </g>
      ))}
      <T x={TX[0]} y={122} size={9.5} bold>neither</T>
      <T x={TX[1]} y={122} size={9.5} bold>reliable</T>
      <T x={TX[1]} y={135} size={9.5} muted>not valid</T>
      <T x={TX[2]} y={122} size={9.5} bold>reliable</T>
      <T x={TX[2]} y={135} size={9.5} muted>and valid</T>
    </g>
  ),
  labels: [
    L("bull", "The centre: what you mean to measure", TX[2], TY, "The bull's eye is the construct, such as a child's true reading ability. Each shot is one score from the test."),
    L("spread", "Spread: random error", TX[0] + 20, TY - 24, "Shots all over the board mean scores change from one occasion, form or rater to the next. That is low reliability, and the test cannot be valid either."),
    L("offset", "Offset: systematic error", TX[1] + 21, TY - 20, "Tight shots in the wrong place: the test gives the same answer every time but measures something else, such as English reading speed instead of reasoning."),
    L("both", "Reliable and valid", TX[2], 128, "Tight and on the centre. Reliability is needed for validity but does not guarantee it; validity needs evidence that the scores mean what you claim."),
  ],
};

export const METHODS: FigureDef[] = [errorGrid, testTree, target];
