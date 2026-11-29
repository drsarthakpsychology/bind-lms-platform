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
  {
    id: "sb-m02",
    title: "Which test fits?",
    topic: "statistics",
    difficulty: 3,
    module: "statistics",
    objective: "Choose the test from the outcome, the number of groups and whether the same people give every score.",
    exams: exams("all"),
    groups: [
      { dx: "independent-t", label: "Independent t test", threshold: null, items: [
        it("Mean stress scores of 30 nurses and 30 teachers", "Two separate groups and a score near normal: independent samples t test."),
        it("Reaction time after a drug or a placebo, in two random groups", "Two independent groups compared on an interval outcome."),
        it("Empathy scores of first-year and final-year medical students", "Two different sets of people compared on mean scores."),
        it("Memory scores in a group that slept and a group kept awake", "Separate groups, one interval outcome, two conditions."),
      ] },
      { dx: "paired-t", label: "Paired t test", threshold: null, items: [
        it("Depression scores of the same 15 clients before and after therapy", "The same people give both scores, so the differences are analysed: paired t."),
        it("Twins, one in each condition, compared on a reading test", "Matched pairs count as related samples."),
        it("Heart rate of each student at rest and during a viva", "Two scores from each person on an interval scale."),
        it("Left-hand and right-hand grip strength in 25 athletes", "Two measures in the same people: a related design."),
      ] },
      { dx: "one-way-anova", label: "One-way ANOVA", threshold: null, items: [
        it("Anxiety after CBT, yoga or waiting list, in three separate groups", "Three or more independent groups on one score: one-way ANOVA."),
        it("Marks of students from four colleges in Jaipur", "Four independent groups compared at once keeps the Type I error at alpha."),
        it("Recall under three noise levels, each level a different group", "One factor with three levels, between subjects."),
        it("Job satisfaction in five departments of one bank", "Several independent groups, one interval outcome."),
      ] },
      { dx: "chi-square", label: "Chi-square test", threshold: null, items: [
        it("Whether men and women differ in choosing therapy or medicine", "Both variables are categories; the data are counts in a table."),
        it("Relapse yes or no in a treated and an untreated group", "Counts of people in categories across two groups: a 2 by 2 chi-square."),
        it("Whether blood groups in a clinic sample match the state's known shares", "One variable against expected proportions: goodness of fit."),
        it("Number of urban and rural students passing or failing a screen", "Frequencies in categories, not mean scores."),
      ] },
    ],
    thresholds: null,
    refs: ["Standard statistics texts: choice of t tests, one-way ANOVA and chi-square"],
  },
  {
    id: "sb-m03",
    title: "What kind of validity?",
    topic: "assessment",
    difficulty: 3,
    module: "assessment",
    objective: "Match each piece of evidence to content, criterion, convergent or discriminant validity.",
    exams: exams("core"),
    groups: [
      { dx: "content-validity", label: "Content validity", threshold: null, items: [
        it("A blueprint makes sure a maths test samples every chapter taught", "Covering the whole domain in the right proportion is content validity."),
        it("Ten experts rate whether each item is essential to the construct", "Expert judgement of item relevance, as in a content validity ratio."),
        it("A depression scale is checked to include sleep, appetite and guilt items", "Asking whether the items cover all parts of the construct."),
        it("Teachers confirm a reading test uses words from the class syllabus", "Match between items and the domain taught."),
      ] },
      { dx: "criterion-validity", label: "Criterion validity", threshold: null, items: [
        it("Entrance scores predict first-year marks two years later", "Scores predicting a later outcome is predictive criterion validity."),
        it("A short screen agrees with a psychiatrist's diagnosis made the same week", "Agreement with a criterion measured at the same time is concurrent validity."),
        it("A typing test correlates .60 with supervisor ratings of clerks", "A validity coefficient against a real-world criterion."),
        it("Cut-off on an autism checklist gives 85 percent sensitivity against expert assessment", "Accuracy against a gold-standard criterion."),
      ] },
      { dx: "convergent-validity", label: "Convergent validity", threshold: null, items: [
        it("A new anxiety scale correlates .70 with an older anxiety scale", "High correlation with another measure of the same construct."),
        it("Two different methods of rating empathy agree strongly", "Same trait, different methods, high agreement: the convergent part of a multitrait multimethod matrix."),
        it("Self-rated and spouse-rated extraversion correlate highly", "Different sources measuring one trait converge."),
        it("A new stress scale correlates highly with an older stress scale and a stress diary", "Scores move with other measures of the same construct."),
      ] },
      { dx: "discriminant-validity", label: "Discriminant validity", threshold: null, items: [
        it("A new anxiety scale correlates only .10 with a vocabulary test", "Low correlation with an unrelated construct shows the scale is not measuring something else."),
        it("A creativity test barely relates to IQ in the same students", "Separating creativity from general ability."),
        it("A social anxiety scale shows little link with maths ability", "Weak links with constructs it should not track."),
        it("A memory test score shows little link with the person's mood that day", "Weak links with a construct it should not track show it measures memory, not mood."),
      ] },
    ],
    thresholds: null,
    refs: ["Standard psychometrics texts: content, criterion-related, convergent and discriminant validity; multitrait multimethod matrix"],
  },
  {
    id: "sb-m04",
    title: "Which reliability?",
    topic: "assessment",
    difficulty: 1,
    module: "assessment",
    objective: "Match each check to test-retest, parallel forms, internal consistency or inter-rater reliability.",
    exams: exams("all"),
    groups: [
      { dx: "test-retest", label: "Test-retest", threshold: null, items: [
        it("The same students take the same test again after two weeks", "One test, two occasions: stability over time."),
        it("Low agreement may only mean the trait changed between sittings", "A weakness of test-retest: real change looks like error."),
        it("Students may remember their answers from the first sitting", "Carry-over memory inflates test-retest agreement."),
        it("Suited to stable traits, poor for mood that changes daily", "Stability over time only makes sense for stable constructs."),
      ] },
      { dx: "parallel-forms", label: "Parallel forms", threshold: null, items: [
        it("Form A and Form B, with matched items, given to the same group", "Two equivalent versions show whether the item sample matters."),
        it("Useful when a test must be repeated with fewer practice effects", "A new but equal form avoids remembered answers."),
        it("Hard part: writing two forms with the same mean and spread", "Building truly equivalent forms is the main cost."),
        it("Also called alternate or equivalent forms reliability", "Other names for the same method."),
      ] },
      { dx: "internal-consistency", label: "Internal consistency", threshold: null, items: [
        it("Cronbach's alpha from one sitting of a 20-item scale", "Alpha shows how well the items hang together."),
        it("Odd items scored against even items, then stepped up with Spearman-Brown", "Split-half reliability is a form of internal consistency."),
        it("KR-20 for a test of right or wrong items", "Kuder-Richardson 20 is alpha for items scored 0 or 1."),
        it("Very high values may mean the items repeat each other", "Alpha above about .95 often signals redundant items."),
      ] },
      { dx: "inter-rater", label: "Inter-rater", threshold: null, items: [
        it("Two psychologists score the same Rorschach records", "Agreement between scorers on the same responses."),
        it("Cohen's kappa for two clinicians' diagnoses of 50 patients", "Kappa corrects agreement between raters for chance."),
        it("Intraclass correlation for three observers rating play", "ICC suits ratings on a scale by several raters."),
        it("Raised by clear scoring rules and rater training", "Training and a manual reduce scorer differences."),
      ] },
    ],
    thresholds: null,
    refs: ["Standard psychometrics texts: test-retest, alternate forms, internal consistency (alpha, KR-20, split-half) and inter-rater reliability"],
  },
];
