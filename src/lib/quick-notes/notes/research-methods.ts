import type { Assessment, Source } from "../types";

/**
 * Research methods: variables, sampling, designs, validity threats,
 * single-case designs, qualitative methods and research ethics in India.
 * Typed as assessment notes ("Covers" strip) so they draw with the existing
 * view. Every worked number was computed in a script before writing.
 */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Methods notes builder, against standard research methods texts", checkedOn: "2026-11-29", clinician: "pending" };
const LAW: Source = { basis: ["Textbook", "MHCA 2017"], checkedBy: "Methods notes builder, against ICMR guidance and the MHCA 2017 text", checkedOn: "2026-11-29", clinician: "pending" };
const links = (related: string[]) => ({ moduleId: "research-methods", related });

export const RESEARCH_NOTES: Assessment[] = [
  {
    id: "assess-rm-variables",
    type: "assessment",
    title: "Variables and hypotheses",
    aka: ["IV and DV", "Independent variable", "Dependent variable", "Confounding variable", "Operational definition", "Moderator and mediator"],
    topic: "basics",
    oneLine: "Name what you change, what you measure and what else could explain the result, then define each in a way anyone can repeat.",
    measures: "The building blocks of any study question",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The kinds of variable",
        table: {
          head: ["Variable", "What it is", "Example: peer support and exam anxiety"],
          rows: [
            ["Independent (IV)", "What the researcher changes or groups by", "Peer support group or no group"],
            ["Dependent (DV)", "What is measured as the outcome", "Exam anxiety score on a scale"],
            ["Extraneous", "Anything else that could affect the DV", "Sleep the night before, subject difficulty"],
            ["Confounding", "An extraneous variable that moves with the IV", "Only toppers volunteer for the group"],
            ["Moderator", "Changes how strong the IV to DV link is", "Support helps first-years more than final-years"],
            ["Mediator", "The route through which the IV works", "Support raises self-belief, which lowers anxiety"],
          ],
        },
      },
    ],
    sections: [
      { title: "Writing a testable hypothesis", steps: true, points: ["Start from the question: does peer support lower exam anxiety?", "Name the IV, the DV and the group: first-year students in Pune", "Define each so it can be measured: anxiety as a total score on a named scale", "Null (H0): no difference in mean anxiety between the groups", "Alternative (H1): the support group has lower mean anxiety", "Directional H1 predicts lower; non-directional only predicts different"] },
    ],
    useWhen: ["Planning a project, reading a paper's method section, or spotting a confound in a viva question"],
    cautions: ["A confound is not just any extra variable: it must vary with the IV", "A mediator explains how; a moderator says for whom or when", "An operational definition is a choice; say why you chose it"],
    more: [
      { title: "Common confusion", points: ["Students call the DV what they 'depend on'. The DV depends on the IV: it is the outcome.", "Age, sex and diagnosis cannot be manipulated. As grouping IVs they make a study quasi-experimental."] },
    ],
    example: {
      title: "spot the confound",
      lines: [
        "A Bengaluru college offers a free mindfulness class; 40 students sign up and 40 who did not are compared.",
        "IV: class or no class. DV: stress score after 6 weeks.",
        "The class group's stress is lower. Can we say the class caused it?",
        "Volunteers may already be more motivated and less stressed: motivation varies with the IV.",
        "That makes motivation a confounding variable, a selection threat.",
        "Fix: randomly assign volunteers to the class now or on a waiting list.",
      ],
    },
    links: links(["assess-rm-designs", "assess-rm-validity", "assess-stats-hypothesis"]),
    source: SRC,
    keywords: ["iv", "dv", "confound", "extraneous variable", "operational definition", "null hypothesis", "moderator", "mediator"],
  },
  {
    id: "assess-rm-sampling",
    type: "assessment",
    title: "Sampling: who gets into the study",
    aka: ["Probability sampling", "Random sampling", "Stratified sampling", "Cluster sampling", "Snowball sampling", "Purposive sampling"],
    topic: "basics",
    oneLine: "Probability samples give every member a known chance of selection, so results generalise; non-probability samples are quicker but biased.",
    measures: "How participants are chosen and how far results can be generalised",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Methods",
        table: {
          head: ["Method", "How", "Good for"],
          rows: [
            ["Simple random", "Every member has an equal chance (lottery, random numbers)", "A full list of the population exists"],
            ["Systematic", "Every kth name after a random start", "Long lists such as a roll register"],
            ["Stratified", "Split into strata, then sample randomly within each", "Making sure small groups are represented"],
            ["Cluster", "Randomly pick whole groups (schools, villages)", "Spread-out populations with no full list"],
            ["Convenience", "Whoever is easy to reach", "Pilot studies; weakest for generalising"],
            ["Purposive", "Chosen for a feature the study needs", "Qualitative work with experienced informants"],
            ["Snowball", "Participants refer others", "Hidden groups, such as people who use drugs"],
            ["Quota", "Fill set numbers per group, not at random", "Market and opinion surveys"],
          ],
        },
      },
    ],
    useWhen: ["Writing a method section, judging whether a paper's result applies to your clients, or planning a survey"],
    cautions: ["A big convenience sample is still biased: size does not fix selection", "Random sampling (who is in) is not random assignment (which group they get)", "Sampling error is the chance gap between sample and population; bias is a steady one"],
    more: [
      { title: "What drives sample size", points: ["Smaller effect to detect: more people needed", "Stricter alpha or higher power wanted: more people", "More variable scores: more people", "Expected drop-outs: add them on top"] },
    ],
    example: {
      title: "stratified and systematic samples",
      lines: [
        "A college in Ahmedabad has 1200 students: 600 arts, 400 science, 200 commerce. You need 120.",
        "Proportional stratified: 120 is one tenth of 1200, so take one tenth of each stream.",
        "Arts 600 times 0.1 = 60, science 40, commerce 20. Total 120.",
        "Systematic from the full roll: interval k = 1200 divided by 120 = 10.",
        "Pick a random start between 1 and 10, say 7, then take 7, 17, 27 and so on.",
        "Risk: if the roll lists streams in a 10-name cycle, every pick lands in the same stream.",
      ],
    },
    links: links(["assess-rm-designs", "assess-rm-validity"]),
    source: SRC,
    keywords: ["sampling", "stratified", "cluster", "systematic", "snowball", "purposive", "quota", "sample size", "sampling error"],
  },
  {
    id: "assess-rm-designs",
    type: "assessment",
    title: "Research designs: experimental, quasi and non-experimental",
    aka: ["True experiment", "Quasi-experiment", "Correlational design", "Between subjects", "Within subjects", "Solomon four-group", "Factorial design"],
    topic: "basics",
    oneLine: "A manipulated IV plus random assignment is a true experiment; without random assignment it is quasi; with no manipulation, correlational.",
    measures: "How a study is built and how strong a cause claim it supports",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Designs side by side",
        table: {
          head: ["Design", "IV manipulated?", "Random assignment?", "Cause claim"],
          rows: [
            ["True experiment (RCT)", "Yes", "Yes", "Strongest"],
            ["Quasi-experiment", "Yes, or a natural event", "No: intact groups", "Moderate, watch selection"],
            ["Ex post facto", "No: groups already differ", "No", "Weak"],
            ["Correlational", "No", "No", "None on its own"],
            ["Single-case", "Yes, in one person", "Phases, not people", "Good if effects repeat"],
          ],
        },
      },
      {
        title: "Classic layouts (R random, O measure, X treatment)",
        table: {
          head: ["Name", "Layout", "Note"],
          rows: [
            ["Pretest posttest control", "R O X O, R O O", "The workhorse experiment"],
            ["Posttest only control", "R X O, R O", "Avoids pretest sensitisation"],
            ["Solomon four-group", "Both of the above together", "Measures the effect of the pretest itself"],
            ["Non-equivalent groups", "O X O, O O (no R)", "The common quasi-experiment"],
            ["One-group pretest posttest", "O X O", "Weak: history and maturation open"],
          ],
        },
      },
    ],
    sections: [
      { title: "Between or within subjects", points: ["Between: each person in one condition; needs more people, no carry-over", "Within: each person in every condition; fewer people, more power", "Within designs need counterbalancing so order effects cancel out", "Factorial designs cross two or more IVs and test their interaction"] },
    ],
    useWhen: ["Choosing a design for a thesis, or judging how much a paper's cause claim can be trusted"],
    cautions: ["Correlation does not show which variable comes first or rule out a third variable", "A pretest can itself change people: the Solomon design checks this", "Ethics may rule out random assignment; a quasi design is then honest, not lazy"],
    example: {
      title: "pick the design",
      lines: [
        "Question: does a school yoga period reduce test anxiety in Class 9 in Indore?",
        "Ideal: randomly assign students to yoga or a games period, measure anxiety before and after.",
        "The school says sections cannot be broken up. Only whole sections can get yoga.",
        "Then use non-equivalent groups: two sections, both pretested, one gets yoga.",
        "The pretest lets you check whether the sections started out alike.",
        "Report it as quasi-experimental and name selection as the main threat.",
      ],
    },
    links: links(["assess-rm-variables", "assess-rm-validity", "assess-rm-single-case"]),
    source: SRC,
    keywords: ["experiment", "quasi experimental", "rct", "solomon four group", "counterbalancing", "between subjects", "within subjects", "ex post facto"],
  },
  {
    id: "assess-rm-validity",
    type: "assessment",
    title: "Threats to validity",
    aka: ["Internal validity", "External validity", "Campbell and Stanley", "Regression to the mean", "Hawthorne effect", "Attrition"],
    topic: "basics",
    oneLine: "Internal validity asks whether the IV really caused the change; external validity asks whether it holds for other people, places and times.",
    measures: "What else could explain a result, and how far it travels",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Threats to internal validity",
        table: {
          head: ["Threat", "What happens", "Control"],
          rows: [
            ["History", "An outside event during the study (a festival, a strike)", "A control group measured at the same time"],
            ["Maturation", "People change naturally (grow, tire, heal)", "Control group; short intervals"],
            ["Testing", "Taking the pretest changes the posttest", "Posttest only or Solomon design"],
            ["Instrumentation", "The measure or rater changes", "Same tool, trained blind raters"],
            ["Statistical regression", "Extreme scorers drift back towards the mean", "Do not select only extremes, or use controls"],
            ["Selection", "Groups differed from the start", "Random assignment"],
            ["Attrition (mortality)", "Drop-outs differ between groups", "Intention to treat; report drop-outs"],
            ["Diffusion", "The control group learns the treatment", "Separate the groups"],
          ],
        },
      },
    ],
    sections: [
      { title: "External validity and its threats", points: ["Population: results from college students may not fit older villagers", "Ecological: a lab task may not match real life", "Reactivity: people act differently when watched (Hawthorne effect)", "Experimenter expectancy: the researcher's hopes leak into results; use blinding"] },
    ],
    useWhen: ["Reading any outcome study, or answering 'what else could explain this result?'"],
    cautions: ["Tight control raises internal validity but can lower external validity", "Regression to the mean looks like improvement in anyone picked for being extreme", "Construct and statistical conclusion validity are the other two kinds to name"],
    example: {
      title: "regression to the mean",
      lines: [
        "A counsellor picks the 20 students with the highest anxiety scores out of 200 for a workshop.",
        "Their mean was 34 against a class mean of 20. After the workshop it is 27.",
        "Part of any extreme score is bad luck on the day, which is unlikely to repeat.",
        "So retested extreme scorers move towards 20 even with no workshop at all.",
        "The drop of 7 cannot be credited to the workshop on its own.",
        "Fix: randomly split the 20 into workshop and waiting list; compare the two drops.",
      ],
    },
    links: links(["assess-rm-designs", "assess-rm-variables"]),
    source: SRC,
    keywords: ["internal validity", "external validity", "history", "maturation", "regression to the mean", "attrition", "hawthorne", "selection bias"],
  },
  {
    id: "assess-rm-single-case",
    type: "assessment",
    title: "Single-case designs",
    aka: ["Single subject design", "N of 1", "AB design", "ABAB", "Reversal design", "Multiple baseline", "Changing criterion"],
    topic: "basics",
    oneLine: "Measure one person often over baseline and treatment phases. If behaviour shifts each time the phase shifts, treatment is the likely cause.",
    measures: "Treatment effects in one client, from repeated measures over phases",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Designs",
        table: {
          head: ["Design", "Layout", "Use when"],
          rows: [
            ["AB", "Baseline, then treatment", "A first look; weak, history is open"],
            ["ABAB (reversal)", "Baseline, treatment, withdraw, treatment again", "The change can reverse and withdrawal is safe"],
            ["Multiple baseline", "Treatment starts at staggered times across people, settings or behaviours", "Withdrawal would be harmful or the change cannot reverse"],
            ["Changing criterion", "Targets step up or down in stages", "Gradual goals, such as cutting cigarettes"],
            ["Alternating treatments", "Two treatments switch quickly", "Comparing two methods in one client"],
          ],
        },
      },
    ],
    sections: [
      { title: "Reading the graph", points: ["Level: the average height of each phase", "Trend: is the line already falling at baseline?", "Variability: a steady baseline makes change easier to see", "Immediacy: how fast the line moves when the phase changes", "Overlap: how many treatment points fall in the baseline range"] },
    ],
    useWhen: ["Rare problems, one client in therapy, behaviour plans in schools and special education"],
    cautions: ["Get at least three stable baseline points before starting treatment", "A falling baseline makes improvement hard to credit to treatment", "Withdrawing a working treatment needs an ethical reason and consent"],
    example: {
      title: "a reward chart for tantrums",
      lines: [
        "Baseline tantrums per day over 5 days: 8, 9, 7, 8, 9. Mean = 41 divided by 5 = 8.2.",
        "Reward chart for 6 days: 5, 4, 6, 3, 3, 2. Mean = 23 divided by 6 = 3.8.",
        "Lowest baseline point is 7. Every treatment point is below 7.",
        "Percentage of non-overlapping data (PND) = 6 of 6 = 100 percent.",
        "The level drops at once and keeps falling: a clear effect in an AB picture.",
        "To rule out a coincidence, withdraw the chart briefly (ABAB) or stagger it across settings.",
      ],
    },
    links: links(["assess-rm-designs", "assess-rm-validity"]),
    source: SRC,
    keywords: ["single case", "n of 1", "abab", "reversal", "multiple baseline", "changing criterion", "pnd", "baseline"],
  },
  {
    id: "assess-rm-qualitative",
    type: "assessment",
    title: "Qualitative methods",
    aka: ["Thematic analysis", "IPA", "Interpretative phenomenological analysis", "Grounded theory", "Narrative analysis", "Focus group", "Trustworthiness"],
    topic: "basics",
    oneLine: "Words, not numbers: interviews, focus groups or texts analysed for meaning, with rigour judged by trustworthiness, not reliability.",
    measures: "How people experience and make sense of something",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Main approaches",
        table: {
          head: ["Approach", "Aim", "Sample"],
          rows: [
            ["Thematic analysis", "Find patterns of meaning across the data", "Flexible; often 10 to 20 interviews"],
            ["IPA", "How a few people make sense of a shared experience", "Small and alike, often 3 to 10"],
            ["Grounded theory", "Build a theory from the data", "Theoretical sampling until saturation"],
            ["Narrative analysis", "How people tell their life stories", "A few rich accounts"],
            ["Discourse analysis", "How language builds social reality", "Talk or texts"],
            ["Ethnography", "A culture from the inside, by long fieldwork", "A community or setting"],
          ],
        },
      },
      {
        title: "Rigour: trustworthiness",
        table: {
          head: ["Criterion", "Means", "How"],
          rows: [
            ["Credibility", "Findings fit participants' views", "Member checking, long engagement, triangulation"],
            ["Transferability", "Readers can judge fit to their setting", "Thick description of people and place"],
            ["Dependability", "The process is consistent and traceable", "An audit trail of decisions"],
            ["Confirmability", "Findings come from the data, not the researcher", "Reflexive notes, a second coder"],
          ],
        },
      },
    ],
    sections: [
      { title: "Thematic analysis in six phases", steps: true, points: ["Get to know the data: transcribe, read, re-read", "Generate initial codes", "Build candidate themes from codes", "Review themes against the codes and the whole data", "Define and name each theme", "Write the report with vivid quotes"] },
    ],
    useWhen: ["New or sensitive topics, lived experience, and why a programme works or fails for people"],
    cautions: ["Saturation is reached when new interviews add no new codes, not at a fixed number", "Translate and back-translate quotes from Gujarati, Hindi or Tamil with care", "Keep a reflexive note of your own views and position"],
    example: {
      title: "codes to a theme",
      lines: [
        "Interviews with caregivers of people with schizophrenia in Chennai.",
        "Line: 'Relatives stopped coming home after his illness.' Code: social withdrawal of kin.",
        "Line: 'We did not tell the neighbours.' Code: hiding the illness.",
        "Line: 'Who will marry his sister now?' Code: worry about family marriage prospects.",
        "Grouped, these form a theme: stigma spreads to the whole family.",
        "Check it against every transcript, then name it and support it with two or three quotes.",
      ],
    },
    links: links(["assess-rm-ethics-india", "assess-rm-sampling"]),
    source: SRC,
    keywords: ["qualitative", "thematic analysis", "ipa", "grounded theory", "saturation", "member checking", "trustworthiness", "focus group"],
  },
  {
    id: "assess-rm-ethics-india",
    type: "assessment",
    title: "Research ethics in India",
    aka: ["ICMR guidelines", "Ethics committee", "Institutional ethics committee", "Informed consent", "Assent", "CTRI", "Debriefing"],
    topic: "law",
    oneLine: "Respect, benefit and fairness: ethics committee approval, consent in the person's own language, and extra care for vulnerable groups.",
    measures: "What must be in place before and during research with people",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The core principles",
        table: {
          head: ["Principle", "In practice"],
          rows: [
            ["Respect for persons", "Free, informed consent; the right to withdraw without loss of care"],
            ["Beneficence and non-maleficence", "Benefits outweigh risks; harm kept as low as possible"],
            ["Justice", "Fair choice of who carries the risks and who gets the benefits"],
            ["Privacy and confidentiality", "Code names, locked data, share only what consent allows"],
          ],
        },
      },
    ],
    sections: [
      { title: "What Indian guidance asks", points: ["Ethics committee approval before any data collection, as Indian research ethics guidance requires", "Consent forms in the participant's own language, explained aloud if they cannot read", "Clinical trials registered with the Clinical Trials Registry India before the first participant", "Children: parental consent plus the child's own assent when old enough to understand", "Vulnerable groups (patients, prisoners, students of the researcher) need extra protection"] },
      { title: "Under the MHCA 2017", points: ["Research with people with mental illness needs their free and informed consent", "If a person cannot consent but does not resist, the nominated representative consents", "In that case the State Mental Health Authority must also give permission", "That is allowed only if the study cannot be done with people able to consent, and has ethics committee approval", "Consent can be withdrawn at any time during the study"] },
    ],
    useWhen: ["Writing a proposal, preparing consent forms, or handling deception, distress or a disclosure during a study"],
    cautions: ["Deception needs a strong reason, no real harm, and a full debrief afterwards", "A student cannot be made to join their teacher's study for marks", "If a participant discloses risk of self-harm, the safety duty comes before the study"],
    more: [
      { title: "Before you start", steps: true, points: ["Write the protocol and consent form", "Get ethics committee approval", "Register the trial if it is one", "Train the team on consent and confidentiality", "Plan what to do if a participant is distressed"] },
    ],
    example: {
      title: "a consent problem",
      lines: [
        "A thesis survey on self-harm in Class 11 students in a Lucknow school.",
        "The principal agrees and wants all students to fill it in class.",
        "Head's permission is not consent: parents must consent and each student must assent.",
        "Students must be free to leave the survey blank with no penalty.",
        "Because of the topic, the form lists helplines and a named school counsellor.",
        "The plan says what happens if a student writes about current risk: the counsellor is told the same day.",
      ],
    },
    links: links(["assess-rm-qualitative", "assess-law-consent", "assess-law-confidentiality"]),
    source: LAW,
    keywords: ["icmr", "ethics committee", "informed consent", "assent", "ctri", "debriefing", "deception", "belmont", "mhca research"],
  },
];
