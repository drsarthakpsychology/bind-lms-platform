import type { Source, Theory } from "../types";

/** Sports and performance psychology: mental skills, teams and coaching, injury and burnout. */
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
  {
    id: "theory-sport-teams",
    type: "theory",
    title: "Teams and coaching: cohesion, leadership and motivational climate",
    aka: ["Team cohesion", "Carron", "Ringelmann effect", "Social loafing", "Steiner", "Chelladurai", "Multidimensional model of leadership", "Motivational climate", "Task and ego orientation", "Coach-athlete relationship"],
    topic: "theory",
    oneLine: "Teams do best when members share goals, each effort is visible, and coaches reward learning and effort over beating others.",
    who: "Albert Carron, Ivan Steiner, Max Ringelmann, Bibb Latane, P. Chelladurai, Joan Duda, Carole Ames, Sophia Jowett",
    coreIdea: "A team's result is its members' potential minus what is lost in coordination and motivation; good coaching cuts those losses.",
    tables: [
      {
        title: "Key models",
        table: {
          head: ["Model", "Says", "Use it to"],
          rows: [
            ["Cohesion (Carron)", "Task cohesion (shared goals) and social cohesion (liking), at group and individual level", "Build agreed team goals, not only friendship"],
            ["Group productivity (Steiner)", "Actual result is potential minus coordination and motivation losses", "Practise set plays; make roles clear"],
            ["Ringelmann effect, social loafing", "People pull less hard in groups when effort is not seen", "Track and praise each player's own effort"],
            ["Multidimensional leadership (Chelladurai)", "Best results when required, preferred and actual coach behaviour match", "Ask players what support they want"],
            ["Motivational climate (Ames, Duda)", "Task climate rewards learning and effort; ego climate rewards beating others", "Praise improvement; avoid public ranking"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Task orientation", means: "Feeling successful when one improves or masters a skill" },
      { term: "Ego orientation", means: "Feeling successful only when better than others" },
      { term: "Social loafing", means: "Less effort in a group than alone, when one's effort is hidden" },
      { term: "Coach-athlete relationship", means: "Jowett: closeness, commitment, complementarity and shared understanding" },
      { term: "Team building", means: "Planned work on goals, roles, norms and communication" },
    ],
    inTheClinic: [
      "An athlete in an ego climate who loses may feel worthless; check mood and self-worth",
      "Conflict with a coach is a common reason for dropout; hear both sides",
      "Team talks work better on clear roles than on slogans",
    ],
    limits: ["Most studies are from Western team sports", "Cohesion and winning feed each other; it is hard to say which comes first"],
    more: [
      { title: "Common confusion", points: ["High social cohesion does not guarantee results; task cohesion matters more for performance", "Ego orientation is not wrong in itself; it becomes a problem with low confidence and an ego climate", "Ringelmann measured pulling force; social loafing names the motivation part of the loss"] },
      { title: "Indian settings", points: ["Hostel-based academies make the coach a parent figure: boundaries matter", "Selection trials can turn a whole squad into an ego climate"] },
    ],
    example: {
      title: "A kabaddi team that falls apart late",
      lines: [
        "A college kabaddi team in Haryana leads at half time, then loses, every match",
        "Players say raiders are blamed loudly and defenders feel unseen",
        "Plan: each player gets a clear role and two personal effort targets, reviewed after each match",
        "The coach praises tackles and support, not only points scored",
        "Second half scores improve over the season; players report less blaming",
      ],
    },
    links: { moduleId: "applied", related: ["theory-sport-performance", "theory-sport-injury", "theory-motivation"] },
    source: SRC,
    keywords: ["cohesion", "carron", "steiner", "ringelmann", "social loafing", "leadership", "chelladurai", "motivational climate", "task orientation", "ego orientation", "coach"],
  },
  {
    id: "theory-sport-injury",
    type: "theory",
    title: "Athlete injury, burnout and mental health",
    aka: ["Sport injury psychology", "Stress-injury model", "Williams and Andersen", "Athlete burnout", "Overtraining", "RED-S", "Return to play", "Athlete mental health", "Retirement from sport"],
    topic: "theory",
    oneLine: "Stress raises injury risk; how an athlete sees an injury shapes recovery; burnout and hidden mental illness need screening, not only grit.",
    who: "Jean Williams and Mark Andersen, Diane Wiese-Bjornstal, Thomas Raedeke, Ronald Smith",
    coreIdea: "Body and mind recover together; appraisal, support and identity decide how an athlete copes with injury, overload and retirement.",
    tables: [
      {
        title: "Models",
        table: {
          head: ["Model", "Says", "Use it to"],
          rows: [
            ["Stress and injury (Williams and Andersen)", "High stress and poor coping narrow attention and tense muscles, raising injury risk", "Teach stress skills to cut injury risk"],
            ["Integrated response to injury (Wiese-Bjornstal)", "Appraisal of the injury drives emotions, then behaviour such as rehab effort", "Change how the injury is seen to improve rehab"],
            ["Athlete burnout (Raedeke)", "Exhaustion, a lower sense of achievement, and sport no longer mattering", "Spot it early; adjust load and goals"],
          ],
        },
      },
      {
        title: "Do not miss",
        table: {
          head: ["Problem", "Clues"],
          rows: [
            ["Depression or anxiety", "Low mood, poor sleep, loss of drive beyond the injury"],
            ["Eating disorder, low energy availability", "Weight-class or aesthetic sport, missed periods, stress fractures"],
            ["Concussion effects", "Headache, poor focus, irritability after a head knock"],
            ["Alcohol or drug use, doping", "Mood swings, secrecy, rapid strength change"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Overtraining syndrome", means: "Lasting fall in performance and mood from too much load and too little rest" },
      { term: "RED-S", means: "Relative energy deficiency in sport: too little fuel for training, harming many body systems" },
      { term: "Athletic identity", means: "How much a person sees themselves as an athlete; very high identity makes injury and retirement harder" },
      { term: "Return to play", means: "A stepwise, medically led return; mental readiness is checked too" },
    ],
    inTheClinic: [
      "Ask an injured athlete what the injury means for selection, money and identity",
      "Set rehab goals that are small, visible and in the athlete's control",
      "Screen for depression and suicide risk after serious injury, deselection or retirement",
      "Refer eating, doping and concussion concerns to the sports doctor",
    ],
    limits: ["Models are tested mostly in Western, elite athletes", "Burnout and depression overlap; screening tools differ"],
    more: [
      { title: "Common confusion", points: ["Medical clearance is not the same as psychological readiness", "Burnout is not laziness; it often follows overload with little control", "Mental toughness talk can stop athletes asking for help"] },
      { title: "Indian settings", points: ["Athletes from poor families may carry the family's income on one career", "Anti-doping rules apply to supplements too: check every product with the team doctor", "Retirement often comes early with no plan; build a second career plan early"] },
    ],
    example: {
      title: "A wrestler after knee surgery",
      lines: [
        "Sunil, 20, wrestler at an academy in Sonipat, had knee surgery three months ago",
        "Skips rehab sessions, sleeps till noon, says 'my career is over'",
        "PHQ-9 is 16; passive thoughts of death, no plan; the psychiatrist and team doctor are told today",
        "Work on appraisal: what is in his control now; small weekly rehab goals tracked on a chart",
        "A teammate who returned from the same surgery talks to him; his mood and attendance improve",
      ],
    },
    links: { moduleId: "applied", related: ["theory-sport-performance", "theory-sport-teams", "criteria-eating", "theory-stress-coping"] },
    source: SRC,
    keywords: ["sport injury", "williams andersen", "stress injury", "burnout", "raedeke", "overtraining", "red-s", "concussion", "doping", "athletic identity", "retirement", "return to play"],
  },
];
