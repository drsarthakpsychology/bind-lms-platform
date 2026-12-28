/** /free/help: who does what, when to go. The words of both looks of the page. */
export const WHO = [
  {
    title: "Psychiatrist",
    tag: "Medical doctor (MBBS + MD/DNB Psychiatry)",
    does: ["Diagnoses mental illness", "Prescribes and adjusts medicines", "Checks for physical causes", "Handles emergencies and admission"],
    when: "Severe low mood, thoughts of suicide, hearing voices, mania, severe anxiety or OCD, addiction, or when therapy alone isn't enough.",
  },
  {
    title: "Clinical psychologist",
    tag: "RCI-registered",
    does: ["Psychological assessment and testing", "Diagnosis", "Evidence-based therapy (CBT, DBT and others)", "Works alongside psychiatrists"],
    when: "Depression, anxiety, panic, OCD, trauma, personality difficulties, or when you want a formal assessment.",
  },
  {
    title: "Counsellor / counselling psychologist",
    tag: "MA/MSc in Psychology or Counselling",
    does: ["Talk-based support", "Stress, relationships, life changes", "Study and career worries", "Coping skills"],
    when: "Everyday stress, grief, relationship problems, adjustment, or when you want someone to talk things through with.",
  },
] as const;

export const SOON = [
  "Low mood, worry or poor sleep most days for more than two weeks",
  "It's affecting your studies, work or relationships",
  "You're using alcohol or other substances to cope",
  "People close to you are worried about you",
  "A self-check on this site suggested talking to someone",
];

export const NOW = [
  "Thoughts of ending your life, or a plan to",
  "Hurting yourself, or wanting to",
  "Hearing or seeing things others don't, or feeling unsafe",
  "Not eating, drinking or sleeping for days",
  "Sudden confusion, especially in an older person",
];
