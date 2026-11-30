import type { Source, Therapy } from "../types";

/** Positive psychology in practice. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_POSITIVE: Therapy[] = [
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
];
