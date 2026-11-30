import type { Source, Theory } from "../types";

/** Health psychology: stress and coping, health behaviour models, chronic illness, pain and adherence. */
const SRC: Source = { basis: ["Textbook", "WHO"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "applied" } as const;

export const APPLIED_HEALTH: Theory[] = [
  {
    id: "theory-stress-coping",
    type: "theory",
    title: "Stress and coping: appraisal, coping styles and the body",
    aka: ["Transactional model", "Lazarus and Folkman", "Primary appraisal", "Secondary appraisal", "Problem-focused coping", "Emotion-focused coping", "Selye", "Allostatic load"],
    topic: "body",
    oneLine: "Stress is not the event itself but how we judge it and our power to cope; coping works best when it fits what can be changed.",
    who: "Richard Lazarus and Susan Folkman; Hans Selye; Bruce McEwen",
    coreIdea: "Primary appraisal asks 'is this a threat, loss or challenge?'; secondary appraisal asks 'can I cope?'. Stress follows the gap.",
    tables: [
      {
        title: "Coping styles and when they fit",
        table: {
          head: ["Style", "Looks like", "Fits best when"],
          rows: [
            ["Problem-focused", "Plan, gather information, act on the cause", "The stressor can be changed: a fee deadline, a skill gap"],
            ["Emotion-focused", "Share feelings, reframe, accept, pray, relax", "The stressor cannot be changed: a death, a terminal illness"],
            ["Meaning-focused", "Find purpose, values, benefit in hardship", "Long, hard situations such as caring for a sick child"],
            ["Avoidant", "Deny, distract, drink, sleep it off", "Only briefly; long use links to worse outcomes"],
          ],
        },
      },
      {
        title: "Selye's general adaptation syndrome",
        table: {
          head: ["Stage", "What happens"],
          rows: [
            ["Alarm", "Fight or flight: adrenaline, raised heart rate, alertness"],
            ["Resistance", "The body adapts; cortisol stays high to keep coping going"],
            ["Exhaustion", "Resources run down; illness and fatigue become likely"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Goodness of fit", means: "Match the coping style to how controllable the stressor is" },
      { term: "Hassles", means: "Small daily irritations; together they predict health about as well as big life events" },
      { term: "Allostatic load", means: "Wear and tear on the body from stress systems switched on for too long" },
      { term: "Social support", means: "Felt support predicts health better than the number of people around" },
    ],
    inTheClinic: [
      "Ask what the stressor means to the person, not only what it is",
      "Sort the problem list into 'can change' and 'cannot change' with the client",
      "Teach one problem-solving and one calming skill, then practise both",
    ],
    limits: ["Appraisal is hard to measure apart from the stress it is meant to cause", "Coping lists ignore poverty, caste and gender, which limit what choices exist"],
    more: [
      { title: "Common confusion", points: ["Emotion-focused coping is not weak or passive; acceptance and prayer can be the right fit", "A stressor can be a challenge for one person and a threat for another", "Life event scales count events, not how the person appraised them"] },
      { title: "How it shows up in practice", points: ["A caregiver who keeps 'fixing' an illness that cannot be fixed", "A student who drinks to sleep before every exam", "A worker in debt whose 'stress' is mainly a money problem needing practical help"] },
    ],
    example: {
      title: "Searching for a cure that is not there",
      lines: [
        "Mr Rao, 58, spends every evening calling hospitals about trials for his mother's spread cancer.",
        "Appraisal: he sees the illness as a problem he must solve, and blames himself when he cannot.",
        "The psychologist helps him sort what can change (her comfort, his time with her) from what cannot.",
        "He moves to emotion-focused coping: sitting with her, sharing grief with his sister, sleeping again.",
      ],
    },
    links: { ...L, related: ["theory-health-behaviour", "theory-pain-adherence", "therapy-problem-solving"] },
    source: SRC,
    keywords: ["stress", "coping", "appraisal", "lazarus", "folkman", "goodness of fit", "selye", "gas", "allostatic load", "hassles", "social support"],
  },
  {
    id: "theory-health-behaviour",
    type: "theory",
    title: "Health behaviour models: HBM, TPB, stages of change and HAPA",
    aka: ["Health Belief Model", "HBM", "Theory of planned behaviour", "TPB", "Transtheoretical model", "Stages of change", "HAPA", "COM-B"],
    topic: "body",
    oneLine: "People act on health when they feel at risk, believe action helps, can overcome barriers and turn intention into a plan.",
    who: "Rosenstock (HBM), Ajzen (TPB), Prochaska and DiClemente (stages of change), Schwarzer (HAPA), Michie (COM-B)",
    coreIdea: "Find which belief or step is missing for this person, and target that, not everything at once.",
    tables: [
      {
        title: "The models in one view",
        table: {
          head: ["Model", "Key parts", "Use it to"],
          rows: [
            ["HBM", "Susceptibility, severity, benefits, barriers, cues to action, self-efficacy", "Find the belief that blocks screening or vaccination"],
            ["TPB", "Attitude, subjective norm, perceived control lead to intention", "Plan campaigns that change norms, such as family views on tobacco"],
            ["Stages of change", "Precontemplation, contemplation, preparation, action, maintenance", "Match help to readiness"],
            ["HAPA", "Motivation phase, then volition: action plans and coping plans", "Close the gap between intending and doing"],
            ["COM-B", "Capability, opportunity, motivation produce behaviour", "Design an intervention that removes the real barrier"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Cue to action", means: "A trigger, such as a neighbour's diagnosis or an ASHA's visit" },
      { term: "Self-efficacy", means: "Belief that I can do it; added to the HBM later because it predicts so much" },
      { term: "Intention to behaviour gap", means: "Many who intend to change do not; planning helps bridge it" },
      { term: "Coping plan", means: "What I will do if the barrier comes: rain, guests, a festival meal" },
    ],
    inTheClinic: [
      "Ask 'how likely is it to happen to you?' before teaching how serious an illness is",
      "With an ambivalent smoker, explore pros and cons; save quit dates for preparation",
      "Write the plan with the client: what, when, where, and the 'if this, then that' backup",
    ],
    limits: ["Most models predict intention better than behaviour", "They treat behaviour as individual choice and miss cost, access and social norms", "Stage boundaries are fuzzy; people move back and forth"],
    more: [
      { title: "Common confusion", points: ["Severity is not susceptibility: knowing TB is dangerous is not the same as feeling at risk", "Maintenance starts after six months of change, not after one good month", "Relapse is part of change, not a failure of the model"] },
      { title: "Indian examples", points: ["Tobacco: smokeless forms like gutka and khaini are often seen as less harmful", "Diabetes: festival foods and family meals are the barriers to plan for", "Screening camps work better when the local ASHA or a trusted woman invites"] },
    ],
    example: {
      title: "A bidi smoker who is 'not ready'",
      lines: [
        "Suresh, 45, Kanpur: 'I should quit, maybe in a few months. It is the only thing that relaxes me.'",
        "Stage: contemplation. He sees a reason but has no plan within a month.",
        "Step: explore what he likes about bidis and what worries him; ask how his family sees it.",
        "Two weeks later he picks a date after Holi and asks the doctor about help to quit: now preparation.",
      ],
    },
    links: { ...L, related: ["theory-stress-coping", "therapy-mi", "assess-audit"] },
    source: SRC,
    keywords: ["health belief model", "hbm", "theory of planned behaviour", "tpb", "stages of change", "transtheoretical", "hapa", "com-b", "self-efficacy", "intention behaviour gap", "tobacco"],
  },
  {
    id: "theory-pain-adherence",
    type: "theory",
    title: "Pain and adherence in chronic illness",
    aka: ["Gate control theory", "Fear-avoidance model", "Chronic pain", "Adherence", "Compliance", "Necessity concerns", "Common sense model", "Leventhal"],
    topic: "body",
    oneLine: "Pain is shaped by the spinal gate, fear and behaviour; people take treatment when they see the need and their concerns are heard.",
    who: "Melzack and Wall (gate control), Vlaeyen (fear-avoidance), Leventhal (illness beliefs), Horne (necessity and concerns)",
    when: "Gate control 1965; the others from the 1980s on",
    coreIdea: "Chronic pain and missed medicines are kept going by beliefs and habits that psychology can change.",
    tables: [
      {
        title: "Pain: three ideas",
        table: {
          head: ["Idea", "Says", "Leads to"],
          rows: [
            ["Gate control", "A spinal gate: touch fibres and calm states close it, pain fibres and fear open it", "Rubbing, relaxation, attention and mood change pain"],
            ["Fear-avoidance", "Catastrophising leads to fear, rest and disuse, which keeps pain and disability going", "Graded activity; 'hurt is not harm'"],
            ["Chronic pain", "Pain lasting beyond about three months, often with little tissue damage left", "Goals shift from cure to living well"],
          ],
        },
      },
      {
        title: "Adherence: two kinds",
        table: {
          head: ["Kind", "Cause", "Help"],
          rows: [
            ["Unintentional", "Forgetting, shifts, cost, travel, complex timing", "Simplify, reminders, link to habits, support"],
            ["Intentional", "Beliefs: 'too strong', 'I feel fine', fear of side effects", "Explore concerns, inform the doctor, shared decisions"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Catastrophising", means: "Expecting the worst from pain: 'my spine is crumbling'" },
      { term: "Pacing", means: "Steady activity in planned chunks instead of overdoing on good days and crashing" },
      { term: "Illness identity", means: "The symptoms a person links to an illness, such as 'BP means headache'" },
      { term: "Necessity and concerns", means: "Adherence is likely when felt need for a medicine outweighs worries about it" },
    ],
    inTheClinic: [
      "Ask 'what do you think this pain means?' before explaining it",
      "Set activity goals by time or amount, not by pain level",
      "Ask about missed doses without blame: 'Many people miss some. How often does it happen for you?'",
      "Psychologists never change doses; concerns about medicines go to the doctor",
    ],
    limits: ["Gate control explains modulation but not all chronic pain", "Self-report overestimates adherence; pill counts and levels help"],
    more: [
      { title: "Common confusion", points: ["Chronic pain with normal scans is not 'imagined'; the pain is real", "Non-adherence is not always defiance; most is practical", "Compliance implies obedience; adherence implies agreement, which works better"] },
      { title: "Indian settings", points: ["TB care: daily doses with support and follow-up under the national programme", "Cost and travel to the district hospital drive many missed visits", "Belief that 'English medicine is heating' or habit-forming is common; ask, do not dismiss"] },
    ],
    example: {
      title: "Back pain and rest",
      lines: [
        "Fatima, 34, teacher, Lucknow: six months of back pain, normal scans, off work, rests all day.",
        "She believes bending will 'damage the spine further'.",
        "Plan with the physiotherapist: explain hurt versus harm, then graded walking and bending targets by time.",
        "By week eight she teaches half days. Pain is still there but smaller, and her mood has lifted.",
      ],
    },
    links: { ...L, related: ["theory-stress-coping", "theory-health-behaviour", "therapy-relaxation"] },
    source: SRC,
    keywords: ["pain", "gate control", "melzack", "fear avoidance", "catastrophising", "pacing", "chronic pain", "adherence", "compliance", "necessity concerns", "common sense model", "tb"],
  },
];
