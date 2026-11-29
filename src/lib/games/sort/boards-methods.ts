import { exams } from "../tags";
import type { SortBoard, SortItem } from "./boards";

/**
 * Methods sort boards: research designs, statistical tests and the kinds of
 * reliability and validity evidence. Same rules as the criteria boards (16
 * tiles, 4 groups, each tile true of exactly one group), but the groups are
 * labelled (`label`) instead of being diagnoses. Tile ids use their own prefix
 * ("m") so older ids never move. Server code only: the answers are here.
 */

let n = 0;
const it = (text: string, why: string): SortItem => ({ id: `m${(++n).toString(36)}`, text, why });

export const BOARDS_METHODS: SortBoard[] = [
  {
    id: "sb-m01",
    title: "Name the design",
    topic: "research",
    difficulty: 2,
    module: "research-methods",
    objective: "Match a study to its design: true experiment, quasi-experiment, correlational or single-case.",
    exams: exams("all"),
    groups: [
      { dx: "true-experiment", label: "True experiment", threshold: null, items: [
        it("Students drawn by lottery into yoga or a waiting list, anxiety compared after 8 weeks", "Random assignment to conditions the researcher controls makes it a true experiment."),
        it("Volunteers randomly given caffeine or a look-alike placebo, then a memory test", "The researcher manipulates the drug and assigns people at random, with a placebo control."),
        it("Patients randomised to CBT or usual care in a Delhi hospital trial", "A randomised controlled trial is the clinical form of the true experiment."),
        it("Random halves of a class read a story in Hindi or in English, then recall it", "Language of the story is manipulated and assignment is random."),
      ] },
      { dx: "quasi-experiment", label: "Quasi-experiment", threshold: null, items: [
        it("Two schools in Nagpur: one gets a bullying programme, the other does not", "Intact groups are compared without random assignment, so selection is a threat."),
        it("Road deaths compared for years before and after a new helmet law", "An interrupted time series: the event is studied, but no one is assigned at random."),
        it("One section gets a new teaching method; the section next door, set by the timetable, does not", "Intact classes get or miss the treatment without random assignment: a non-equivalent groups design."),
        it("Ward anxiety measured before and after a new visiting rule, against a ward without it", "A pretest and posttest with a non-equivalent comparison ward: the classic quasi-experiment."),
      ] },
      { dx: "correlational", label: "Correlational study", threshold: null, items: [
        it("Hours of phone use and sleep quality measured in 300 college students", "Two variables measured as they are, with nothing manipulated."),
        it("Family income and marks related across 40 villages in one survey", "A relationship is measured; no variable is changed by the researcher."),
        it("Loneliness scores of older adults related to how often they visit a temple", "Measured, not manipulated; any link could run either way or come from a third variable."),
        it("A survey links screen time to attention problems, but cannot say which comes first", "Direction of cause is the classic limit of a correlational design."),
      ] },
      { dx: "single-case", label: "Single-case design", threshold: null, items: [
        it("A child's tantrums counted daily: baseline, reward chart, chart removed, chart again", "Baseline and treatment phases repeated in one child is an ABAB design."),
        it("Hand washing tracked in one man while exposure starts in week 2, 4 and 6 for three rituals", "Staggered starts across behaviours make a multiple-baseline design."),
        it("A smoker's daily goal is cut from 20 to 15 to 10 cigarettes in steps", "Stepwise targets that behaviour follows make a changing-criterion design."),
        it("One patient's panic attacks graphed weekly before and after breathing training", "Repeated measures in one person across phases; the graph is read by eye for level and trend."),
      ] },
    ],
    thresholds: null,
    refs: ["Standard research methods texts: experimental, quasi-experimental, correlational and single-case designs"],
  },
];
