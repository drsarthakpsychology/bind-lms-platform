import type { Source, Theory } from "../types";

/** Organisational and industrial psychology: motivation, leadership, selection, stress and burnout, and culture. */
const SRC: Source = { basis: ["Textbook", "ICD-11"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "applied" } as const;

export const APPLIED_WORK: Theory[] = [
  {
    id: "theory-work-motivation-leadership",
    type: "theory",
    title: "Work motivation and leadership",
    aka: ["Organisational psychology", "Industrial psychology", "Herzberg", "Job characteristics model", "Goal setting", "Equity theory", "Expectancy theory", "Transformational leadership", "Nurturant-task leader"],
    topic: "basics",
    oneLine: "People work harder when the job itself has meaning and control, goals are clear, rewards feel fair, and leaders inspire and care.",
    who: "Herzberg, Hackman and Oldham, Locke and Latham, Adams, Vroom, Bass, J B P Sinha",
    coreIdea: "Fix the work and the fairness first; pay and perks stop complaints but rarely build drive.",
    tables: [
      {
        title: "Motivation theories in one view",
        table: {
          head: ["Theory", "Core idea", "Use it to"],
          rows: [
            ["Herzberg two-factor", "Hygiene factors (pay, conditions) stop dissatisfaction; motivators (achievement, growth) build drive", "Separate complaints from motivation"],
            ["Job characteristics", "Variety, identity, significance, autonomy, feedback", "Redesign a dull job"],
            ["Goal setting", "Specific, hard, accepted goals with feedback beat 'do your best'", "Set team targets"],
            ["Equity", "People compare outcomes to inputs with others", "Spot unfair pay and its fallout"],
            ["Expectancy", "Effort follows expectancy, instrumentality and valence", "Check that rewards are wanted and reachable"],
          ],
        },
      },
      {
        title: "Leadership styles",
        table: {
          head: ["Style", "What the leader does"],
          rows: [
            ["Transformational", "Inspires a vision, stimulates new thinking, coaches each person, acts as a role model"],
            ["Transactional", "Rewards for targets met; steps in when things go wrong"],
            ["Nurturant-task (Sinha)", "Cares like an elder, with care tied to work done; gives more say as people grow"],
            ["Situational", "Shifts from telling to delegating as followers' readiness grows"],
            ["Laissez-faire", "Avoids decisions and involvement; linked to poor outcomes"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Autonomy", means: "Freedom to decide how to do the work; one of the strongest motivators" },
      { term: "Valence", means: "How much a person wants the reward on offer" },
      { term: "LMX", means: "Leader-member exchange: in-group and out-group relationships with the leader" },
      { term: "Psychological contract", means: "Unwritten expectations between worker and employer" },
    ],
    inTheClinic: [
      "When a team is flat, ask about autonomy and feedback before pay",
      "Vague targets give vague results; agree specific goals and review them",
      "In Indian firms, a caring but demanding leader often fits better than a hands-off one",
    ],
    limits: ["Most theories come from Western firms; family businesses and government offices differ", "Herzberg's split has weak support when other methods are used"],
    more: [
      { title: "Common confusion", points: ["Hygiene factors matter: remove them and people leave, but adding them does not motivate", "Transformational is not the same as charismatic only; it includes coaching each person", "Goal setting needs commitment; imposed goals with no buy-in fail"] },
    ],
    example: {
      title: "A call centre with flat scores",
      lines: [
        "Agents in Gurugram read fixed scripts and never see how complaints end.",
        "Diagnosis: low autonomy, task identity and feedback, though pay is fair.",
        "Change: agents can solve simple cases themselves and get a weekly note on closed cases.",
        "After three months, quitting falls and customer ratings rise.",
      ],
    },
    links: { ...L, related: ["theory-selection-stress-culture", "theory-stress-coping"] },
    source: SRC,
    keywords: ["herzberg", "hygiene", "motivators", "job characteristics", "hackman", "goal setting", "locke", "equity", "adams", "expectancy", "vroom", "transformational", "transactional", "nurturant task", "sinha", "leadership"],
  },
  {
    id: "theory-selection-stress-culture",
    type: "theory",
    title: "Selection, work stress, burnout and culture",
    aka: ["Personnel selection", "Structured interview", "Job analysis", "Assessment centre", "Burnout", "Demand-control model", "JD-R", "Schein", "Organisational culture"],
    topic: "basics",
    oneLine: "Hire with structured, job-based methods; prevent burnout by fixing demands and control; change culture at the level of shared assumptions.",
    who: "Christina Maslach, Robert Karasek, Arnold Bakker, Johannes Siegrist, Edgar Schein",
    coreIdea: "Problems that look personal, like a bad hire or a burnt-out worker, are often built into the system.",
    tables: [
      {
        title: "Selection methods",
        table: {
          head: ["Method", "Predicts performance", "Note"],
          rows: [
            ["Structured interview", "Well", "Same job-related questions and scoring for all"],
            ["Work sample", "Well", "A real slice of the job"],
            ["Cognitive ability test", "Well", "Watch for unfair group differences"],
            ["Unstructured interview", "Weakly", "Open to bias and first impressions"],
            ["Handwriting analysis", "Not at all", "No valid link to the job"],
          ],
        },
      },
      {
        title: "Stress and burnout models",
        table: {
          head: ["Model", "Idea"],
          rows: [
            ["Maslach burnout", "Emotional exhaustion, depersonalisation, low accomplishment"],
            ["Demand-control", "High demands with low control give the most strain; support buffers it"],
            ["Job demands-resources", "Demands drain energy; resources like support and autonomy build engagement"],
            ["Effort-reward imbalance", "High effort with low reward, pay, respect or security, harms health"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Job analysis", means: "Finding the tasks and skills a job needs; the base for fair selection" },
      { term: "Burnout in ICD-11", means: "An occupational phenomenon from unmanaged work stress, not a mental disorder" },
      { term: "Schein's levels", means: "Artefacts, espoused values, basic underlying assumptions" },
      { term: "Adverse impact", means: "A method that screens out one group far more than others" },
    ],
    inTheClinic: [
      "A burnt-out client needs depression screening too; the two overlap",
      "Ask about hours, control and support at work, not only coping skills",
      "Culture change starts by naming the real assumption, not by new posters",
    ],
    limits: ["Selection research is mostly from large Western firms", "Burnout scales overlap with depression scales"],
    more: [
      { title: "Common confusion", points: ["Burnout is not a diagnosis in ICD-11, but depression with it is", "An espoused value is not the culture if behaviour says otherwise", "A high-demand job with high control is an active job, not a strained one"] },
      { title: "Indian settings", points: ["Long hours and night shifts in IT and BPO work", "Junior doctors in government hospitals with heavy loads and little control", "Family businesses where culture runs through the founder's family"] },
    ],
    example: {
      title: "A junior doctor who sees cases, not people",
      lines: [
        "Anil, junior doctor, Mumbai: drained, cynical about patients, feels nothing he does matters.",
        "Pattern: the three parts of burnout; screening also shows mild depression.",
        "Work factors: 36 hour duties, no say in rosters, little support from seniors.",
        "Plan: counselling and sleep work for him, and a roster and supervision change raised with the department.",
      ],
    },
    links: { ...L, related: ["theory-work-motivation-leadership", "theory-stress-coping"] },
    source: SRC,
    keywords: ["selection", "structured interview", "work sample", "job analysis", "assessment centre", "burnout", "maslach", "karasek", "demand control", "jd-r", "effort reward", "schein", "culture", "employee assistance"],
  },
];
