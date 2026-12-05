import type { Extra } from "../types";
import type { Deepen } from "./deepen";

/**
 * Bedside depth for the library after the first 40: history scripts, scales,
 * testing, law, crisis and culture, and therapy skills. Each gets one or more
 * extra sections and a worked example from an Indian clinic. Merged onto each
 * note by ../index.ts, the same way as ./deepen.ts.
 */
const mistakes = (points: string[]): Extra => ({ title: "Common mistakes", points });
const flags = (points: string[]): Extra => ({ title: "Red flags: tell the psychiatrist today", points });
const role = (points: string[]): Extra => ({ title: "The psychologist's part", points });
const stalls = (points: string[]): Extra => ({ title: "When it stalls", points });
const traps = (points: string[]): Extra => ({ title: "Rating traps", points });

export const DEEPEN_B: Record<string, Deepen> = {
  // History scripts and written work
  "assess-history-low-mood": {
    more: [
      mistakes([
        "Handing over the PHQ-9 before hearing the story",
        "Accepting 'tension' without asking what it means to the person",
        "Skipping the question about past highs",
        "Not asking about suicide because the family is in the room: see the person alone",
        "Writing 'depressed' without dating when it began",
      ]),
    ],
    example: {
      title: "Sunita, 35, 'body pain and no sleep'",
      lines: [
        "Homemaker from Surat, sent by her physician; tests normal; four months of body ache",
        "'When did you last feel your usual self?' Before Diwali, when her husband's shop closed",
        "Core screen: low most days, wakes at 4 am, stopped visiting her sister, guilt about money",
        "Never skip list: no past highs, no alcohol, thyroid normal last month",
        "Seen alone, she says she sometimes wishes she would not wake up; no plan",
        "Husband: 'she sits quietly, does not cook like before'; both views written",
        "Passed to the psychiatrist the same day with the PHQ-9 and a safety plan",
      ],
    },
  },
  "assess-history-anxiety": {
    more: [
      mistakes([
        "Calling it panic before the ECG, thyroid and sugar are checked",
        "Stopping at 'ghabrahat' without mapping one real episode",
        "Missing avoidance because the person 'still goes out', but only with a companion",
        "Missing alcohol or sleeping pills used to calm down",
      ]),
    ],
    example: {
      title: "Imran, 28, 'a heart attack' in the metro",
      lines: [
        "Software tester in Delhi; three emergency visits in two months for a racing heart; ECG and thyroid normal",
        "Each attack peaks within minutes: pounding heart, tingling hands, fear of dying",
        "The first came out of the blue; now he avoids the metro and travels only with a colleague",
        "Keeps a water bottle and sits near the door: safety behaviours",
        "Five cups of tea a day; no alcohol; mood fine",
        "Picture: panic attacks with growing avoidance; plan CBT for panic with exposure",
      ],
    },
  },
  "assess-history-psychosis": {
    more: [
      flags([
        "Voices telling the person to harm self or others",
        "Not eating or drinking because food is 'poisoned'",
        "Threats against a named person",
        "Confusion, fever or fits: think of a medical cause",
        "A first episode soon after childbirth",
      ]),
    ],
    example: {
      title: "Ravi, 22, 'locks himself in his room'",
      lines: [
        "Engineering student from Nagpur, brought by his parents; slow change over eight months",
        "Family: stopped classes, sleeps by day, laughs alone, has covered the window with paper",
        "Gentle opener: he says neighbours send signals through the TV and talk about him",
        "Uses ganja most weekends with friends since first year",
        "No fever, fits or head injury; no high mood; no voices telling him to harm anyone",
        "Parents took him to a healer twice, who tied a thread on his wrist",
        "The psychiatrist sees him today; cannabis use and a first episode of psychosis are both noted",
      ],
    },
  },
  "assess-history-substance": {
    more: [
      flags([
        "Morning drinking with shakes, or past fits or delirium tremens: withdrawal needs medical care",
        "Injecting, especially with shared needles",
        "Mixing alcohol with sleeping pills or opioids",
        "A spouse or children at risk from violence",
        "Yellow eyes, vomiting blood or confusion",
      ]),
    ],
    example: {
      title: "Mahesh, 45, brought by his wife",
      lines: [
        "Driver from Ludhiana; country liquor daily for ten years, now about 750 ml each evening",
        "First drink of the day at 7 am 'to stop the hands shaking'",
        "Last drink last night at 11 pm; sweating and tremor now",
        "One fit last year, the day after he tried to stop; doda post with friends at times",
        "Lost his job; wife reports shouting, no hitting; two children at home",
        "Says he wants to stop 'for the children'",
        "Today: the doctor reviews him for planned withdrawal; AUDIT done; MI begins",
      ],
    },
  },
  "assess-history-older": {
    more: [
      flags([
        "Sudden confusion over hours or days: delirium, a doctor now",
        "Falls, new weakness or slurred speech: check for a stroke",
        "Wandering at night or leaving the gas on",
        "Signs of neglect or abuse at home",
        "Low mood with talk of being a burden",
      ]),
    ],
    example: {
      title: "Mrs Kulkarni, 74, 'keeps asking the same thing'",
      lines: [
        "Retired teacher from Pune; her daughter says she repeats questions, slowly worse over a year",
        "Misses tablets and has burnt two pans; still bathes and dresses alone",
        "No sudden change, no hallucinations, no falls; mood fair",
        "Medicines: a bladder tablet started six months ago",
        "Hearing is poor in the left ear; she reads with glasses",
        "Plan: a screen in Marathi, tell the doctor about the bladder tablet, support the daughter",
      ],
    },
  },
  "assess-history-somatic": {
    more: [
      mistakes([
        "Saying 'nothing is wrong with you'",
        "Asking for more tests to reassure: it rarely reassures for long",
        "Missing depression because the person denies 'tension'",
        "Missing a new medical sign because of an old label",
      ]),
    ],
    example: {
      title: "Lata, 38, 'burning in the whole body'",
      lines: [
        "From a village near Rajkot; three years of burning, weakness and headaches; nine doctors seen",
        "Tests normal, including B12 and thyroid; she fears 'a hidden disease in the blood'",
        "Spends hours each day checking her body and asking her husband for reassurance",
        "It began after her mother-in-law's death and money trouble",
        "Sleep poor, interest low, no thoughts of suicide",
        "Plan: one named doctor for regular check-ups, CBT for worry and checking, mood screened",
      ],
    },
  },
  "assess-collateral": {
    more: [
      role([
        "Write who said what: patient, mother, uncle, each by name of relation",
        "Grade reliability for each informant, with the reason",
        "Bring the differences to the team; do not settle them alone",
      ]),
    ],
    example: {
      title: "Two accounts of one young man",
      lines: [
        "Akash, 19, says he is fine and only 'stressed about exams'",
        "His mother: he has hardly slept for a week, prays loudly at night, gave away his phone",
        "His uncle, who meets him twice a year, says he was always quiet and this is nothing new",
        "The mother lives with him daily: rated the more reliable informant for recent change",
        "Before this: friendly, a good student, played cricket",
        "Both views are written; the change in sleep and behaviour is taken seriously",
      ],
    },
  },
  "assess-mse-phrases": {
    more: [
      mistakes([
        "Writing 'normal' without saying what you saw",
        "Putting history in the MSE: the MSE is what is in the room now",
        "Calling a firm belief shared by the person's community a delusion",
        "Writing 'insight poor' with no grade or reason",
      ]),
    ],
    example: {
      title: "One MSE, written up",
      lines: [
        "Appearance: man of 30, unkempt, unshaven, wearing a sweater on a hot day",
        "Behaviour: guarded, glances at the window often, appears to respond to unseen stimuli",
        "Speech: normal rate, low volume, relevant but vague",
        "Mood 'theek hai' in his words; affect restricted and anxious",
        "Thought: persecutory delusion that neighbours poison his water; no suicidal or homicidal thoughts",
        "Perception: hears two voices talking about him",
        "Insight absent: says the voices are real neighbours",
      ],
    },
  },
  "assess-formulation": {
    more: [
      mistakes([
        "Listing facts without the 'because' that links them",
        "Leaving out protective factors",
        "Only biology, or only psychology",
        "A plan that never touches the perpetuating factors",
      ]),
    ],
    example: {
      title: "Ritu, 24, panic after a job move",
      lines: [
        "Presenting: panic attacks and avoiding the office lift for two months",
        "Predisposing: anxious mother, asthma as a child, a habit of checking her body",
        "Precipitating: moved alone to Bengaluru for her first job",
        "Perpetuating: avoids lifts, carries an inhaler 'just in case', searches symptoms online",
        "Protective: close friends on the phone, likes her work, keen on therapy",
        "Plan: CBT for panic aimed at the avoidance and the checking",
      ],
    },
  },
  "assess-case-presentation": {
    more: [
      {
        title: "Questions to be ready for",
        points: [
          "Why this diagnosis over the next most likely one?",
          "What finding would change your mind?",
          "What is the risk now, and what was done about it?",
          "What is the psychologist's part in the plan?",
          "What is the likely outcome, and why?",
        ],
      },
    ],
    example: {
      title: "The first minute of a brief case",
      lines: [
        "'Mr S, 32, married, a shopkeeper from Jaipur, brought by his wife; informants reliable'",
        "'Complaints: little sleep, talking a lot and spending money, for ten days'",
        "'Sudden onset after sleepless nights at a family wedding; one similar episode at 26'",
        "'Pertinent negatives: no alcohol or drugs, no fever, no head injury'",
        "'MSE: elated affect, pressured speech, grandiose ideas, partial insight'",
        "'Diagnosis: bipolar I disorder, current episode manic; differential: substance-induced mania'",
      ],
    },
  },
  "assess-report-writing": {
    more: [
      mistakes([
        "Copying test manual text into the report",
        "Listing scores without saying what they mean",
        "A recommendation like 'counselling advised' with no detail",
        "Old or hurtful labels; use plain, respectful words",
      ]),
    ],
    example: {
      title: "Answering one referral question",
      lines: [
        "Referral: 'Is the poor school work due to low IQ?' Riya, 11, class 5, Lucknow",
        "Observations: good effort; anxious at first, settled after ten minutes",
        "MISIC: full scale IQ in the average range; reading and spelling two years below class level",
        "Impression: ability is average; the pattern suggests a reading difficulty, to be confirmed",
        "Recommendations: full learning disorder assessment, extra time in tests, remedial reading twice a week",
      ],
    },
  },
  "assess-session-notes": {
    more: [
      mistakes([
        "Writing opinions about the person instead of what was said and seen",
        "No risk line",
        "Notes written days later from memory",
        "Copying last week's note and changing the date",
      ]),
    ],
    example: {
      title: "One SOAP note, session 4",
      lines: [
        "S: 'Fewer fights with my son this week; still waking at 3 am.'",
        "O: on time, calmer, smiled twice; GAD-7 down from 15 to 11",
        "A: improving; no thoughts of self-harm or of harming others",
        "P: continue worry time; add a wind-down routine; next session in one week",
      ],
    },
  },

  // Rating scales
  "assess-phq9": {
    more: [
      {
        title: "Item 9 above 0: what to say next",
        steps: true,
        points: [
          "'You marked that you have had thoughts you would be better off dead. Can you tell me more?'",
          "Ask whether it is a wish not to wake up, or thoughts of ending life",
          "Ask about a plan, means, timing and past attempts",
          "Any plan or intent: do not leave them alone; call the psychiatrist now",
          "Write the answers in their own words",
        ],
      },
    ],
    example: {
      title: "A score of 16 with item 9 at 1",
      lines: [
        "Pooja, 27, Indore, scores 16: moderately severe",
        "Item 9 is 1 (several days); she says 'sometimes I wish I would not wake up'",
        "No plan, no past attempt; her sister lives with her",
        "The score goes in the notes with her words; a safety plan is made with her",
        "The psychiatrist is told today; the PHQ-9 is repeated in two to four weeks",
      ],
    },
  },
  "assess-gad7": {
    more: [
      mistakes([
        "Reading a high score as GAD without asking what the worry is about",
        "Missing caffeine, energy drinks, thyroid problems or a stimulant",
        "Not giving a mood scale too: low mood often comes with anxiety",
      ]),
    ],
    example: {
      title: "A college student scores 13",
      lines: [
        "Vikram, 20, Chennai, scores 13: moderate",
        "Interview: worry about exams, money and his father's health, most days for eight months, hard to stop",
        "Poor sleep, tight neck, irritable; no panic attacks",
        "Three energy drinks a day in exam weeks",
        "Fits GAD; cut the energy drinks; CBT for worry; repeat the GAD-7 in four weeks",
      ],
    },
  },
  "assess-hamd": {
    more: [
      traps([
        "Sleep has three items: getting to sleep, waking in the night, waking early",
        "Weight: rate from reported or measured loss, as the guide says",
        "Insight: rate how far the person denies being ill",
        "Slowing and agitation: rate what you see, not only what is reported",
      ]),
    ],
    example: {
      title: "Baseline and week four",
      lines: [
        "Mr Joseph, 56, Kochi, an inpatient with severe depression: HAM-D 27 at baseline",
        "Week four, on medicine and therapy: 12",
        "A fall of half or more from baseline is often called a response",
        "Remission would usually need 7 or less",
        "The same version and interview guide are used at every rating",
      ],
    },
  },
  "assess-ymrs": {
    more: [
      traps([
        "Rate the last 48 hours plus the interview, not the whole week",
        "Irritability, speech, thought content and aggression count double: rate them with care",
        "Ask ward staff about sleep; patients in mania under-report",
        "Do not rate a big plan as grandiose if it fits the person's real role",
      ]),
    ],
    example: {
      title: "Tracking a manic episode",
      lines: [
        "Kiran, 31, admitted in mania: YMRS 34 on day one",
        "Day seven: sleeping six hours, speech calmer, still irritable: 20",
        "Day twenty-one: 10, within the range often used for remission",
        "Nurses' night notes on sleep shaped each rating",
      ],
    },
  },
  "assess-bprs": {
    more: [
      traps([
        "Observed items (blunted affect, mannerisms, slowing) come from what you see",
        "Reported items (anxiety, guilt) come from what the person tells you",
        "Use the anchors: 1 absent up to 7 extremely severe",
        "Rate the same period each time, usually the past week",
      ]),
    ],
    example: {
      title: "A first episode on treatment",
      lines: [
        "Salim, 24, first episode of psychosis: BPRS 58 at baseline",
        "Suspiciousness 6, hallucinations 6, blunted affect 4",
        "After six weeks: total 36; hallucinations 3",
        "Negative items barely moved: plan social skills work and family psychoeducation",
      ],
    },
  },
  "assess-mmse-moca": {
    more: [
      {
        title: "Before you trust a low score",
        points: [
          "Little schooling: use an education-adjusted cut-off or a test made for it",
          "Depression: low effort and quick 'I don't know' answers",
          "Delirium: attention fails and the score swings through the day",
          "Hearing loss: repeat louder, face to face",
          "Look at which domains fell, not only the total",
        ],
      },
    ],
    example: {
      title: "Two scores, one story",
      lines: [
        "Mr Reddy, 68, retired clerk, Hyderabad, fifteen years of schooling",
        "MMSE 27: close to normal",
        "MoCA 22: lost points on the trail, the clock and delayed recall",
        "Daily life: independent, but now makes errors in bank work",
        "Picture fits a mild decline; refer for full assessment and repeat in a year",
      ],
    },
  },
  "assess-ybocs": {
    more: [
      mistakes([
        "Counting only washing and checking; mental rituals get missed",
        "Scoring one symptom twice, as both an obsession and a compulsion",
        "Ignoring avoidance, which can make a score look low",
        "Not asking how strongly the person believes the ritual prevents harm",
      ]),
    ],
    example: {
      title: "The Y-BOCS guides exposure work",
      lines: [
        "Fatima, 26, Hyderabad, fears contamination and washes her hands about 40 times a day",
        "Y-BOCS 28: severe (obsessions 14, compulsions 14)",
        "The checklist finds a mental ritual too: counting to a 'safe' number to undo a thought",
        "Her hierarchy starts with a door handle and ends with sitting on a bus seat",
        "After twelve sessions of exposure and response prevention, Y-BOCS is 15",
      ],
    },
  },
  "assess-audit": {
    more: [
      {
        title: "Turning drinks into standard drinks",
        pairs: [
          { label: "One standard drink", value: "About 10 grams of pure alcohol" },
          { label: "A 30 ml peg of whisky, rum or vodka", value: "About 1 standard drink" },
          { label: "A quarter bottle (180 ml) of whisky", value: "About 6 standard drinks" },
          { label: "A 650 ml bottle of regular beer", value: "About 2.5 standard drinks; strong beer is more" },
          { label: "Country liquor", value: "Strength varies a lot; ask the brand or the bottle size" },
        ],
      },
    ],
    example: {
      title: "The AUDIT in a busy OPD",
      lines: [
        "Sanjay, 38, Bhopal, came for back pain; drinks most evenings",
        "AUDIT 17: the higher risk zone",
        "He says 'everyone drinks'; the score is shared calmly next to his raised liver test",
        "Brief counselling draws out his own reasons; his goal is no drinks on weekdays",
        "Follow-up in four weeks; his wife joins with his consent",
      ],
    },
  },
  "assess-ciwa": {
    more: [
      {
        title: "What to report at once",
        points: [
          "New confusion, or not knowing the day or place",
          "Seeing insects or things on the wall, or feeling them on the skin",
          "Heavy sweating, a fast pulse or fever",
          "A fit, or a history of past fits",
          "An unsteady walk or odd eye movements: think of Wernicke's",
        ],
      },
    ],
    example: {
      title: "Day two on the ward",
      lines: [
        "Deepak, 40, admitted for planned withdrawal; last drink 30 hours ago",
        "Morning CIWA-Ar 9: mild shakes, sweating, anxious",
        "Afternoon: he asks why there are ants on the bedsheet and is unsure of the day",
        "The psychologist tells the nurse and doctor at once; the repeat rating is 22",
        "The team treats it as worsening withdrawal and watches closely for delirium tremens",
      ],
    },
  },
  "assess-cssrs": {
    more: [
      {
        title: "Safety plan headings",
        steps: true,
        points: [
          "My warning signs that a crisis is building",
          "Things I can do on my own to get through it",
          "People and places that take my mind off it",
          "People I can ask for help, with numbers",
          "Professionals and helplines: Tele MANAS 14416, emergency 112",
          "Making my place safe: means kept away, by whom",
        ],
      },
    ],
    example: {
      title: "Climbing the ladder",
      lines: [
        "Aman, 19, a hostel student in Pune, says after a poor result that he wishes he were dead (level 1)",
        "Yes to thoughts of killing himself (level 2); he has thought of jumping from the roof (level 3)",
        "Intent: 'I don't think I would do it'; no plan beyond the method, so the ladder stops at 3",
        "Behaviour: no attempt and no preparation in his life",
        "Psychiatrist review today; safety plan made; warden and parents involved with his agreement",
      ],
    },
  },

  // Testing
  "assess-iq-india": {
    more: [
      {
        title: "Picking the test",
        pairs: [
          { label: "A 9-year-old in a Hindi-medium school", value: "MISIC or Binet-Kamat in Hindi, with VSMS from a parent" },
          { label: "A teenager with little speech", value: "Raven's matrices and Bhatia's battery" },
          { label: "An adult after a head injury", value: "WAPIS for performance IQ, with neuropsychological tests" },
          { label: "A 3-year-old with delayed speech", value: "Developmental Screening Test and VSMS; hearing check first" },
        ],
      },
    ],
    example: {
      title: "A question about a certificate",
      lines: [
        "Gopal, 12, class 6 in a government school in Patna, cannot read or count money",
        "Hearing and vision normal; speaks Bhojpuri at home, taught in Hindi",
        "Binet-Kamat in Hindi: IQ about 55; VSMS social quotient about 58",
        "Self-care fine; cannot shop or travel alone; delays noticed since early childhood",
        "Fits intellectual disability, mild; severity judged by daily functioning",
        "The report goes to the medical board, which decides the certificate",
      ],
    },
  },
  "assess-projective": {
    more: [
      mistakes([
        "Reading one drawing sign as proof (big eyes means suspicion)",
        "Scoring the Rorschach without a set system",
        "Judging local content by foreign norms",
        "Using a projective test where a simple interview would answer the question",
      ]),
    ],
    example: {
      title: "The TAT with a guarded young woman",
      lines: [
        "Neha, 23, says little in interview; referred for personality assessment",
        "Across many cards her stories end with a daughter giving up her wishes to keep the family calm",
        "Themes: duty, held-back anger, no one to turn to",
        "These are ideas to test against the interview and an objective inventory, not findings",
        "They open therapy talk about her own wishes",
      ],
    },
  },
  "assess-neuropsych": {
    more: [
      {
        title: "Write results in daily-life terms",
        points: [
          "Slow processing: one instruction at a time, more time to answer",
          "Poor planning: checklists and a written plan for the day",
          "Poor new learning: phone reminders and a memory diary",
          "Attention lapses: one task at a time, in a quiet place",
        ],
      },
    ],
    example: {
      title: "Back to work after a head injury",
      lines: [
        "Arvind, 34, bank officer, Mumbai, road accident six months ago; scans now normal",
        "He says he 'cannot manage the day'; mood fair, effort good",
        "Slow on trail making A and B; errors on the Stroop; low word list learning; Bender copy fine",
        "Pattern: slowed speed and executive problems, with visuospatial skills kept",
        "Plan: graded return to work, written checklists, retest in six months",
      ],
    },
  },
  "assess-child": {
    more: [
      flags([
        "Loss of skills already learned, such as words or toilet control",
        "Injuries that do not fit the story, or fear of one person",
        "Sexual knowledge or behaviour beyond the child's age",
        "Self-harm or talk of death in a child of any age",
        "Refusing food or rapid weight loss",
      ]),
    ],
    example: {
      title: "Ananya, 9, refusing school",
      lines: [
        "Mother: crying and stomach pain every school morning for six weeks",
        "The pain stops on Sundays; the paediatric check is normal",
        "Alone, through a drawing, Ananya says a new girl mocks her and takes her tiffin",
        "No signs of abuse at home; sleep fine; reads at class level",
        "Plan: talk to the class teacher, a graded return to school, praise for each school day",
      ],
    },
  },
  "assess-learning-disorder": {
    more: [
      {
        title: "Signs by school stage",
        points: [
          "Classes 1 and 2: cannot link letters and sounds; mixes b and d after age 7",
          "Classes 3 to 5: slow, effortful reading; spells by sound; avoids reading aloud",
          "Maths: cannot recall number facts; loses place in sums",
          "Writing: poor spacing, very slow copying, many crossings out",
        ],
      },
    ],
    example: {
      title: "Kabir, 10, called 'careless'",
      lines: [
        "Class 4, Ahmedabad; good at oral answers and puzzles, poor in written English and Hindi",
        "Hearing, vision and attendance normal; taught in English since nursery",
        "IQ average; reading two years below class level; spells 'becos' and 'frend'",
        "Problems since class 1, despite two years of tuition",
        "Report: fits a specific learning disorder with difficulty in reading and written expression",
        "Recommendations: remedial teaching, extra time, the certificate route for board exam accommodations",
      ],
    },
  },

  // Law
  "assess-law-mhca": {
    more: [
      mistakes([
        "Treating a diagnosis as proof of lost capacity",
        "Letting the family sign for an adult who has capacity",
        "Telling someone after an attempt that the police will act against them",
        "Not asking whether the person has an advance directive",
      ]),
    ],
    example: {
      title: "A man who wants to go home",
      lines: [
        "Harish, 40, chose admission for depression; now he asks to go home",
        "He is low but has no plan; he understands his illness and the risks of leaving",
        "Capacity for this decision is present: he can understand, weigh and state his choice",
        "The team agrees discharge with a follow-up date and a crisis plan",
        "Had he lost capacity with high risk, the team would have considered supported admission under the Act",
      ],
    },
  },
  "assess-law-pocso": {
    more: [
      role([
        "Support the child and the non-abusing parent through the process",
        "Keep therapy notes factual; they may be asked for later",
        "Do not become the investigator; that is the police's job",
        "Look after yourself and use supervision: these cases are heavy",
      ]),
    ],
    example: {
      title: "A 15-year-old in therapy",
      lines: [
        "Simran, 15, in therapy for low mood, says her tuition teacher touches her during class",
        "The psychologist listens, thanks her, says it is not her fault and that others must know to keep her safe",
        "Her mother asks that nothing be reported, to protect the family's name",
        "The duty to report stands; the supervisor is told and the report goes to the police the same day",
        "Her words, the date and the time are written exactly; therapy continues as support",
      ],
    },
  },
  "assess-law-rpwd": {
    more: [
      mistakes([
        "Telling a family ADHD is a listed disability: it is not listed on its own",
        "Promising a percentage: the board decides",
        "Assuming a child's certificate is for life: it may be temporary and reviewed",
      ]),
    ],
    example: {
      title: "A boy with autism and his school",
      lines: [
        "Tanmay, 7, Nashik, diagnosed with autism; parents want support at school",
        "The psychologist explains the route: ISAA by a trained assessor, then the authorised medical board",
        "The board certifies a benchmark disability; a UDID card follows",
        "The family uses it to ask for school support and other benefits",
        "Parents weigh the benefits against their worry about a label; the choice is theirs",
      ],
    },
  },
  "assess-law-consent": {
    more: [
      {
        title: "What to say when taking consent",
        points: [
          "What you will do and why, in plain words",
          "What it may help, and any discomfort or risk",
          "Other choices, including saying no",
          "Who will see the results or recordings, and for how long they are kept",
          "That they can stop at any time without losing care",
        ],
      },
    ],
    example: {
      title: "Recording a session for supervision",
      lines: [
        "Trainee Megha wants to audio record a session with Mr Das, 50, for supervision",
        "She explains why, who will hear it, how long it is kept, and that saying no will not affect his care",
        "He agrees, but asks that his name is not said on the recording",
        "Written consent is signed; the file is kept on the hospital system and deleted after supervision",
        "In session 3 he withdraws consent; recording stops and the file is deleted",
      ],
    },
  },
  "assess-law-confidentiality": {
    more: [
      {
        title: "Hard calls",
        pairs: [
          { label: "A teenager says she smokes at parties", value: "Usually kept private; talk about the risk with her" },
          { label: "A client says he will 'finish' his partner tonight", value: "Serious risk to another: supervisor and psychiatrist now" },
          { label: "An employer phones about an employee's sessions", value: "Share nothing without written consent" },
          { label: "An officer asks informally at the desk", value: "Use the hospital's process; share only on a lawful request" },
        ],
      },
    ],
    example: {
      title: "A case in the WhatsApp group",
      lines: [
        "A trainee posts a case in the department WhatsApp group with the patient's first name and village",
        "Even within the team, this can identify the patient, and messages travel beyond it",
        "The post is deleted; the case is discussed in supervision with details removed",
        "The trainee tells the supervisor, as the unit's policy says",
      ],
    },
  },
  "assess-law-domestic-violence": {
    more: [
      {
        title: "High danger signs",
        points: [
          "Strangling or choking, ever",
          "Threats to kill her or the children",
          "A weapon at home",
          "Violence getting worse or more frequent",
          "Recent separation or a plan to leave",
          "Forced sex, or extreme jealousy and control",
        ],
      },
    ],
    example: {
      title: "Seema, 29, 'headaches and no sleep'",
      lines: [
        "Brought by her husband, who answers for her; the psychologist sees her alone for part of the visit",
        "Alone, she says he hits her when drunk and took her phone; once he pressed on her neck",
        "Strangling is a high danger sign: the supervisor is told and a safety plan is made",
        "She chooses not to file a complaint now; she saves 181 under a friend's name",
        "Documents and some money will stay at her sister's house; follow-up in one week",
      ],
    },
  },

  // Crisis and culture
  "assess-crisis-suicidal": {
    more: [
      {
        title: "After the crisis",
        points: [
          "Follow up within a few days, by visit or call",
          "Review the safety plan with the person and family",
          "Check that means are still away from the home",
          "Debrief with your supervisor",
        ],
      },
    ],
    example: {
      title: "Pesticide in the bag",
      lines: [
        "Ramesh, 52, a farmer near Nashik, in OPD for low mood after crop loss and a loan notice",
        "He says he has 'made arrangements'; he admits a bottle of pesticide is in his bag",
        "The psychologist stays with him; a colleague calls the psychiatrist; he hands over the bottle",
        "He says he drank none; the doctor checks him anyway",
        "His son is called; admission is discussed; each step and its time is written",
      ],
    },
  },
  "assess-crisis-aggression": {
    more: [
      {
        title: "Say it this way",
        pairs: [
          { label: "Instead of 'Calm down'", value: "'I can see this is very frustrating. I want to help.'" },
          { label: "Instead of 'You have to wait'", value: "'You are next. Would you like to sit here or by the window?'" },
          { label: "Instead of arguing with a belief", value: "'That sounds frightening. You are safe here.'" },
        ],
      },
    ],
    example: {
      title: "A father in the waiting area",
      lines: [
        "Mr Yadav, 48, shouts that his son has waited three hours and staff are cheating him",
        "One person speaks: calm voice, standing to the side, at a distance, using his name",
        "'Three hours is a long time with a sick son. Let me find out where you are in the list.'",
        "He sits; the delay is explained; he smells of alcohol and his hands shake",
        "The doctor is told about possible intoxication or withdrawal; the event is written up",
      ],
    },
  },
  "assess-crisis-disclosure": {
    more: [
      {
        title: "Write it down like this",
        pairs: [
          { label: "Words", value: "The child's exact words, in quotes, in the language used" },
          { label: "Context", value: "What you asked just before, word for word" },
          { label: "When and who", value: "Date, time, place and who was present" },
          { label: "Seen", value: "Injuries or behaviour you saw, described, not judged" },
        ],
      },
    ],
    example: {
      title: "During a drawing",
      lines: [
        "Arnav, 6, draws his family and scribbles black over his uncle",
        "Asked openly, 'Tell me about this picture', he says 'Mama does dirty things to me at night'",
        "The psychologist stays calm, thanks him, and asks no leading questions",
        "His exact words, the time and who was present are written; the supervisor is told at once",
        "Suspected sexual abuse is reported under POCSO without delay; the child welfare committee is linked",
      ],
    },
  },
  "assess-culture-dhat": {
    more: [
      {
        title: "Plain facts to share",
        points: [
          "Semen is made by the body all the time, like saliva",
          "Night emissions and masturbation are common and do not cause weakness",
          "White urine is often from salts in the urine, and is checked by a simple test",
          "Weakness and poor memory are often signs of worry or low mood, which can be treated",
        ],
      },
    ],
    example: {
      title: "Rohit, 21, 'dhat in the urine'",
      lines: [
        "College student, Meerut; tired, poor memory, sees white urine some mornings",
        "Believes masturbation drained his 'dhatu'; spent 15,000 rupees at a roadside clinic",
        "Urine test normal; low mood, guilt, poor sleep; fears he cannot marry",
        "PHQ-9 13: moderate",
        "Plan: simple sex education, CBT for guilt and worry, mood reviewed in four weeks",
      ],
    },
  },
  "assess-culture-possession": {
    more: [
      {
        title: "Questions for the family",
        steps: true,
        points: [
          "When do the episodes come, and what happened just before?",
          "Does it happen in rituals only, or at home and work too?",
          "What do you believe it is, and what has been done for it?",
          "Has anyone been hurt, tied up or kept without food to remove it?",
        ],
      },
    ],
    example: {
      title: "Kamla, 24, 'mata aati hai'",
      lines: [
        "Newly married, Udaipur; for three months she sways, speaks in a deep voice, then recalls little",
        "Episodes come at home after quarrels with her mother-in-law, not only at festivals",
        "No tongue bite or wetting; no voices or delusions between episodes; no drugs",
        "She feels unheard and misses her parents' home",
        "Picture: possession trance disorder; plan therapy and family sessions, with respect for their faith",
      ],
    },
  },
  "assess-culture-somatic-idioms": {
    more: [
      {
        title: "From the phrase to the next question",
        pairs: [
          { label: "'Ghabrahat'", value: "'Is it a sudden wave, or there most of the day?'" },
          { label: "'Kamzori'", value: "'Weak in the body, or no interest in doing things?'" },
          { label: "'Mann nahi lagta'", value: "'What did you enjoy before that you do not now?'" },
          { label: "'Sar bhari'", value: "'How are you sleeping? What is on your mind at night?'" },
        ],
      },
    ],
    example: {
      title: "'Dil baith jaata hai'",
      lines: [
        "Shanta, 60, from a town in Gujarat, says her heart sinks every evening",
        "ECG and sugar were normal last week",
        "Asked what goes through her mind then: her son moved abroad and the house is silent",
        "Sleep poor, has stopped going to bhajans, cries alone",
        "Her words go in the notes; she is screened for depression and her loneliness is planned for",
      ],
    },
  },
  "assess-culture-cfi": {
    more: [
      {
        title: "How the answers change the plan",
        points: [
          "Use the person's own name for the problem in every session",
          "Tie treatment to the goals they named, such as sleep or work",
          "Answer their worries about medicines or the clinic directly",
          "Plan with healers and faith practices where they do no harm",
        ],
      },
    ],
    example: {
      title: "Two explanations at once",
      lines: [
        "Babu, 35, Ranchi, has heard voices for six months; his family believes a neighbour cursed him",
        "CFI: he calls it 'pressure in the head' and wants sleep and to return to work",
        "The family has seen a healer; they fear medicines will 'make him dull'",
        "The plan uses his words and ties medicine to his goals of sleep and work",
        "Prayers continue; the family agrees to avoid harmful practices such as fasting him",
      ],
    },
  },

  // Therapy skills
  "therapy-behavioural-activation": {
    more: [
      stalls([
        "Tasks are too big: cut them in half",
        "Pleasure only, no mastery: add one small duty",
        "The family has taken over every chore: agree roles together",
        "Brooding during activities: practise full attention on the task",
        "Very low energy: check sleep, medical causes and a medicine review with the doctor",
      ]),
    ],
    example: {
      title: "Prakash, 60, after retirement",
      lines: [
        "Retired bank manager, Nagpur; low mood for five months; stays in bed till 11",
        "Diary: mood 2 to 3 most hours, 5 when his grandson visits",
        "Values: being useful, family, health",
        "Week one: walk to the temple at 8 am; teach his grandson maths twice",
        "Week four: mood ratings 4 to 6; he joins his housing society's accounts committee",
      ],
    },
  },
  "therapy-thought-records": {
    more: [
      mistakes([
        "Writing a feeling as a thought ('I felt sad')",
        "Evidence that is opinion, not fact",
        "A balanced thought that is only positive ('everything is fine')",
        "Doing it only in session; practice between sessions is where change happens",
      ]),
    ],
    example: {
      title: "One test result",
      lines: [
        "Shreya, 20, scores 60 in a test and feels worthless (90)",
        "Hot thought: 'I will fail the course and let everyone down' (belief 80)",
        "For: she lost marks in two sections",
        "Against: she passed every past test; the teacher said the paper was hard; the class average was 55",
        "Balanced: 'One weak test; I can revise those two sections' (70); worthless now 40",
      ],
    },
  },
  "therapy-problem-solving": {
    more: [
      mistakes([
        "Choosing a problem out of the person's control",
        "Judging ideas during the brainstorm",
        "A plan with no day or time",
        "Skipping the review, so nothing is learned",
      ]),
    ],
    example: {
      title: "A loan and a sick mother",
      lines: [
        "Farooq, 33, Srinagar, overwhelmed: loan instalment due, mother unwell, long work hours",
        "He picks one problem: the instalment due in three weeks",
        "Ideas: ask the bank to reschedule, borrow from his brother, sell the bike, extra shifts",
        "Weighing them: rescheduling costs a small fee but keeps the bike and the peace at home",
        "Plan: visit the bank on Monday with his salary slip",
        "Review: instalments lowered for six months; next problem is care for his mother",
      ],
    },
  },
  "therapy-sleep": {
    more: [
      {
        title: "Working from the sleep diary",
        pairs: [
          { label: "Time in bed", value: "From lying down to getting up for the day" },
          { label: "Total sleep", value: "Time actually asleep" },
          { label: "Sleep efficiency", value: "Total sleep divided by time in bed, as a percent" },
          { label: "Widening the window", value: "When efficiency stays about 85 percent or more for a week, add about 15 minutes" },
          { label: "Floor", value: "Time in bed is usually not set below about 5 hours" },
        ],
      },
    ],
    example: {
      title: "Nisha, 42, awake in bed",
      lines: [
        "Teacher, Kolkata; in bed 10 pm to 7 am (9 hours) but asleep only about 5.5",
        "Efficiency about 61 percent; lies awake worrying and checks her phone",
        "Plan: bed at 12.30, fixed wake at 6, out of bed if awake about 20 minutes, phone outside the room",
        "After two weeks efficiency is 88 percent; bedtime moves to 12.15",
        "Week six: asleep within 20 minutes most nights, about 6.5 hours of sleep",
      ],
    },
  },
  "therapy-relaxation": {
    more: [
      mistakes([
        "Practising only in a crisis: skills need daily practice when calm",
        "Breathing fast and deep instead of slow",
        "Using it to escape during exposure work",
        "Tensing a painful or injured muscle group: skip that group",
      ]),
    ],
    example: {
      title: "Tension headaches in tax season",
      lines: [
        "Gaurav, 36, an accountant in Jaipur, has daily headaches in tax season; the doctor found no other cause",
        "Tension rated 7 by evening; jaw and shoulders tight",
        "Slow breathing and muscle relaxation taught in session, recorded in Hindi for home",
        "Practised twice a day for two weeks: evening tension now 4",
        "He uses a one-minute breathing break before client calls",
      ],
    },
  },
  "therapy-dbt-distress": {
    more: [
      {
        title: "Match the skill to the strength of the feeling",
        table: {
          head: ["Strength", "Skill"],
          rows: [
            ["Very high, 80 to 100", "TIPP first, to bring the body down"],
            ["High, 60 to 80", "Distract with ACCEPTS; self-soothe"],
            ["Medium", "Pros and cons; check the facts"],
            ["Low, every day", "PLEASE habits; plan pleasant events"],
          ],
        },
      },
      { title: "Safety", points: ["Cold water and hard exercise: check heart problems and eating disorders with the doctor first"] },
    ],
    example: {
      title: "An urge to cut after a fight",
      lines: [
        "Zoya, 22, Mumbai, has an urge to cut after a fight with her boyfriend: urge 90",
        "Cold water on her face and paced breathing for five minutes: urge 60",
        "She watches a comedy show and messages a friend: urge 40",
        "She writes pros and cons of cutting, and chooses to sleep and talk the next day",
        "Next session: a chain analysis of the evening",
      ],
    },
  },
  "therapy-parent-training": {
    more: [
      stalls([
        "Adults disagree: meet together, grandparents included",
        "Praise is rare or vague: count praise for one day",
        "Consequences come too late or are too big",
        "A parent is stressed or depressed: support the parent too",
      ]),
    ],
    example: {
      title: "Ishaan, 5, tantrums",
      lines: [
        "Tantrums at bedtime and in shops, three or four a day; grandmother gives in, father shouts",
        "ABC chart: tantrums come when the phone is taken away and end when it is returned",
        "Ten minutes of special time daily; labelled praise for calm play",
        "Family agrees: one warning, then a five-minute time-out; no phone after 7 pm, all adults agree",
        "Week six: two tantrums a week; grandmother says 'he listens to me now'",
      ],
    },
  },
  "therapy-psychoed-schizophrenia": {
    more: [
      {
        title: "Early warning signs card",
        steps: true,
        points: [
          "List the person's own first signs from past episodes",
          "Write who notices each one first",
          "Agree what the family does: call the clinic, not argue",
          "Keep the card by the phone; review it at each visit",
        ],
      },
    ],
    example: {
      title: "A family who called him lazy",
      lines: [
        "Suresh, 28, Chennai, second episode after stopping medicine; parents call him lazy",
        "Session one: they believe it is 'weakness and bad company'; his mother does everything for him",
        "Explained: the illness lowers drive; both criticism and doing everything for him raise stress",
        "Early signs listed: poor sleep, laughing alone, stopping baths",
        "Plan: one chore of his choice, calm requests, call the clinic if sleep is off for two nights",
        "Six months later: no admission; his father says 'we fight less'",
      ],
    },
  },
  "therapy-psychoed-depression": {
    more: [
      mistakes([
        "Talking more than listening",
        "Promising a quick recovery",
        "Using jargon such as neurotransmitters without need",
        "Not checking what the person understood",
      ]),
    ],
    example: {
      title: "Anjali, 30, and her husband",
      lines: [
        "Her husband asks, 'She just needs to be strong, no?'",
        "'Depression drains energy the way a fever drains strength. It is not weakness.'",
        "The plan: weekly therapy, a medicine discussed with the psychiatrist, small daily steps",
        "Time frame: better over weeks; bad days do not mean failure",
        "Anjali says it back: 'It is an illness, it can get better, and I start with small things'",
      ],
    },
  },
  "therapy-caregiver-dementia": {
    more: [
      {
        title: "Signs the carer is not coping",
        points: [
          "Poor sleep, crying often, no break for weeks",
          "Shouting or rough handling: ask kindly; it signals burnout",
          "The carer's own illness left untreated",
          "Talk of hopelessness: screen the carer for depression",
        ],
      },
    ],
    example: {
      title: "Evening agitation",
      lines: [
        "Mrs Fernandes, 79, Goa, with Alzheimer's disease, is agitated every evening and tries to leave",
        "The doctor first checks for pain, infection and constipation: none found",
        "ABC chart for a week: worse after a loud TV serial and when dinner is late",
        "Plan: dinner at 7, TV off, soft lights, a short walk at 6",
        "When she says 'I must go home', her daughter talks about that home and offers tea",
        "Agitation is down to twice a week; her brother now gives the daughter Sundays off",
      ],
    },
  },
  "therapy-supportive": {
    more: [
      {
        title: "When to move beyond support",
        points: [
          "A disorder that needs a specific therapy, such as panic, OCD or PTSD",
          "Rising risk",
          "Many sessions with no progress and growing dependence",
          "The person is ready for structured work",
        ],
      },
    ],
    example: {
      title: "Mr Khan, 60, after a stroke",
      lines: [
        "Retired teacher, Lucknow; weak right arm after a stroke; says he feels useless",
        "Sessions: listening, reflecting, and naming his decades of teaching as a strength",
        "Practical help: the physiotherapy timetable and a pension form",
        "He begins teaching his granddaughter Urdu again",
        "Mood screened each month; depression would need more than support",
      ],
    },
  },
};
