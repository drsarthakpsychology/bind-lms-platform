/**
 * WHAT ONE LEARNS, IN GROUPS (Kavya, 28 December 2026): the big groups first,
 * the disorders only inside them. The homepage shows name and line, /syllabus
 * opens each group. Every word comes from src/components/home/content.ts; a new
 * topic goes there first.
 * title: the real name of the field (Kavya, 2 January 2027); the line says it in everyday words.
 * No counts of content anywhere: not how many therapies or modules there are.
 * at          the modules in which it stands (MODULES)
 * disorders   names of DISORDERS, medicines names of MEDICINES: both are links to their own place
 * subject     it stands in "The subjects behind it" (DISCIPLINES)
 */
export type Sub = { name: string; text: string; at: readonly number[]; disorders?: readonly string[]; medicines?: readonly string[]; subject?: true };
export type LearnGroup = { id: string; title: string; line: string; subs: readonly Sub[] };

export const LEARN: readonly LearnGroup[] = [
  {
    id: "clinical-psychology", title: "Clinical psychology", line: "Interview, examination, diagnosis, formulation.", subs: [
      { name: "The therapy room", text: "Seating, body language, listening, ethics.", at: [1] },
      { name: "The interview", text: "The full history, from the patient and from the family.", at: [2] },
      { name: "The examination of the mind", text: "The mental status examination (MSE), from appearance to judgement.", at: [2] },
      { name: "Diagnosis and formulation", text: "Telling similar disorders apart, and what to rule out first.", at: [8] },
      { name: "Mood", text: "Low mood, and spells of high energy.", at: [5, 6], disorders: ["Depression", "Bipolar disorder"] },
      { name: "Anxiety and obsessions", text: "Panic, phobias, social anxiety, unwanted thoughts and rituals.", at: [5, 6], disorders: ["Anxiety & panic", "OCD"] },
      { name: "Psychosis", text: "Delusions, hallucinations, catatonia.", at: [6], disorders: ["Schizophrenia"] },
      { name: "Personality", text: "Long-standing patterns in emotions and relationships.", at: [11], disorders: ["Personality disorders"] },
      { name: "Trauma", text: "Grounding, and safety first.", at: [15], disorders: ["PTSD & trauma"] },
      { name: "Eating", text: "Medical red flags, and treatment with the family.", at: [15], disorders: ["Eating disorders"] },
      { name: "Addiction", text: "Alcohol and other substances, and relapse prevention.", at: [12], disorders: ["Addiction"] },
      { name: "Body and culture", text: "Distressing physical symptoms, and Indian ways of expressing distress.", at: [13] },
    ],
  },
  {
    id: "child-psychology", title: "Child psychology", line: "Development, and working with parents.", subs: [
      { name: "Development", text: "Assessing children, and the parent interview.", at: [14] },
      { name: "Attention and early signs", text: "Parent training, and autism from early signs to referral.", at: [14], disorders: ["ADHD & autism"] },
      { name: "Learning and school", text: "Learning disability and school support.", at: [14] },
      { name: "Medicines", text: "Medicines in children.", at: [17] },
    ],
  },
  {
    id: "older-people", title: "Geriatric psychology", line: "Older people: memory, dementia, the caregiver.", subs: [
      { name: "Memory", text: "Slow forgetting or sudden confusion: dementia, delirium or depression.", at: [13], disorders: ["Dementia & delirium"] },
      { name: "The interview", text: "How to interview elderly patients.", at: [2] },
      { name: "The caregiver", text: "Counselling, routine, memory aids and a safe home.", at: [13] },
      { name: "Medicines", text: "Medicines in older adults.", at: [17] },
    ],
  },
  {
    id: "neuropsychology", title: "Neuropsychology", line: "Brain and behaviour, attention and memory.", subs: [
      { name: "Brain and behaviour", text: "Attention, memory, and reading a report.", at: [], subject: true },
      { name: "Memory and thinking tests", text: "Such as MMSE and MoCA.", at: [4] },
      { name: "Cognition", text: "Orientation, attention, memory and reasoning, as you examine the patient.", at: [2] },
    ],
  },
  {
    id: "defences-and-personality", title: "Personality psychology", line: "Defence mechanisms, and what they tell you.", subs: [
      { name: "Defence mechanisms", text: "Such as denial, projection and displacement. You spot them, read them and use them in the plan.", at: [3] },
      { name: "Thinking errors", text: "Spotting them in session.", at: [3] },
      { name: "Difficult moments in session", text: "Anger, splitting, and managing your own reactions to a patient.", at: [11] },
    ],
  },
  {
    id: "testing", title: "Psychological testing", line: "Choosing, giving and scoring a test.", subs: [
      { name: "Screening and risk", text: "Such as PHQ-9 and GAD-7.", at: [4] },
      { name: "Children", text: "Such as Conners and M-CHAT.", at: [4] },
      { name: "Personality and intelligence", text: "Such as Rorschach, MMPI and the Wechsler scales.", at: [4] },
      { name: "Around the test", text: "Interview, observation, case study, and writing up the result.", at: [4] },
    ],
  },
  {
    id: "therapies", title: "Therapies", line: "An introduction to each, and how to combine them.", subs: [
      { name: "Thoughts and habits", text: "CBT, REBT, exposure and ERP, behavioural activation.", at: [9] },
      { name: "Skills and acceptance", text: "DBT, ACT, mindfulness.", at: [10] },
      { name: "The person at the centre", text: "Person-centred, existential, Gestalt.", at: [10] },
      { name: "Stories, patterns and strengths", text: "Narrative, transactional analysis, motivational interviewing, positive psychology.", at: [10] },
      { name: "Couples, families and loss", text: "Couple and family, grief counselling.", at: [12] },
      { name: "Trauma", text: "Trauma-focused work, at the person's pace.", at: [15] },
      { name: "Hypnotherapy", text: "Where it helps, and where it doesn't.", at: [9], subject: true },
      { name: "Combining them", text: "One plan for one patient, session by session.", at: [10] },
      { name: "Counselling", text: "Listening, silence, boundaries, closing a session well.", at: [], subject: true },
    ],
  },
  {
    id: "medicines", title: "Psychopharmacology", line: "Medicines and side effects: what to watch for.", subs: [
      { name: "The six groups", text: "What each is for. Common names, generic and brand.", at: [7], medicines: ["Antidepressants", "Antipsychotics", "Mood stabilisers", "Anti-anxiety", "Sleep medicines", "ADHD medicines"] },
      { name: "Side effect or symptom?", text: "Telling the medicine from the illness.", at: [7] },
      { name: "Red flags", text: "When to get medical help, and tell the psychiatrist.", at: [7] },
    ],
  },
  {
    id: "families-and-crisis", title: "Family and addiction counselling", line: "Couples, families, grief, addiction, crisis.", subs: [
      { name: "Couples and families", text: "Couple and family therapy in Indian families.", at: [12] },
      { name: "Loss", text: "Grief counselling.", at: [12] },
      { name: "Addiction", text: "Addiction and de-addiction, with the family involved.", at: [12] },
      { name: "Crisis", text: "Calming an agitated patient. Asking about suicide, and safety planning.", at: [5, 12] },
    ],
  },
  {
    id: "forensic", title: "Forensic psychology", line: "Fitness to stand trial, risk, reports, the law.", subs: [
      { name: "In court", text: "Fitness to stand trial, forensic reports, POCSO cases.", at: [18] },
      { name: "Risk", text: "Risk of violence.", at: [18] },
      { name: "The law", text: "The Mental Healthcare Act 2017, involuntary admission, and what you can and can't do.", at: [1, 18] },
    ],
  },
  {
    id: "notes-and-practice", title: "Professional practice", line: "Case notes, referral letters, fees and records.", subs: [
      { name: "Notes", text: "SOAP, DAP and BIRP notes, formulation with the five Ps.", at: [16] },
      { name: "Reports", text: "Referral letters, and presenting the case.", at: [2, 16] },
      { name: "Your portfolio", text: "One patient followed over time.", at: [16] },
      { name: "Running a practice", text: "Fees, records, referral networks, ethical promotion.", at: [], subject: true },
    ],
  },
];
