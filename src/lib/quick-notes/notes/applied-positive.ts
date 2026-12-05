import type { QuickNote, Source } from "../types";

/** Positive psychology: interventions, theories of wellbeing, resilience and growth. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_POSITIVE: QuickNote[] = [
  {
    id: "therapy-positive-interventions",
    type: "therapy",
    title: "Positive psychology interventions: what to use and when",
    aka: ["Positive interventions", "PERMA", "Signature strengths", "Gratitude", "Learned optimism", "Hope theory", "Self-compassion", "Broaden and build"],
    topic: "therapy",
    oneLine: "Small, regular exercises that build positive emotion, strengths, meaning and hope; they add to treatment but never replace it.",
    usedFor: ["Wellbeing in students and workers", "Recovery after depression is treated", "Building resilience in schools", "Stress and burnout, alongside changing the work"],
    model: "Positive emotions broaden thinking and build resources; strengths and hope give routes and will to reach goals.",
    steps: ["Ask what is going well and what the person wants more of", "Pick one exercise that fits their values and culture", "Practise for a few weeks, a few times a week", "Review: what helped, what felt forced", "Keep what fits; stop what makes things worse"],
    techniques: [
      { name: "Signature strengths", what: "Find top strengths and use them in a new way each week" },
      { name: "Three good things", what: "Write three things that went well and why, each night" },
      { name: "Gratitude visit", what: "Write and read a letter of thanks to someone" },
      { name: "Best possible self", what: "Imagine and write about a future where things go well" },
      { name: "ABCDE disputation", what: "Test pessimistic beliefs: are they permanent, pervasive, personal?" },
      { name: "Hope mapping", what: "Goal, several routes, and 'I can' statements for each route" },
      { name: "Self-compassion break", what: "Kindness, common humanity, and noticing the pain mindfully" },
    ],
    table: {
      title: "PERMA",
      table: {
        head: ["Part", "Means"],
        rows: [
          ["Positive emotion", "Joy, gratitude, calm, hope"],
          ["Engagement", "Absorption and flow in what you do"],
          ["Relationships", "Warm, supportive ties"],
          ["Meaning", "Belonging to and serving something larger"],
          ["Accomplishment", "Reaching goals that matter to you"],
        ],
      },
    },
    soundsLike: ["'Tell me about a time this week you were at your best.'", "'If you used your curiosity at work tomorrow, what would that look like?'", "'What would you say to a friend who failed this test?'"],
    notFor: ["Severe depression or suicidal thoughts: assess risk and treat first", "Grief in its early weeks, when 'be positive' feels dismissive", "Covering up unfair or unsafe conditions at school or work"],
    india: ["Gratitude and service fit many family and religious traditions; use the client's own words", "Seva and duty can be meaning sources; check they are chosen, not pressure", "Avoid pushing a Western 'self first' frame on clients who value family harmony"],
    more: [
      { title: "Common confusion", points: ["Positive psychology is not forced positive thinking", "Self-compassion is not self-pity or lowering standards", "Effects are small on average; fit to the person matters most"] },
    ],
    example: {
      title: "A bored bank clerk",
      lines: [
        "A bank employee in Bengaluru feels flat at work; no depression on screening.",
        "VIA strengths: curiosity and love of learning on top.",
        "Plan: each week, one new way to use them, such as learning the new loan software and teaching it to the team.",
        "Six weeks later he reports more energy at work and has offered to train new staff.",
      ],
    },
    links: { moduleId: "applied", related: ["therapy-behavioural-activation", "theory-stress-coping"] },
    source: SRC,
    keywords: ["positive psychology", "perma", "seligman", "signature strengths", "via", "gratitude", "three good things", "learned optimism", "explanatory style", "hope theory", "snyder", "self compassion", "neff", "broaden and build", "fredrickson"],
  },
  {
    id: "theory-wellbeing",
    type: "theory",
    title: "Theories of wellbeing: happiness, flourishing and strengths",
    aka: ["Subjective wellbeing", "Diener", "Hedonic", "Eudaimonic", "Ryff", "Psychological wellbeing", "Keyes", "Flourishing", "Languishing", "Dual continua", "Flow", "Csikszentmihalyi", "VIA strengths", "Hedonic treadmill"],
    topic: "theory",
    oneLine: "Wellbeing is feeling good and functioning well; it is more than the absence of illness, and can be measured and built.",
    who: "Ed Diener, Carol Ryff, Corey Keyes, Mihaly Csikszentmihalyi, Martin Seligman, Christopher Peterson",
    coreIdea: "Hedonic wellbeing is pleasure and life satisfaction; eudaimonic wellbeing is meaning, growth and living by one's values.",
    tables: [
      {
        title: "Main models",
        table: {
          head: ["Model", "Who", "Parts"],
          rows: [
            ["Subjective wellbeing", "Diener", "Life satisfaction, more positive feeling, less negative feeling"],
            ["Psychological wellbeing", "Ryff", "Self-acceptance, positive relations, autonomy, mastery of one's world, purpose, growth"],
            ["Mental health continuum", "Keyes", "Flourishing, moderate, languishing; separate from mental illness (dual continua)"],
            ["Flow", "Csikszentmihalyi", "Full absorption when a clear challenge meets matching skill"],
            ["Character strengths (VIA)", "Peterson and Seligman", "Six virtues and 24 strengths, such as kindness, curiosity, perseverance"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Hedonic treadmill", means: "People return near their usual happiness after good or bad events" },
      { term: "Life satisfaction", means: "A person's own overall judgement of their life" },
      { term: "Languishing", means: "Low wellbeing without a mental illness: life feels empty and stuck" },
      { term: "Dual continua", means: "Mental illness and mental health are related but separate scales" },
      { term: "Signature strengths", means: "A person's top strengths that feel natural and energising to use" },
    ],
    inTheClinic: [
      "After symptoms improve, ask about meaning, relationships and engagement, not only symptoms",
      "A person can have a mental illness and still flourish in parts of life, and the reverse",
      "Strengths found in assessment help plan therapy goals",
    ],
    limits: ["Most measures come from Western samples; Indian ideas such as duty and harmony may weigh differently", "Self-report scales are open to the wish to look good"],
    more: [
      { title: "Common confusion", points: ["Wellbeing is not constant happiness; negative feelings are part of a good life", "Flow needs a matched challenge; too easy is boring, too hard is anxious", "Languishing is not depression, but it raises the risk of later illness"] },
    ],
    example: {
      title: "Recovered but empty",
      lines: [
        "Farhan, 35, an engineer in Hyderabad, has recovered from depression; PHQ-9 is 4",
        "He says, 'I am not sad, just going through the motions': low wellbeing, languishing",
        "Ryff areas lowest: purpose and personal growth",
        "Plan: name values, use signature strengths (curiosity, teaching) at work, join a weekend coding class for children",
        "Two months on, he reports more purpose and looks forward to weekends",
      ],
    },
    links: { moduleId: "applied", related: ["therapy-positive-interventions", "theory-resilience-growth", "theory-motivation"] },
    source: SRC,
    keywords: ["wellbeing", "diener", "subjective wellbeing", "ryff", "eudaimonic", "hedonic", "keyes", "flourishing", "languishing", "flow", "csikszentmihalyi", "via", "character strengths", "hedonic treadmill"],
  },
  {
    id: "theory-resilience-growth",
    type: "theory",
    title: "Resilience and post-traumatic growth",
    aka: ["Resilience", "Ordinary magic", "Masten", "Protective factors", "Kauai study", "Emmy Werner", "Post-traumatic growth", "PTG", "Tedeschi and Calhoun", "Bonanno trajectories"],
    topic: "trauma",
    oneLine: "Most people do fairly well after adversity because of ordinary supports; some also report growth, alongside the pain.",
    who: "Ann Masten, Michael Rutter, Emmy Werner, George Bonanno, Richard Tedeschi and Lawrence Calhoun",
    coreIdea: "Resilience is a process built from personal, family and community resources, not a fixed trait some people have.",
    tables: [
      {
        title: "Paths after a loss or trauma (Bonanno)",
        table: {
          head: ["Path", "Looks like"],
          rows: [
            ["Resilience", "Brief upset, steady functioning throughout: the most common path"],
            ["Recovery", "Clear distress for months, then a return to usual life"],
            ["Chronic", "Distress stays high for a long time"],
            ["Delayed", "Fine at first, worse later"],
          ],
        },
      },
      {
        title: "Protective factors",
        table: {
          head: ["Level", "Examples"],
          rows: [
            ["Person", "Problem solving, self-control, hope, a sense of humour"],
            ["Family", "At least one warm, steady adult; clear routines"],
            ["Community", "School, faith groups, services, safe neighbours"],
          ],
        },
      },
      {
        title: "Growth after trauma: five areas",
        table: {
          head: ["Area", "Example"],
          rows: [
            ["Relating to others", "Closer to family; more compassion"],
            ["New possibilities", "A new path or purpose"],
            ["Personal strength", "'If I survived that, I can face this'"],
            ["Spiritual or existential change", "A deeper sense of meaning or faith"],
            ["Appreciation of life", "Valuing small daily things more"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Ordinary magic", means: "Masten: resilience comes from common systems such as family, school and community" },
      { term: "Steeling effect", means: "Rutter: manageable stress can make later coping stronger" },
      { term: "Kauai study", means: "Werner followed children born in 1955; many at high risk grew into capable adults" },
      { term: "Post-traumatic growth", means: "Positive change reported after a struggle with trauma; it sits alongside distress" },
    ],
    inTheClinic: [
      "Ask what has helped the person get through hard times before",
      "Build on supports that exist: a teacher, a sibling, a faith group",
      "Do not push growth; let the person name it, if and when it comes",
      "Resilience does not mean no need for help: treat PTSD or depression when present",
    ],
    limits: ["Growth is self-reported and may partly be a way of coping", "Resilience language can blame people who struggle with heavy, unfair stress"],
    more: [
      { title: "Common confusion", points: ["Resilience is not the absence of distress; it is doing fairly well despite it", "Growth and PTSD can be present at the same time", "Resilience can be built at any age, not only in childhood"] },
    ],
    example: {
      title: "After the floods",
      lines: [
        "Thomas, 45, a farmer in Kerala, lost his house in a flood a year ago",
        "First months: poor sleep and fear of rain; no PTSD diagnosis at six months",
        "Supports: his church group, neighbours who rebuilt together, a daughter at college",
        "Now he volunteers on the village disaster team and says he values each day more",
        "Clinician notes resilience with reported growth; still asks about sleep and fear each monsoon",
      ],
    },
    links: { moduleId: "applied", related: ["theory-wellbeing", "theory-stress-coping", "criteria-ptsd", "compare-grief"] },
    source: SRC,
    keywords: ["resilience", "masten", "ordinary magic", "rutter", "werner", "kauai", "bonanno", "trajectories", "post traumatic growth", "tedeschi", "calhoun", "protective factors"],
  },
];
