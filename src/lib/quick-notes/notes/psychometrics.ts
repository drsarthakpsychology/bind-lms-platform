import type { Assessment, Source } from "../types";

/**
 * Psychometrics: reliability, validity, norms and error, item analysis, test
 * construction, personality tests, cultural fairness and explaining scores to
 * clients. Every worked number was computed in a script before writing.
 */
const SRC: Source = { basis: ["Textbook", "Scale manual"], checkedBy: "Methods notes builder, arithmetic checked in a script", checkedOn: "2026-11-29", clinician: "pending" };
const links = (related: string[]) => ({ moduleId: "assessment", summaryId: "assessment", related });

export const PSYCHOMETRIC_NOTES: Assessment[] = [
  {
    id: "assess-psy-reliability",
    type: "assessment",
    title: "Reliability: kinds and numbers",
    aka: ["Test-retest", "Parallel forms", "Split-half", "Spearman-Brown", "Cronbach's alpha", "KR-20", "Cohen's kappa", "Inter-rater reliability"],
    topic: "assessment",
    oneLine: "Reliability is consistency: the share of score differences that is true difference, not error. Pick the kind that fits the error you fear.",
    measures: "How consistent scores are across time, forms, items and raters",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Kinds of reliability",
        table: {
          head: ["Kind", "Error it checks", "Statistic"],
          rows: [
            ["Test-retest", "Change over time", "r between two sittings"],
            ["Parallel forms", "Which items were sampled", "r between Form A and Form B"],
            ["Split-half", "Item sampling, one sitting", "r of halves, stepped up by Spearman-Brown"],
            ["Internal consistency", "Items not hanging together", "Cronbach's alpha; KR-20 for right or wrong items"],
            ["Inter-rater", "Scorers disagreeing", "Kappa (categories), ICC (ratings)"],
          ],
        },
      },
    ],
    sections: [
      { title: "What raises reliability", points: ["More good items (Spearman-Brown shows how much)", "A wider spread of ability in the sample", "Clear instructions and scoring rules", "Trained raters and a standard setting"] },
      { title: "Rough guide", points: [".90 or more for decisions about one person (diagnosis, certificates)", ".70 to .80 is enough for research on group means", "Alpha above about .95 can mean items repeat each other"] },
    ],
    useWhen: ["Choosing a test, reading a manual, and judging how far to trust one person's score"],
    cautions: ["Reliability belongs to scores in a sample, not to the test forever", "Speed tests give falsely high split-half values", "Kappa is lower than raw agreement because it removes chance agreement"],
    more: [
      {
        title: "Worked example: Cohen's kappa",
        points: [
          "Two clinicians judge 50 patients as depressed or not. Both yes: 20. Both no: 15. Disagree: 15.",
          "Observed agreement = (20 plus 15) divided by 50 = .70.",
          "Rater 1 says yes to 25, rater 2 to 30. Chance agreement = (25 times 30 plus 25 times 20) divided by 2500 = .50.",
          "Kappa = (.70 minus .50) divided by (1 minus .50) = .40: only fair to moderate.",
        ],
      },
    ],
    example: {
      title: "Spearman-Brown for a split-half",
      lines: [
        "A 40-item scale is split into odd and even halves; the halves correlate .70.",
        "That .70 is the reliability of a 20-item test, so it must be stepped up.",
        "Spearman-Brown: 2 times .70 divided by (1 plus .70) = 1.40 divided by 1.70 = .82.",
        "General form for k times as long: k times r divided by (1 plus (k minus 1) times r).",
        "So tripling a test with reliability .50 gives 1.5 divided by 2 = .75.",
      ],
    },
    links: links(["assess-psy-validity", "assess-psy-sem-norms", "assess-psy-item-analysis"]),
    source: SRC,
    keywords: ["reliability", "test retest", "split half", "spearman brown", "cronbach alpha", "kr 20", "kappa", "inter rater", "icc"],
  },
  {
    id: "assess-psy-validity",
    type: "assessment",
    title: "Validity: kinds of evidence",
    aka: ["Content validity", "Criterion validity", "Concurrent validity", "Predictive validity", "Construct validity", "Convergent validity", "Discriminant validity", "MTMM"],
    topic: "assessment",
    oneLine: "Validity is whether scores mean what you claim for the use you have in mind. It is built from several kinds of evidence, not one number.",
    measures: "Evidence that a test's scores support the decisions made with them",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Kinds of evidence",
        table: {
          head: ["Kind", "Question", "Evidence"],
          rows: [
            ["Face", "Does it look right to the test-taker?", "Opinion only; not real evidence"],
            ["Content", "Do the items cover the whole domain?", "Blueprint, expert ratings, content validity ratio"],
            ["Concurrent", "Does it agree with a criterion now?", "r or accuracy against a gold standard"],
            ["Predictive", "Does it predict a later outcome?", "r with later marks, job ratings, relapse"],
            ["Convergent", "Does it agree with measures of the same trait?", "High r with an older scale"],
            ["Discriminant", "Is it unlike measures of other traits?", "Low r with unrelated scales"],
            ["Factorial", "Do items group as the theory says?", "Factor analysis"],
          ],
        },
      },
    ],
    sections: [
      { title: "Key ideas", points: ["Construct validity is the umbrella: all evidence that scores reflect the construct", "The multitrait multimethod matrix checks convergent and discriminant evidence together", "Reliability limits validity: an unreliable test cannot correlate well with anything", "Incremental validity: does the test add prediction beyond what you already know?"] },
    ],
    useWhen: ["Choosing a test for a purpose, writing a test manual, or judging a new scale in a paper"],
    cautions: ["A test can be valid for one use and not another", "Face validity helps cooperation but proves nothing", "Validity found in Delhi students needs checking before use with rural adults"],
    example: {
      title: "what a validity coefficient means",
      lines: [
        "A clerical aptitude test correlates .60 with supervisor ratings a year later.",
        "That is predictive validity, a strong coefficient for a real-world criterion.",
        "r squared = .36: the test accounts for 36 percent of the differences in ratings.",
        "64 percent depends on other things: motivation, training, the supervisor.",
        "A test with r of .30 explains only 9 percent, yet can still help when many apply for few posts.",
      ],
    },
    links: links(["assess-psy-reliability", "assess-psy-construction", "assess-stats-correlation"]),
    source: SRC,
    keywords: ["validity", "content validity", "criterion validity", "predictive", "concurrent", "construct validity", "convergent", "discriminant", "mtmm"],
  },
  {
    id: "assess-psy-sem-norms",
    type: "assessment",
    title: "Norms and the standard error of measurement",
    aka: ["SEM", "Standard error of measurement", "Confidence band", "True score", "Norm group", "Percentile rank", "Local norms"],
    topic: "assessment",
    oneLine: "A score is a band, not a point: the SEM turns reliability into points of error, and norms say what the score means against similar people.",
    measures: "How much error sits in one score, and whom it is compared with",
    measuresLabel: "Covers",
    sections: [
      { title: "The ideas", points: ["Classical test theory: observed score = true score plus error", "SEM = SD times the square root of (1 minus reliability)", "68 percent band = score plus or minus 1 SEM; 95 percent band = plus or minus 1.96 SEM", "To compare two scores, use the standard error of the difference: larger than either SEM"] },
      { title: "Good norms are", points: ["Recent: old norms make scores look too high today (the Flynn effect)", "Representative: age, sex, region, schooling, language, urban and rural", "Large enough in each age band", "Matched to the client: local norms when national ones do not fit"] },
    ],
    useWhen: ["Writing any test report, checking a cut-off decision, or comparing two scores of one person"],
    cautions: ["Never report a single IQ number without its band near a cut-off", "Norms from another country may not fit Indian clients", "Percentiles are not equal steps: 50 to 60 is a smaller raw change than 90 to 99"],
    example: {
      title: "an IQ score as a band",
      lines: [
        "A child's full scale IQ is 104. SD = 15, reliability = .91.",
        "SEM = 15 times square root of .09 = 15 times .3 = 4.5.",
        "95 percent band = 104 plus or minus 1.96 times 4.5 = 104 plus or minus 8.8.",
        "So the true score likely lies between about 95 and 113: the average range.",
        "If two of her index scores are 9 points apart and each also has an SEM of 4.5, the SE of the difference is 4.5 times 1.41 = 6.4.",
        "At 95 percent the gap must reach about 12.5 points, so 9 points may be chance.",
      ],
    },
    links: links(["assess-psy-reliability", "assess-stats-z-scores", "assess-psy-reporting"]),
    source: SRC,
    keywords: ["sem", "standard error of measurement", "confidence band", "true score", "norms", "flynn effect", "local norms", "standard error of difference"],
  },
  {
    id: "assess-psy-item-analysis",
    type: "assessment",
    title: "Item analysis",
    aka: ["Item difficulty", "Difficulty index", "Discrimination index", "Distractor analysis", "Item-total correlation", "Item response theory"],
    topic: "assessment",
    oneLine: "Keep items of useful difficulty that top scorers get right more often than low scorers, and check that every wrong option draws someone.",
    measures: "How well each item works inside a test",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The numbers",
        table: {
          head: ["Index", "How", "Rough rule"],
          rows: [
            ["Difficulty (p)", "Share of people who get it right", "Around .30 to .70 for most tests"],
            ["Discrimination (D)", "p in top group minus p in bottom group", ".40 and above very good; below .20 revise or drop"],
            ["Item-total r", "Item score with total of the other items", "Low or negative: the item measures something else"],
            ["Distractors", "Who chooses each wrong option", "Each should draw some low scorers"],
          ],
        },
      },
    ],
    sections: [
      { title: "Item response theory in brief", points: ["Models the chance of a right answer from the person's ability", "Each item has a difficulty, a discrimination and, in some models, a guessing value", "Item values do not depend on the sample in the way p and D do", "Lets computer tests choose the next item to fit the person"] },
    ],
    useWhen: ["After a pilot run of a new test, and when revising class or entrance papers"],
    cautions: ["Upper and lower groups are often the top and bottom 27 percent", "A negative D means low scorers do better: check the key first", "Mastery tests may keep very easy items on purpose"],
    example: {
      title: "difficulty and discrimination",
      lines: [
        "120 students take a test. The top 30 and the bottom 30 scorers (the top and bottom quarters) form the two groups.",
        "On item 12, 24 of the top 30 and 12 of the bottom 30 are right.",
        "Difficulty p = (24 plus 12) divided by 60 = .60: medium.",
        "Discrimination D = (24 minus 12) divided by 30 = .40: very good.",
        "Option C drew no one at all: it is a useless distractor. Rewrite it.",
      ],
    },
    links: links(["assess-psy-construction", "assess-psy-reliability"]),
    source: SRC,
    keywords: ["item analysis", "difficulty index", "discrimination index", "distractor", "item total correlation", "irt", "item response theory"],
  },
  {
    id: "assess-psy-construction",
    type: "assessment",
    title: "Building and adapting a test",
    aka: ["Test construction", "Blueprint", "Content validity ratio", "Pilot study", "Translation", "Back translation", "Test adaptation"],
    topic: "assessment",
    oneLine: "Define the construct, write and review items, pilot, analyse items, then show reliability, validity and norms in a manual.",
    measures: "The steps from an idea to a usable test",
    measuresLabel: "Covers",
    sections: [
      { title: "Steps", steps: true, points: ["Define the construct, purpose and who will take the test", "Write a blueprint: content areas against how many items each", "Write more items than needed; experts rate each for relevance", "Pilot on a sample like the target group; run item analysis", "Check reliability and gather validity evidence on a fresh sample", "Build norms on a large, representative sample", "Write the manual: administration, scoring, norms, limits"] },
      { title: "Adapting a test into an Indian language", points: ["Forward translate by two people, back translate by another, then compare", "Check that ideas carry over, not just the words (an item about snow or dating may fail)", "Pilot for understanding with think-aloud interviews", "Check the factor structure and item bias in the new group", "Build local norms; do not reuse the original country's norms"] },
    ],
    useWhen: ["A thesis that builds or adapts a scale, and judging whether a translated tool can be trusted"],
    cautions: ["A literal translation can change what an item measures", "Permission is needed from the copyright holder to adapt a published test", "Never publish a cut-off without checking it against a criterion"],
    example: {
      title: "content validity ratio for one item",
      lines: [
        "Ten experts rate whether an item is essential to the construct.",
        "Eight say essential. Lawshe's ratio: CVR = (n essential minus N/2) divided by (N/2).",
        "CVR = (8 minus 5) divided by 5 = .60.",
        "With 10 experts the usual minimum is about .62, so this item falls just short and is dropped or rewritten.",
        "If nine say essential: (9 minus 5) divided by 5 = .80, kept.",
      ],
    },
    links: links(["assess-psy-item-analysis", "assess-psy-validity", "assess-psy-fairness"]),
    source: SRC,
    keywords: ["test construction", "blueprint", "content validity ratio", "lawshe", "pilot", "back translation", "test adaptation", "manual"],
  },
  {
    id: "assess-psy-personality-tests",
    type: "assessment",
    title: "Personality tests in use in India",
    aka: ["MMPI-2", "16PF", "EPQ-R", "NEO-FFI", "Big Five", "Objective personality tests", "Validity scales"],
    topic: "assessment",
    oneLine: "Self-report inventories compare a person's answers with norms on set traits or clinical scales; projective tests read open responses.",
    measures: "Personality traits and clinical patterns",
    whoFills: "self",
    tables: [
      {
        title: "Common inventories",
        table: {
          head: ["Test", "Gives", "Scores"],
          rows: [
            ["MMPI-2", "Validity scales and 10 clinical scales", "T scores; 65 or more is high"],
            ["16PF", "Sixteen primary traits and five global factors", "Sten scores, 1 to 10"],
            ["EPQ-R", "Extraversion, neuroticism, psychoticism, and a lie scale", "Raw and percentile"],
            ["NEO-FFI and NEO-PI-R", "The Big Five domains (the PI-R adds facets)", "T scores"],
          ],
        },
      },
    ],
    sections: [
      { title: "Reading the validity scales first", points: ["L (lie): claims of unlikely virtue", "F (infrequency): rare answers; very high suggests overreporting, confusion or random answering", "K (correction): defensiveness", "Cannot say: too many blanks make the profile unreadable", "Only then read the clinical scales"] },
    ],
    useWhen: ["Personality description for therapy planning, selection settings, and diagnostic questions alongside interview"],
    cautions: ["Language level matters: check the person reads the version given", "Norms from the original country may not fit; use Indian norms where they exist", "A high scale is a hypothesis to check in interview, not a diagnosis"],
    example: {
      title: "reading a 16PF sten",
      lines: [
        "Stens run 1 to 10 with mean 5.5 and SD 2.",
        "A sten of 8 is (8 minus 5.5) divided by 2 = 1.25 SD above the mean.",
        "Stens 1 to 3 are low, 4 to 7 average, 8 to 10 high.",
        "So 8 on warmth is clearly high: likely outgoing and attentive to people.",
        "Check it against what the person and others report before writing it in a report.",
      ],
    },
    links: links(["assess-iq-personality", "assess-projective", "assess-psy-reporting"]),
    source: SRC,
    keywords: ["mmpi", "16pf", "epq", "neo", "big five", "validity scales", "sten", "t score", "personality inventory"],
  },
  {
    id: "assess-psy-fairness",
    type: "assessment",
    title: "Cultural fairness in testing",
    aka: ["Test bias", "Culture-fair tests", "Differential item functioning", "DIF", "Measurement invariance", "Culture-free"],
    topic: "assessment",
    oneLine: "A test is biased when people of equal ability score differently because of their group. Fairness needs fitting items, language and norms.",
    measures: "Whether a test works the same way across groups",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Kinds of bias",
        table: {
          head: ["Kind", "Example in India"],
          rows: [
            ["Construct bias", "The idea itself differs, such as what 'assertive' means at home"],
            ["Method bias", "Timed tasks or answer sheets new to a first-time test-taker"],
            ["Item bias", "An item about trains in a village with no railway"],
            ["Language bias", "A child schooled in Marathi tested in English"],
            ["Norm bias", "Urban, educated norms used for rural adults"],
            ["Predictive bias", "The test predicts college marks less well for one group"],
          ],
        },
      },
    ],
    sections: [
      { title: "What helps", points: ["Test in the person's strongest language, with adapted items", "Non-verbal tests such as Raven's matrices reduce, but do not remove, culture effects", "Check items for differential functioning between groups", "Use norms that match age, schooling, language and region", "Add interview, history and observation; never decide on one score"] },
    ],
    useWhen: ["Testing clients from a different language, schooling or region from the norm group"],
    cautions: ["No test is culture-free; 'culture-fair' means less loaded", "A group difference in mean scores is not proof of bias on its own", "Low schooling lowers scores on many tests; say so in the report"],
    example: {
      title: "a bias problem in a clinic",
      lines: [
        "A 9-year-old from a tribal area of Jharkhand, schooled in Santali, is referred for slow learning.",
        "An English verbal IQ test gives 72.",
        "Ask: is this low ability, or a test in a weak language with unfamiliar items?",
        "Use a non-verbal test (coloured progressive matrices) and an interpreter.",
        "Add the Vineland Social Maturity Scale (VSMS) from the parent for everyday skills.",
        "If non-verbal and adaptive scores are average, the first score reflected the test, not the child.",
      ],
    },
    links: links(["assess-iq-india", "assess-psy-construction", "assess-psy-reporting"]),
    source: SRC,
    keywords: ["test bias", "culture fair", "dif", "differential item functioning", "measurement invariance", "language", "norms", "raven"],
  },
  {
    id: "assess-psy-reporting",
    type: "assessment",
    title: "Explaining scores to clients and families",
    aka: ["Feedback session", "Test feedback", "Reporting scores", "Percentile in plain words", "Communicating results"],
    topic: "assessment",
    oneLine: "Lead with what results mean for daily life, use percentiles and ranges in plain words, name strengths, and check what the family understood.",
    measures: "How to share test results in words people can use",
    measuresLabel: "Covers",
    sections: [
      { title: "A feedback session", steps: true, points: ["Ask what they hoped the testing would answer", "Give the main finding first, in one or two sentences", "Explain scores as ranges and percentiles: 'better than about 30 out of 100 children her age'", "Name strengths as clearly as difficulties", "Link results to concrete next steps at school, home or work", "Ask them to say back what they will tell others", "Give a short written summary in their language"] },
      { title: "Words that work", points: ["'Below average' rather than a label they will hear as permanent", "'The score is a range' rather than one exact number", "'This test shows' rather than 'you are'"] },
    ],
    useWhen: ["After any assessment, with clients, parents, teachers or referring doctors"],
    cautions: ["Raw IQ numbers often stick and hurt; give them only with their meaning and band", "Do not share item content or answers; it spoils the test for others", "Confidentiality: tell only those the client agreed to, unless there is a safety duty"],
    example: {
      title: "a parent asks 'what is her IQ?'",
      lines: [
        "Scores: full scale 84 (95 percent band about 75 to 93, with an SEM of 4.5); a verbal index of 78; a non-verbal index of 98.",
        "Start: 'Rani's thinking skills overall are a little below most children her age.'",
        "Percentile: 84 is about the 14th percentile. 'About 14 out of 100 children score at or below her.'",
        "Strength: 'Her puzzle and pattern skills are right in the average range.'",
        "Need: 'Words and language are harder for her, which may explain the reading trouble.'",
        "Next steps: speech and language support and a remedial teacher, with a review in a year.",
      ],
    },
    links: links(["assess-psy-sem-norms", "assess-report-writing", "assess-stats-z-scores"]),
    source: SRC,
    keywords: ["feedback", "reporting scores", "explain iq", "percentile plain words", "parents", "test results", "communication"],
  },
];
