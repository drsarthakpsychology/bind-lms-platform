import type { Assessment, Source } from "../types";

/**
 * Statistics for psychology, with small data sets a student can compute by
 * hand. Typed as assessment notes ("Covers" strip) so they draw with the
 * existing view. Every number was computed in a script (statistics library
 * and exact tests) before it was written here; text avoids maths symbols.
 */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Methods notes builder, arithmetic checked in a script", checkedOn: "2026-11-29", clinician: "pending" };
const links = (related: string[]) => ({ moduleId: "statistics", related });

export const STATS_NOTES: Assessment[] = [
  {
    id: "assess-stats-levels",
    type: "assessment",
    title: "Levels of measurement",
    aka: ["NOIR", "Nominal", "Ordinal", "Interval", "Ratio", "Scales of measurement"],
    topic: "basics",
    oneLine: "Nominal names, ordinal orders, interval has equal steps, ratio adds a true zero; the level decides which averages and tests you may use.",
    measures: "What kind of number a score is, and what you may do with it",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The four levels",
        table: {
          head: ["Level", "Tells you", "Example", "Average and tests"],
          rows: [
            ["Nominal", "Category only", "Diagnosis, religion, blood group", "Mode; chi-square"],
            ["Ordinal", "Order, unequal steps", "Class rank, mild to severe", "Median; Spearman, Mann-Whitney"],
            ["Interval", "Equal steps, no true zero", "Temperature in Celsius, IQ", "Mean, SD; t, ANOVA, Pearson r"],
            ["Ratio", "Equal steps and a true zero", "Reaction time, weight, income", "All of the above, and ratios"],
          ],
        },
      },
    ],
    useWhen: ["Choosing an average or a test, and answering 'what level is this variable?'"],
    cautions: ["Ratios only work on ratio data: 40 degrees is not twice as hot as 20", "Likert totals are usually treated as interval; a single Likert item is ordinal", "Coding sex as 1 and 2 does not make it a number you can average"],
    example: {
      title: "name the level",
      lines: [
        "A study records: hostel block (A, B, C), rank in class, anxiety score on a 40-item scale, and reaction time.",
        "Hostel block: nominal, report the mode or counts.",
        "Rank in class: ordinal, the gap between 1st and 2nd may differ from 2nd and 3rd.",
        "Anxiety total: treated as interval, report mean and SD.",
        "Reaction time in milliseconds: ratio, since 0 ms is a true zero and 400 ms is twice 200 ms.",
      ],
    },
    links: links(["assess-stats-descriptives", "assess-stats-choose-test"]),
    source: SRC,
    keywords: ["nominal", "ordinal", "interval", "ratio", "noir", "scale of measurement", "likert"],
  },
  {
    id: "assess-stats-descriptives",
    type: "assessment",
    title: "Describing scores: averages and spread",
    aka: ["Mean", "Median", "Mode", "Standard deviation", "Variance", "Range", "Skewness"],
    topic: "basics",
    oneLine: "Report a centre (mean, median or mode) and a spread (SD, range or interquartile range), and pick them by the shape and level of the data.",
    measures: "The centre and spread of a set of scores",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Which average when",
        table: {
          head: ["Use", "When"],
          rows: [
            ["Mean", "Interval or ratio data, roughly symmetric"],
            ["Median", "Ordinal data, or skewed scores such as income or hospital stay"],
            ["Mode", "Nominal data, or the most common answer"],
          ],
        },
      },
    ],
    sections: [
      { title: "Shape", points: ["Positive skew: a long tail to the right; mean above median (income, days in hospital)", "Negative skew: a long tail to the left; mean below median (marks on an easy test)", "In a symmetric curve, mean, median and mode are equal"] },
    ],
    useWhen: ["Describing a sample in a report, and checking data before any test"],
    cautions: ["One extreme score pulls the mean but barely moves the median", "Divide by n minus 1 for a sample SD, by n for a whole population", "Adding a constant moves the mean, not the SD; multiplying changes both"],
    example: {
      title: "seven anxiety scores: 4, 6, 6, 7, 9, 10, 14",
      lines: [
        "Mean = 56 divided by 7 = 8. Median = the 4th score = 7. Mode = 6. Range = 14 minus 4 = 10.",
        "Deviations from 8: minus 4, minus 2, minus 2, minus 1, 1, 2, 6. They add to 0.",
        "Squared: 16, 4, 4, 1, 1, 4, 36. Sum of squares (SS) = 66.",
        "Sample variance = 66 divided by 6 = 11. SD = square root of 11 = 3.32.",
        "Mean above median and the tail at 14: a slight positive skew.",
        "Report: M = 8.00, SD = 3.32, Mdn = 7.",
      ],
    },
    links: links(["assess-stats-levels", "assess-stats-z-scores"]),
    source: SRC,
    keywords: ["mean", "median", "mode", "standard deviation", "variance", "sum of squares", "skew", "range"],
  },
  {
    id: "assess-stats-z-scores",
    type: "assessment",
    title: "The normal curve and standard scores",
    aka: ["z score", "T score", "Percentile", "Normal distribution", "68 95 99.7 rule", "Stanine", "Sten"],
    topic: "basics",
    oneLine: "A z score says how many SDs a score is from the mean; on a normal curve that fixes its percentile. Other standard scores are z in new units.",
    measures: "Where one score stands against a group",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Standard score scales",
        table: {
          head: ["Scale", "Mean", "SD", "A score 1 SD above the mean"],
          rows: [
            ["z", "0", "1", "1"],
            ["T", "50", "10", "60"],
            ["Deviation IQ", "100", "15", "115"],
            ["Wechsler subtest scaled score", "10", "3", "13"],
            ["Sten", "5.5", "2", "7.5"],
            ["Stanine", "5", "2 (about)", "7"],
          ],
        },
      },
      {
        title: "Areas under the normal curve",
        table: {
          head: ["z", "Percent of scores below"],
          rows: [["minus 2", "2.3"], ["minus 1", "15.9"], ["0", "50"], ["1", "84.1"], ["1.5", "93.3"], ["2", "97.7"]],
        },
      },
    ],
    sections: [
      { title: "Formulas in words", points: ["z = (score minus mean) divided by SD", "New score = new mean plus z times new SD", "About 68 percent of scores lie within 1 SD, 95 percent within 2 (1.96 exactly), 99.7 within 3"] },
    ],
    useWhen: ["Comparing scores from different tests, reading IQ and T scores, and setting cut-offs"],
    cautions: ["Percentile ranks are not equal steps: the middle is crowded, the tails are stretched", "z to percentile works only when scores are near normal", "A z score does not change the shape of the distribution"],
    example: {
      title: "one score, many scales",
      lines: [
        "Riya scores 62 on a stress scale with mean 50 and SD 8.",
        "z = (62 minus 50) divided by 8 = 12 divided by 8 = 1.5.",
        "T = 50 plus 1.5 times 10 = 65.",
        "On a normal curve, z of 1.5 has 93.3 percent below it: about the 93rd percentile.",
        "Same z on an IQ scale would be 100 plus 1.5 times 15 = 122.5.",
        "Plain words: higher than about 93 out of 100 people in the norm group.",
      ],
    },
    links: links(["assess-stats-descriptives", "assess-psy-sem-norms", "assess-psy-reporting"]),
    source: SRC,
    keywords: ["z score", "t score", "percentile", "normal curve", "standard score", "deviation iq", "stanine", "sten", "68 95 99.7"],
  },
  {
    id: "assess-stats-hypothesis",
    type: "assessment",
    title: "Hypothesis testing, errors and power",
    aka: ["p value", "Alpha", "Type I error", "Type II error", "Power", "Null hypothesis", "Bonferroni"],
    topic: "basics",
    oneLine: "Assume no effect (the null), ask how surprising the data would be, and reject the null if p is below alpha. You can still be wrong two ways.",
    measures: "The logic of significance tests and the errors they can make",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The four outcomes",
        table: {
          head: ["Decision", "Null really true", "Null really false"],
          rows: [
            ["Reject the null", "Type I error, chance alpha", "Correct, chance = power"],
            ["Keep the null", "Correct, chance 1 minus alpha", "Type II error, chance beta"],
          ],
        },
      },
    ],
    sections: [
      { title: "The steps", steps: true, points: ["State H0 and H1 and choose alpha (usually .05) before the data", "Pick the test and check its assumptions", "Compute the test statistic and its p value", "Reject H0 if p is below alpha; otherwise keep it", "Report the effect size and confidence interval as well"] },
      { title: "Power rises with", points: ["A larger sample", "A larger true effect", "Less variable, more reliable measures", "A larger alpha, or a one-tailed test in the right direction"] },
    ],
    useWhen: ["Reading any result with a p value, and planning how many participants a study needs"],
    cautions: ["p is not the chance the null is true; it assumes the null is true", "Not significant does not prove no effect; the study may lack power", "A tiny p with a huge sample can go with a trivial effect"],
    example: {
      title: "many tests, more false alarms",
      lines: [
        "A thesis compares two groups on 5 separate scales, each at alpha .05.",
        "If no real effect exists anywhere, the chance of no false positive in one test is .95.",
        "For all 5: .95 to the power 5 = .77, so at least one false positive = 1 minus .77 = .23.",
        "With 20 tests it rises to .64: about two in three.",
        "Bonferroni fix: test each at .05 divided by 5 = .01.",
        "Better still: name one main outcome before collecting data.",
      ],
    },
    links: links(["assess-stats-effect-size", "assess-stats-t-tests", "assess-stats-choose-test"]),
    source: SRC,
    keywords: ["p value", "alpha", "type i error", "type ii error", "power", "beta", "null hypothesis", "bonferroni", "familywise"],
  },
  {
    id: "assess-stats-effect-size",
    type: "assessment",
    title: "Effect size",
    aka: ["Cohen's d", "Eta squared", "r squared", "Odds ratio", "Practical significance"],
    topic: "basics",
    oneLine: "The p value says how surprising the data would be if there were no effect; the effect size says how big the effect is.",
    measures: "How large a difference or relationship is",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Common effect sizes and rough benchmarks",
        table: {
          head: ["Measure", "Used with", "Small", "Medium", "Large"],
          rows: [
            ["Cohen's d", "Two means", "0.2", "0.5", "0.8"],
            ["r", "Correlation", ".10", ".30", ".50"],
            ["Eta squared", "ANOVA", ".01", ".06", ".14"],
            ["Phi or Cramer's V", "Chi-square, 2 by 2", ".10", ".30", ".50"],
          ],
        },
      },
    ],
    sections: [
      { title: "Formulas in words", points: ["d = difference between means divided by the pooled SD", "Eta squared = SS between divided by SS total", "r squared = share of variance in one variable explained by the other"] },
    ],
    useWhen: ["Every result section, power planning, and comparing studies in a meta-analysis"],
    cautions: ["Benchmarks are rough; a small effect on suicide can matter a lot", "Very small studies give unstable, often inflated effect sizes", "Report the confidence interval of the effect, not just the point"],
    example: {
      title: "d for a therapy group",
      lines: [
        "After 8 weeks, a CBT group's mean mood score is 60 and the control group's is 52.",
        "The pooled SD is 10.",
        "d = (60 minus 52) divided by 10 = 0.8, a large effect by the benchmarks.",
        "So the average treated person scores 0.8 SD above the average control.",
        "On a normal curve that puts them at about the 79th percentile of the control group.",
      ],
    },
    links: links(["assess-stats-hypothesis", "assess-stats-t-tests", "assess-stats-anova"]),
    source: SRC,
    keywords: ["effect size", "cohen's d", "eta squared", "r squared", "practical significance", "odds ratio"],
  },
  {
    id: "assess-stats-t-tests",
    type: "assessment",
    title: "t tests",
    aka: ["Independent samples t test", "Paired t test", "One-sample t test", "Student's t", "Levene's test", "Welch's t"],
    topic: "basics",
    oneLine: "A t test compares two means: t is the difference divided by its standard error, read against the t table with the right degrees of freedom.",
    measures: "Whether two means differ more than chance would allow",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Which t test",
        table: {
          head: ["Test", "Design", "Degrees of freedom"],
          rows: [
            ["One-sample", "One group against a known value", "n minus 1"],
            ["Independent samples", "Two separate groups", "n1 plus n2 minus 2"],
            ["Paired (related)", "Same people twice, or matched pairs", "Number of pairs minus 1"],
          ],
        },
      },
    ],
    sections: [
      { title: "Assumptions", points: ["Interval or ratio outcome", "Scores roughly normal in each group (or the differences, for paired)", "Independent groups have similar variances; if Levene's test is significant, use Welch's t", "Independent observations"] },
    ],
    useWhen: ["Two groups or two time points on a score outcome"],
    cautions: ["Running many t tests across three or more groups inflates Type I error: use ANOVA", "Paired data analysed as independent loses power", "With small skewed samples, use Mann-Whitney or Wilcoxon"],
    more: [
      {
        title: "Worked example: independent t",
        points: [
          "Group 1 (slept): 12, 14, 11, 15, 13. Mean 13, SS 10. Group 2 (kept awake): 9, 10, 8, 11, 7. Mean 9, SS 10.",
          "Pooled variance = (10 plus 10) divided by (4 plus 4) = 2.5.",
          "SE of the difference = square root of 2.5 times (1/5 plus 1/5) = square root of 1 = 1.",
          "t = (13 minus 9) divided by 1 = 4.00, df = 8. Critical t at .05, two-tailed = 2.306, so reject H0.",
          "Report: t(8) = 4.00, p = .004, d = 4 divided by 1.58 = 2.53.",
        ],
      },
    ],
    example: {
      title: "paired t for five clients",
      lines: [
        "Worry scores before and after therapy. Before: 18, 22, 15, 20, 25. After: 12, 17, 13, 14, 19.",
        "Differences (before minus after): 6, 5, 2, 6, 6. Mean difference = 25 divided by 5 = 5.",
        "SD of differences = square root of (12 divided by 4) = 1.73.",
        "SE = 1.73 divided by square root of 5 = 0.77. t = 5 divided by 0.77 = 6.45, df = 4.",
        "Critical t at .05, two-tailed, df 4 = 2.776. 6.45 is beyond it: reject H0.",
        "Report: t(4) = 6.45, p = .003. Scores fell by 5 points on average.",
      ],
    },
    links: links(["assess-stats-hypothesis", "assess-stats-effect-size", "assess-stats-nonparametric"]),
    source: SRC,
    keywords: ["t test", "paired t", "independent t", "degrees of freedom", "levene", "welch", "standard error"],
  },
  {
    id: "assess-stats-anova",
    type: "assessment",
    title: "Analysis of variance (ANOVA)",
    aka: ["One-way ANOVA", "F ratio", "Post hoc tests", "Tukey", "Factorial ANOVA", "Repeated measures ANOVA", "Interaction"],
    topic: "basics",
    oneLine: "ANOVA compares three or more means at once: F is the spread between group means divided by the spread within groups.",
    measures: "Whether several group means differ more than chance would allow",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The ANOVA family",
        table: {
          head: ["Design", "Test"],
          rows: [
            ["One IV, separate groups", "One-way between-subjects ANOVA"],
            ["One IV, same people in every condition", "Repeated measures ANOVA"],
            ["Two or more IVs crossed", "Factorial ANOVA: main effects and interaction"],
            ["Several DVs together", "MANOVA"],
            ["Adjusting for a covariate such as pretest", "ANCOVA"],
          ],
        },
      },
    ],
    sections: [
      { title: "After a significant F", points: ["F only says that at least one mean differs", "Post hoc tests (Tukey, Scheffe, Bonferroni) find which pairs differ", "Planned contrasts test a few comparisons chosen in advance", "In a factorial design, a significant interaction means one IV's effect depends on the other"] },
    ],
    useWhen: ["Three or more groups or conditions on one score outcome"],
    cautions: ["Assumes normal scores, similar variances (Levene's) and independent observations", "Repeated measures ANOVA also assumes sphericity (Mauchly's test)", "With ordinal or badly skewed data, use Kruskal-Wallis or Friedman"],
    example: {
      title: "three teaching methods, three students each",
      lines: [
        "Scores. Method A: 2, 3, 4 (mean 3). B: 4, 5, 6 (mean 5). C: 7, 8, 9 (mean 8). Grand mean = 48 divided by 9 = 5.33.",
        "SS between = 3 times (3 minus 5.33) squared, plus the same for 5 and 8 = 38.",
        "SS within = 2 in each group, so 6. SS total = 44.",
        "MS between = 38 divided by 2 = 19. MS within = 6 divided by 6 = 1.",
        "F(2, 6) = 19 divided by 1 = 19.0. Critical F at .05 = 5.14, so reject H0.",
        "Eta squared = 38 divided by 44 = .86. Next, post hoc tests show which methods differ.",
      ],
    },
    links: links(["assess-stats-t-tests", "assess-stats-effect-size", "assess-stats-choose-test"]),
    source: SRC,
    keywords: ["anova", "f ratio", "sum of squares", "post hoc", "tukey", "factorial", "interaction", "repeated measures", "ancova", "manova"],
  },
  {
    id: "assess-stats-correlation",
    type: "assessment",
    title: "Correlation and regression",
    aka: ["Pearson r", "Regression line", "Coefficient of determination", "Multiple regression", "Scatterplot", "Spearman rho"],
    topic: "basics",
    oneLine: "Correlation shows how closely two variables move together (minus 1 to plus 1); regression draws the line that predicts one from the other.",
    measures: "The strength and direction of a link, and prediction from it",
    measuresLabel: "Covers",
    sections: [
      { title: "Reading r", points: ["Sign gives direction; size gives strength", "r squared is the share of variance explained: r of .50 explains 25 percent", "Always look at the scatterplot: a curve can give r near 0", "A restricted range (only toppers) shrinks r", "One outlier can make or break r in a small sample"] },
      { title: "Regression", points: ["Line: predicted Y = a plus b times X", "b (slope) = change in Y for one unit of X", "a (intercept) = predicted Y when X is 0", "Multiple regression uses several predictors; beta weights compare their unique roles"] },
    ],
    useWhen: ["Relating two scores, predicting an outcome, and reading validity coefficients"],
    cautions: ["Correlation is not causation: direction and third variables stay open", "Do not predict beyond the range of X you measured", "A large r in a tiny sample may still not be significant"],
    example: {
      title: "hours of revision and marks out of 5",
      lines: [
        "Five students. Hours (X): 1, 2, 3, 4, 5. Marks (Y): 2, 4, 5, 4, 5. Means: X 3, Y 4.",
        "Sum of cross-products = 6. Sum of squares: X 10, Y 6.",
        "r = 6 divided by square root of (10 times 6) = 6 divided by 7.75 = .77. r squared = .60.",
        "Slope b = 6 divided by 10 = 0.6. Intercept a = 4 minus 0.6 times 3 = 2.2.",
        "Line: predicted marks = 2.2 plus 0.6 times hours.",
        "With n = 5 (df 3), r must reach .878 for p below .05. Here p = .12: not significant.",
        "Lesson: a strong-looking r from five people is not yet evidence.",
      ],
    },
    links: links(["assess-stats-nonparametric", "assess-psy-validity", "assess-stats-choose-test"]),
    source: SRC,
    keywords: ["correlation", "pearson r", "regression", "slope", "intercept", "r squared", "scatterplot", "restriction of range", "beta weight"],
  },
  {
    id: "assess-stats-chi-square",
    type: "assessment",
    title: "Chi-square tests",
    aka: ["Chi-square test of independence", "Goodness of fit", "Contingency table", "Expected frequency", "Fisher's exact test", "McNemar"],
    topic: "basics",
    oneLine: "Chi-square compares the counts you observed in categories with the counts you would expect if there were no link.",
    measures: "Whether category counts depart from what chance predicts",
    measuresLabel: "Covers",
    sections: [
      { title: "Two uses", points: ["Goodness of fit: one variable against expected shares (df = categories minus 1)", "Independence: two variables in a table (df = (rows minus 1) times (columns minus 1))"] },
      { title: "Rules", points: ["Use counts, never percentages or means", "Each person counts in one cell only", "Expected counts should be about 5 or more; with tiny 2 by 2 tables use Fisher's exact test", "Same people measured twice on a yes or no outcome: McNemar's test"] },
    ],
    useWhen: ["Both variables are categories: improved or not, urban or rural, diagnosis groups"],
    cautions: ["Chi-square tells you a link exists, not how strong: add phi or Cramer's V", "Large samples make small links significant", "It does not show which cell drives the result; look at the residuals"],
    example: {
      title: "does group therapy go with improvement?",
      lines: [
        "Group therapy: 30 improved, 10 did not. Usual care: 20 improved, 20 did not. N = 80.",
        "Expected improved in each row = 40 times 50 divided by 80 = 25; not improved = 15.",
        "Chi-square = 25/25 plus 25/15 plus 25/25 plus 25/15 = 1 plus 1.67 plus 1 plus 1.67 = 5.33.",
        "df = (2 minus 1) times (2 minus 1) = 1. Critical value at .05 = 3.84, so reject H0.",
        "Phi = square root of (5.33 divided by 80) = .26, a small to medium link.",
        "Report: chi-square(1, N = 80) = 5.33, p = .021, phi = .26.",
      ],
    },
    links: links(["assess-stats-choose-test", "assess-stats-effect-size"]),
    source: SRC,
    keywords: ["chi square", "contingency table", "expected frequency", "goodness of fit", "fisher's exact", "mcnemar", "phi", "cramer's v"],
  },
  {
    id: "assess-stats-nonparametric",
    type: "assessment",
    title: "Non-parametric tests",
    aka: ["Mann-Whitney U", "Wilcoxon signed-rank", "Kruskal-Wallis", "Friedman test", "Spearman rho", "Distribution-free tests"],
    topic: "basics",
    oneLine: "Rank-based tests for ordinal data or small skewed samples; each parametric test has a partner that compares ranks instead of means.",
    measures: "Group differences and links without assuming normal scores",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Partners",
        table: {
          head: ["Parametric", "Non-parametric partner"],
          rows: [
            ["Independent t", "Mann-Whitney U"],
            ["Paired t", "Wilcoxon signed-rank (or the sign test)"],
            ["One-way ANOVA", "Kruskal-Wallis H"],
            ["Repeated measures ANOVA", "Friedman test"],
            ["Pearson r", "Spearman rho or Kendall tau"],
          ],
        },
      },
    ],
    useWhen: ["Ordinal ratings, small samples with outliers or skew, and ranks given by judges"],
    cautions: ["They have a little less power than parametric tests when the data really are normal", "Not assumption free: they still need independent observations", "Ties need a correction; software handles it"],
    more: [
      {
        title: "Worked example: Spearman rho",
        points: [
          "Two teachers rank five essays. Teacher 1: 1, 2, 3, 4, 5. Teacher 2: 2, 1, 4, 3, 5.",
          "Differences: minus 1, 1, minus 1, 1, 0. Squared and added: 4.",
          "rho = 1 minus (6 times 4) divided by (5 times 24) = 1 minus 24/120 = .80.",
          "Strong agreement, but with only 5 essays it is not significant at .05 (p above .05).",
        ],
      },
    ],
    example: {
      title: "Mann-Whitney U on two small groups",
      lines: [
        "Pain ratings. Group A: 7, 9, 11, 12. Group B: 3, 5, 6, 10.",
        "Rank all 8 together: 3 (1), 5 (2), 6 (3), 7 (4), 9 (5), 10 (6), 11 (7), 12 (8).",
        "Sum of A's ranks = 4 plus 5 plus 7 plus 8 = 24.",
        "U for A = 24 minus (4 times 5 divided by 2) = 24 minus 10 = 14. U for B = 16 minus 14 = 2.",
        "The smaller U is 2. With 4 in each group, U must be 0 for p below .05 (exact p = .11).",
        "So not significant: groups this small cannot show even a clear-looking difference.",
      ],
    },
    links: links(["assess-stats-t-tests", "assess-stats-choose-test", "assess-stats-correlation"]),
    source: SRC,
    keywords: ["non parametric", "mann whitney", "wilcoxon", "kruskal wallis", "friedman", "spearman", "ranks", "distribution free"],
  },
  {
    id: "assess-stats-choose-test",
    type: "assessment",
    title: "Choosing a test and reading the output",
    aka: ["Which test", "Test selection", "SPSS output", "APA reporting", "Statistical decision tree"],
    topic: "basics",
    oneLine: "Ask: what kind of outcome, how many groups, the same or different people, and do assumptions hold? Then read the output in a fixed order.",
    measures: "Picking the right test and making sense of its result",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Pick the test",
        table: {
          head: ["Aim", "Separate groups", "Same people"],
          rows: [
            ["Two groups, scores", "Independent t", "Paired t"],
            ["Two groups, ranks", "Mann-Whitney U", "Wilcoxon signed-rank"],
            ["Three or more, scores", "One-way ANOVA", "Repeated measures ANOVA"],
            ["Three or more, ranks", "Kruskal-Wallis", "Friedman"],
            ["Categories (counts)", "Chi-square", "McNemar"],
            ["Link between two variables", "Pearson r (Spearman rho for ranks)", "Same people give both scores"],
            ["Predict a yes or no outcome", "Logistic regression", "Mixed models (advanced)"],
          ],
        },
      },
    ],
    sections: [
      { title: "Read any output in this order", steps: true, points: ["Descriptives: n, means and SDs per group. Do they make sense?", "Assumption checks: Levene's, normality, expected counts", "The test line: statistic, df and p", "The effect size and its confidence interval", "Write one plain sentence of what it means"] },
    ],
    useWhen: ["Planning analysis for a thesis, and 'which test would you use' or 'read this result' questions"],
    cautions: ["Choose the test before seeing the data, not after", "Software prints p = .000: report it as p below .001", "Significant and important are different questions"],
    example: {
      title: "read this result",
      lines: [
        "Output: Levene's p = .62. t(58) = 2.10, p = .040. Means 24.1 and 21.3, d = 0.54.",
        "Levene's not significant: equal variances assumed, read that row.",
        "t with 58 df means 60 people in two independent groups.",
        "p = .040 is below .05: the group means differ.",
        "d = 0.54 is a medium effect: about half an SD.",
        "Plain sentence: the first group scored about 3 points higher, a medium, statistically significant difference.",
      ],
    },
    links: links(["assess-stats-t-tests", "assess-stats-anova", "assess-stats-chi-square", "assess-stats-nonparametric"]),
    source: SRC,
    keywords: ["which test", "choose a test", "spss output", "apa style", "decision tree", "levene", "statistical test selection"],
  },
];
