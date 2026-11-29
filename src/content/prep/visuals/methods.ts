import { R, fig, type Concept } from "./kit";

/**
 * Research methods, statistics and psychometrics figures: the four outcomes of
 * a significance test, choosing a test, and the reliability and validity
 * target. The round 6 methods questions carry these visuals directly (see
 * METHOD_VISUALS); the rules let the assign script find older questions too.
 */

const ST = ["statistics", "research-methods", "psychometrics-assessment"] as const;

export const METHOD_FIGS: Concept[] = [
  fig("fig-error-grid", R(ST, /type (i|ii|1|2) errors?|type (one|two) errors?|false (positive|negative)s? .{0,40}(null|hypothes)|decision (table|matrix).{0,40}null/i), "error-types-grid", ["t1", "t2", "pow"], "Columns are the truth about the null hypothesis; rows are the decision. Alpha is the Type I rate and beta the Type II rate; power is 1 minus beta."),
  fig("fig-test-choice", R(ST, /which (statistical )?test (would|should|is)|appropriate (statistical )?test|choice of (statistical )?test|choos(e|ing) (the|a) (right |correct |appropriate )?(statistical )?test/i), "test-choice-tree", ["start", "same"], "Start from the kind of outcome, then count the groups and ask whether the same people give every score."),
  fig("fig-rel-val-target", R(["psychometrics-assessment", "research-methods"], /reliab\w+ (is )?(necessary|needed|required) (but not sufficient )?for validity|reliable but not valid|valid but not reliable|reliability (sets|limits|puts) .{0,20}(ceiling|limit|upper)|random (and|vs\.?|versus) systematic error/i), "reliability-validity-target", ["spread", "offset", "both"], "Spread across the board is random error (low reliability); a tight cluster off the centre is systematic error (low validity)."),
];

const byFigure = (id: string) => METHOD_FIGS.find((c) => c.id === id)!.v;

/** The same pictures, for questions that attach them directly. The normal curve is the existing figure-library drawing. */
export const METHOD_VISUALS = {
  errors: byFigure("fig-error-grid"),
  tests: byFigure("fig-test-choice"),
  target: byFigure("fig-rel-val-target"),
  normal: { kind: "figure" as const, data: { id: "normal-curve-scales", focus: ["sd"], caption: "Each standard deviation band holds a fixed share of scores: about 34 percent from the mean to 1 SD, 14 percent from 1 to 2 SD, and 2 percent beyond 2 SD." } },
};
