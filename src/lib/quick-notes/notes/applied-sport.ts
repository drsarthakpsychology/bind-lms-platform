import type { Source, Theory } from "../types";

/** Sports and performance psychology. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_SPORT: Theory[] = [
  {
    id: "theory-sport-performance",
    type: "theory",
    title: "Sports psychology: arousal, anxiety and mental skills",
    aka: ["Sport psychology", "Inverted U", "Catastrophe model", "IZOF", "Imagery", "PETTLEP", "Self-talk", "Choking", "Nideffer", "Performance anxiety"],
    topic: "theory",
    oneLine: "Each athlete and skill has a best level of arousal; goals, imagery, self-talk and routines help reach it under pressure.",
    who: "Yerkes and Dodson, Lew Hardy, Yuri Hanin, Robert Nideffer, Sian Beilock",
    coreIdea: "Pressure changes attention and arousal; trained routines keep skills automatic when it matters.",
    tables: [
      {
        title: "Arousal and anxiety models",
        table: {
          head: ["Model", "Says", "Use it to"],
          rows: [
            ["Inverted U", "Performance rises with arousal, then falls; fine skills peak lower", "Calm an archer, pump up a lifter"],
            ["Catastrophe (Hardy)", "With high worry, extra arousal brings a sudden collapse, slow to recover", "Teach worry control, not only relaxation"],
            ["IZOF (Hanin)", "Each athlete has a personal best band of anxiety", "Find each player's own zone from past bests"],
            ["Reversal theory", "The same arousal can feel like excitement or anxiety", "Reframe 'nervous' as 'ready'"],
          ],
        },
      },
      {
        title: "Mental skills toolkit",
        table: {
          head: ["Skill", "Example"],
          rows: [
            ["Process goals", "'Watch the ball onto the bat', fully in the player's control"],
            ["Imagery, PETTLEP", "Rehearse in kit, in stance, at real speed, with real feelings"],
            ["Self-talk", "Short cue words: 'smooth', 'eyes up'"],
            ["Pre-performance routine", "The same breath, bounce and look before every serve"],
            ["Attention control", "Narrow external before a penalty; broad external to read the field"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Choking", means: "Performing below skill under pressure, often from step-by-step monitoring of an automatic movement" },
      { term: "Flow", means: "Full absorption when challenge and skill are both high" },
      { term: "Task and social cohesion", means: "Unity about the team's goals versus liking each other" },
      { term: "Social facilitation", means: "An audience helps well-learned skills and harms new ones" },
    ],
    inTheClinic: [
      "Ask when the athlete played their best and how they felt just before",
      "Teach a routine and practise it in training, not first at the final",
      "Injured athletes often fear reinjury and lose identity; screen mood as well",
    ],
    limits: ["Most models come from lab tasks and Western athletes", "Mental skills help but cannot replace physical training"],
    more: [
      { title: "Common confusion", points: ["Outcome goals (win the match) are not process goals (watch the ball)", "Relaxation is not always the answer; some athletes need more arousal", "Medical clearance after injury is not psychological readiness"] },
      { title: "Indian settings", points: ["Sports psychologists work with national camps, state academies and private teams", "Pressure from family and selection can matter more than the match itself", "Coaches may expect 'mental toughness' talk; build skills instead"] },
    ],
    example: {
      title: "The archer who shakes",
      lines: [
        "A junior archer in Pune shakes and rushes her shots in finals; in practice she is steady.",
        "Pattern: too much arousal for a fine skill, and worry about selection.",
        "Plan: a breath and cue word routine before each arrow, PETTLEP imagery of finals, and process goals only.",
        "At the next state meet her final round scores match her practice scores.",
      ],
    },
    links: { moduleId: "applied", related: ["theory-stress-coping", "therapy-relaxation"] },
    source: SRC,
    keywords: ["sports psychology", "inverted u", "yerkes dodson", "catastrophe model", "izof", "reversal theory", "imagery", "pettlep", "self talk", "routine", "choking", "nideffer", "attention", "cohesion", "injury"],
  },
];
