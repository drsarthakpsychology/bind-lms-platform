import type { Extra } from "../types";

/**
 * Bedside depth for the first 40 notes: what to ask, the red flags, how to
 * explain it, and one worked example from an Indian OPD. Merged onto each
 * note by ../index.ts, so the original note files stay as they were.
 */
export type Deepen = { more: Extra[]; example: { title: string; lines: string[] }; keywords?: string[] };

const ask = (points: string[]): Extra => ({ title: "What to ask", points, steps: true });
const flags = (points: string[]): Extra => ({ title: "Red flags: tell the psychiatrist today", points });
const family = (points: string[]): Extra => ({ title: "What to tell the family", points });
const role = (points: string[]): Extra => ({ title: "The psychologist's part", points });

export const DEEPEN: Record<string, Deepen> = {
  "criteria-adhd": {
    more: [
      ask([
        "When did the teacher first complain? Ask for the earliest school report or notebook remarks",
        "Is it the same at home, in class, at tuition and with friends?",
        "How is sleep: snoring, late phone use, early school bus?",
        "Any trouble with reading, writing or maths in particular?",
        "Any staring spells, head injury, hearing or vision problems?",
        "What has been tried: punishment, tuition, change of school?",
        "For adults: lost jobs, accidents, unpaid bills, unfinished courses",
      ]),
      role(["Collect parent and teacher rating forms (for example Conners or Vanderbilt) and compare them", "Screen for a learning disorder and refer for a full assessment if reading or writing lag", "Coach parents in praise, clear commands, routines and calm consequences", "Write classroom tips: front seat, short tasks, movement breaks, written instructions"]),
    ],
    example: {
      title: "Arjun, 8, 'never sits in class'",
      lines: [
        "Mother says 'bilkul tikta nahi', teacher writes 'incomplete work' in every notebook since class 1",
        "At home homework takes 3 hours with many breaks; at a cousin's wedding he ran off twice",
        "Sleep 9 hours, no snoring; reads at age level; no staring spells reported",
        "Parent and teacher forms both show high inattention and hyperactivity scores",
        "Two settings, onset before 12, more than six months: fits ADHD, combined presentation",
        "Plan: parent training, school letter, refer to the psychiatrist to discuss medicine",
      ],
    },
  },
  "criteria-mdd": {
    more: [
      ask([
        "How have you been feeling in yourself, compared with how you usually are?",
        "What do you still enjoy? What have you stopped doing?",
        "Sleep, appetite, energy and weight in the last two weeks",
        "Have you felt so low that life is not worth living? Any thoughts of ending it?",
        "Was there ever a time you needed little sleep and felt on top of the world?",
        "Alcohol, tobacco, cannabis, and any new medicines such as steroids",
        "Ask the family: what changed at home, and since when?",
      ]),
      flags(["A plan, a method or a date for suicide", "Not eating or drinking, or rapid weight loss", "Beliefs of guilt or ruin that cannot be shaken (psychotic depression)", "Postpartum onset with thoughts of harming the baby", "Any past mania before an antidepressant is started"]),
      family(["Depression is an illness, not laziness or weakness of character", "Recovery is usually gradual, over weeks; good and bad days are expected", "Keep medicines with a family member if there are suicidal thoughts", "Do not leave the person alone if they talk of death; call Tele MANAS 14416 or 112"]),
    ],
    example: {
      title: "Meena, 42, 'mann nahi lagta'",
      lines: [
        "Teacher from Vadodara; three months of body ache, poor sleep, waking at 4 am, stopped cooking",
        "Says 'mann nahi lagta' (nothing feels worthwhile); husband says she cries in the kitchen",
        "Thyroid normal; no past highs; no alcohol",
        "Passive death wishes, no plan; protective factors: children, faith",
        "PHQ-9 is 19: moderately severe",
        "Plan: behavioural activation, safety plan, psychiatrist review for an antidepressant",
      ],
    },
  },
  "criteria-bipolar": {
    more: [
      ask([
        "Was there a time you needed very little sleep but did not feel tired?",
        "Did you start many projects, spend a lot, or talk much faster than usual?",
        "How long did it last: hours, or days in a row?",
        "Did others notice? Ask the family to describe it in their own words",
        "Any episodes after starting an antidepressant, after childbirth, or with cannabis?",
        "Family history of mood illness, suicide, or someone who 'used to get very high'",
      ]),
      flags(["Mania with risky driving, spending, sex or aggression", "Psychotic symptoms in mania or depression", "Mixed state: agitated, sleepless and suicidal at once", "Pregnancy plans while on valproate", "Signs of lithium toxicity: vomiting, coarse tremor, confusion"]),
      family(["Sleep loss is often the first sign of a new episode: note it and call early", "Keep a mood and sleep chart; bring it to each visit", "Medicines are usually long term; stopping suddenly raises the risk of relapse"]),
    ],
    example: {
      title: "Rohit, 24, 'he has become a different person'",
      lines: [
        "Engineering student; father says for 10 days he sleeps 2 hours, spent 80,000 rupees online",
        "Rohit says 'I have a plan to start three companies'; speech fast, hard to interrupt",
        "Last year he had a two-month depression; an antidepressant was started then",
        "No drugs on urine screen; thyroid normal",
        "A week or more of mania with impairment: bipolar I, current episode manic",
        "Tell the psychiatrist the same day; psychoeducation for the family once he is settling",
      ],
    },
  },
  "criteria-schizophrenia": {
    more: [
      ask([
        "When did the family first notice a change: studies, sleep, friends, self-care?",
        "Do you hear voices when no one is around? What do they say?",
        "Do you feel people are watching, following or talking about you?",
        "Is anyone putting thoughts into your head or taking them out?",
        "Cannabis, alcohol, other drugs; any head injury, fits or fever",
        "What does the family believe is the cause? Any visits to a healer?",
        "Any thoughts of harming yourself or anyone else? Do the voices tell you to?",
      ]),
      flags(["Voices ordering harm to self or others", "Not eating because of a belief that the food is poisoned", "Catatonia: mute, still, not eating or drinking", "Sudden onset with fever, confusion or headache (think medical cause)", "Fever, stiffness and confusion on an antipsychotic (possible NMS)"]),
      role(["Detailed history and MSE, with family collateral", "Psychoeducation for the family: early signs, medicines, low criticism at home", "Social skills and activity scheduling for negative symptoms", "Cognitive remediation and vocational planning when stable"]),
    ],
    example: {
      title: "Suresh, 22, 'kisi ne kuch kar diya hai'",
      lines: [
        "Brought by his parents from a village near Anand; for 9 months he stays in his room",
        "Mother believes someone has done black magic; they visited a temple healer twice",
        "Suresh says neighbours speak about him through the TV; he hears two voices commenting",
        "Flat affect, poor self-care; denies cannabis; medical tests normal",
        "Active symptoms over a month, illness over six months: fits schizophrenia",
        "Respect the family's view while explaining the illness; plan medicine review and family sessions",
      ],
    },
  },
  "criteria-gad": {
    more: [
      ask([
        "What do you worry about? Make a list together: health, money, children, work",
        "Can you stop the worry when you want to?",
        "Body signs: tight muscles, tiredness, poor sleep, irritability",
        "How much tea, coffee or energy drinks? Any thyroid problem?",
        "Any panic attacks, low mood, or alcohol to settle the nerves?",
        "What do you do to feel safe: checking, calling family, seeking reassurance?",
      ]),
      role(["GAD-7 at the start and every few sessions", "Teach worry time, problem solving and tolerance of uncertainty", "Applied relaxation and slow breathing practice", "Gently reduce reassurance seeking and checking"]),
      family(["Repeated reassurance helps for a moment but keeps the worry going", "Encourage the person to try the steps from therapy instead"]),
    ],
    example: {
      title: "Farida, 35, 'tension rehta hai'",
      lines: [
        "Bank clerk in Surat; for a year she worries about her son's safety, money and her mother's health",
        "Calls her son five times a day; tight neck, poor sleep, irritable at home",
        "Thyroid normal; two cups of tea a day; no panic attacks; mood mildly low",
        "GAD-7 score 15: severe anxiety",
        "Plan: CBT for worry, cut down the reassurance calls step by step, review with the psychiatrist",
      ],
    },
  },
  "criteria-panic": {
    more: [
      ask([
        "Describe the first attack: where, what you felt, how long it lasted",
        "Did the attacks come out of the blue, or only in certain places?",
        "What do you fear will happen during an attack: dying, fainting, going mad?",
        "Which places do you now avoid? Do you need someone with you?",
        "Have heart, thyroid and sugar been checked? Any caffeine or stimulant use?",
        "How many emergency visits for the heart?",
      ]),
      role(["Teach the panic cycle: body sign, scary thought, more fear, more body signs", "Interoceptive exposure: bring on the feelings safely (spinning, running on the spot)", "Graded exposure to avoided places, with safety behaviours dropped", "Slow breathing as a skill, not as an escape"]),
      flags(["First attack after age 45, chest pain on exertion, or fainting: medical check first", "Heavy alcohol or sedative use to cope"]),
    ],
    example: {
      title: "Kunal, 29, 'heart attack' three times",
      lines: [
        "IT worker in Pune; three emergency visits in two months, ECG and tests normal each time",
        "Attacks came first in a metro, now also at home; fears he will die",
        "Avoids the metro and malls; wife must travel with him",
        "Unexpected attacks plus a month of worry and avoidance: panic disorder with agoraphobia",
        "Plan: explain the panic cycle, interoceptive exposure, then a travel hierarchy",
      ],
    },
  },
  "criteria-ocd": {
    more: [
      ask([
        "Do unwanted thoughts or pictures come into your mind again and again?",
        "What do you do to make the feeling go away: wash, check, pray, count, ask?",
        "How much time each day? What would happen if you did not do it?",
        "Do you think the fear is excessive, or does it feel fully true?",
        "Do family members help with the rituals or answer the same questions?",
        "Tics in you or in the family? Low mood or suicidal thoughts?",
      ]),
      role(["Y-BOCS at the start and to track progress", "Build an exposure hierarchy and do ERP in session and as homework", "Work with the family to reduce reassurance and joining in rituals", "Respect religious practice; target only what the person sees as excessive"]),
      family(["Joining in rituals or answering reassurance questions feeds the OCD", "Step back slowly and kindly, as agreed in therapy, not suddenly in anger"]),
    ],
    example: {
      title: "Priya, 19, bathing for two hours",
      lines: [
        "College student; after touching anything at college she bathes for 2 hours and washes her phone",
        "Fears she will bring germs home and her grandmother will fall ill",
        "Knows it is 'too much' but cannot stop; mother washes her clothes separately on request",
        "Y-BOCS 26: severe",
        "Plan: ERP hierarchy starting with touching a college bag, family session on accommodation",
      ],
    },
  },
  "criteria-ptsd": {
    more: [
      ask([
        "Start with safety and choice: 'You can tell me as much or as little as you want'",
        "Do memories or dreams of it come back when you do not want them to?",
        "What do you avoid: places, people, talking about it?",
        "Since then, how do you see yourself, others and the world?",
        "Sleep, startle, anger, alcohol use",
        "Are you safe now? Is the person who hurt you still around?",
      ]),
      flags(["Ongoing abuse or danger at home", "A child is involved (POCSO duties apply)", "Suicidal thoughts or heavy drinking", "Dissociation so severe the person loses time or is unsafe"]),
      role(["Trauma-focused CBT or EMDR, after safety and stabilisation", "Grounding skills for flashbacks", "Do not push for details in the first session"]),
    ],
    example: {
      title: "Imran, 32, after a bus accident",
      lines: [
        "Driver from Rajkot; a bus accident four months ago killed a passenger",
        "Nightmares, startles at horns, will not drive, drinks to sleep",
        "Says 'meri galti thi' (it was my fault); avoids the highway and the depot",
        "Symptoms over a month after the event: PTSD",
        "Plan: grounding, sleep work, address alcohol, trauma-focused CBT when stable",
      ],
    },
  },
  "criteria-autism": {
    more: [
      ask([
        "First words, pointing, response to name, eye contact as a toddler",
        "Play: pretend play, playing with others, lining up toys",
        "Upset with changes in routine? Strong interests? Unusual reactions to sound, light, textures?",
        "Any loss of words or skills that were already there?",
        "Hearing test done? Fits? Development of speech and motor skills",
        "Adults: friendships, work, masking, sensory overload",
      ]),
      role(["Developmental history and observation of play and interaction", "Standard tools where trained: for example ISAA (Indian scale) or CARS", "Rule out hearing loss and assess intellectual level", "Parent-mediated therapy, visual schedules and school planning", "Explain disability rights and the certificate under the RPwD Act"]),
      flags(["Loss of skills already gained (regression)", "Seizures", "Self-injury or aggression causing harm"]),
    ],
    example: {
      title: "Aarav, 3, 'late talker'",
      lines: [
        "Says a few single words; does not point to show, rarely responds to his name",
        "Lines up cars, upset when the route to the park changes, covers ears at the mixer",
        "Hearing test normal; no loss of skills",
        "Grandmother says 'boys talk late'; parents are worried",
        "Social communication differences plus repetitive behaviour: assess for autism",
        "Plan: structured assessment, start parent training now without waiting for the label",
      ],
    },
  },
  "criteria-bpd": {
    more: [
      ask([
        "How are your relationships: do they swing from very close to very angry?",
        "How do you see yourself: does it change a lot?",
        "What do you do when the feelings get too strong? Any cutting or overdoses?",
        "How long do mood shifts last: hours, or days on end?",
        "Childhood: losses, neglect, abuse",
        "Any alcohol or substance use? Current suicidal thoughts?",
      ]),
      role(["Validate first, then work on skills: DBT or a structured approach", "Agree a crisis plan and clear session rules", "Be predictable and consistent; avoid rescuing or rejecting", "Screen for depression, PTSD, eating and substance problems"]),
      flags(["A change from usual self-harm to a more lethal method", "New intent or a plan to die", "Intoxication with suicidal talk"]),
    ],
    example: {
      title: "Sana, 21, cutting after fights",
      lines: [
        "Design student; cuts her arm after fights with her boyfriend, three times this month",
        "Mood shifts within hours; feels 'empty'; fears being left",
        "Relationships swing from ideal to hated; impulsive spending",
        "Pattern since her mid-teens across settings: fits borderline personality disorder",
        "Plan: safety plan, DBT skills group, check for depression and alcohol",
      ],
    },
  },
  "criteria-aud": {
    more: [
      ask([
        "What do you drink, how much, how often? Convert to standard drinks",
        "When was your last drink? Any shakes, sweats or fits when you stop?",
        "First drink of the day: how early?",
        "Harm: liver, accidents, fights, money, work, family",
        "Has anyone at home been hurt or frightened when you drink?",
        "What would you like to change, if anything?",
      ]),
      role(["AUDIT for screening; CIWA-Ar is for the medical team during withdrawal", "Motivational interviewing, then relapse prevention", "Involve the family; screen the spouse for distress and violence", "Link with self-help groups if the person agrees"]),
      flags(["Withdrawal fits or confusion (delirium tremens)", "Confusion, unsteady walk or eye movement problems (Wernicke's)", "Suicidal thoughts while drinking", "Violence at home"]),
    ],
    example: {
      title: "Ramesh, 45, 'roz ka ek quarter'",
      lines: [
        "Driver; one quarter bottle of country liquor daily for 8 years, more on weekends",
        "Hands shake in the morning; drinks at 8 am to stop it; two job losses",
        "Wife reports fights; son has stopped talking to him",
        "Tolerance, withdrawal, failed attempts to cut down, harm: severe alcohol use disorder",
        "Plan: medical team for planned detox, MI, family session, relapse prevention",
      ],
    },
  },
  "criteria-eating": {
    more: [
      ask([
        "Weight now, highest and lowest; how fast has it changed?",
        "What did you eat yesterday? Any skipped meals, fasting or strict rules?",
        "Any binges, vomiting, laxatives, diet pills, or heavy exercise?",
        "How do you feel about your body and weight?",
        "Periods regular? Dizziness, fainting, palpitations?",
        "Ask about mood and self-harm",
      ]),
      flags(["Very low BMI or rapid weight loss", "Fainting, chest pain, slow pulse", "Frequent vomiting (low potassium risk)", "Refusing all food or fluids", "Suicidal thoughts"]),
      family(["Food is the first medicine; meals are supported, not argued over", "Avoid comments on weight and appearance", "Refeeding is done with medical care because it can be dangerous"]),
    ],
    example: {
      title: "Ananya, 16, 'only eating fruits'",
      lines: [
        "Lost 9 kg in four months; eats one meal of fruit, runs every evening",
        "Feels fat despite visible weight loss; periods stopped two months ago",
        "Dizzy at school assembly; pulse slow on check",
        "Restriction, fear of weight gain and distorted body image: anorexia nervosa",
        "Tell the doctor today for a medical review; plan family-based treatment",
      ],
    },
  },
  "criteria-delirium": {
    more: [
      ask([
        "Ask the family: when did the confusion start? Was the person normal last week?",
        "Is it worse at night? Does it come and go?",
        "New medicines, fever, urine problems, falls, alcohol stopped recently?",
        "Can the person keep attention: months of the year backwards",
        "Seeing things that are not there? Pulling at lines?",
      ]),
      role(["Recognise it and tell the doctor at once; it is a medical emergency", "Teach the family orientation tips: clock, calendar, glasses, familiar faces", "Keep a calm, well-lit room; avoid frequent moves", "Recheck mood and memory only after the delirium clears"]),
      flags(["Any sudden confusion in an older adult", "Fever, low sugar, low sodium, head injury", "Alcohol withdrawal with confusion"]),
    ],
    example: {
      title: "Kantaben, 78, 'she sees cats in the room'",
      lines: [
        "Normal last week; for 3 days she is confused at night, sees cats, sleeps by day",
        "Started on a new bladder tablet; urine has a strong smell",
        "Cannot say the months backwards; attention keeps drifting",
        "Sudden, fluctuating, with poor attention and a likely cause: delirium",
        "Tell the doctor today; urine test and medicine review",
      ],
    },
  },
  "criteria-ncd": {
    more: [
      ask([
        "Ask a family member: what has changed, and since when?",
        "Getting lost, repeating questions, missing bills or medicines?",
        "Gradual over years, or step-like after small strokes?",
        "Hallucinations, falls, stiffness (think Lewy body)",
        "Personality change or loss of manners early (think frontotemporal)",
        "Mood: is this depression slowing the mind?",
        "Hearing, vision, thyroid, B12 checked?",
      ]),
      role(["Cognitive screening: MMSE or MoCA, or HMSE for low education", "Detailed neuropsychological testing when the picture is unclear", "Caregiver support: routines, safety at home, stress of caring", "Discuss legal planning early: advance directive, finances, nominated representative"]),
      family(["Memory loss is an illness, not stubbornness", "Simple routines and a calm voice reduce agitation", "Look after the caregiver too"]),
    ],
    example: {
      title: "Mr Desai, 72, 'forgets everything'",
      lines: [
        "Retired accountant; two years of repeating questions, missed pension paperwork",
        "Got lost once in a familiar market; daughter now handles money",
        "No mood change; thyroid and B12 normal; MoCA 18",
        "Decline that costs independence: major neurocognitive disorder, likely Alzheimer type",
        "Plan: explain to family, caregiver support, safety, review with psychiatry",
      ],
    },
  },
  "compare-psychosis-duration": {
    more: [
      ask(["When did the very first change appear, even before the voices?", "Was there a stressor, childbirth or drug use just before?", "Were there mood episodes, and did psychosis happen only inside them?", "Has the person returned fully to their usual self between episodes?"]),
      role(["Date the onset carefully with the family; it decides the diagnosis", "Review the diagnosis as time passes: brief can become schizophreniform"]),
    ],
    example: {
      title: "Dating the onset",
      lines: ["Lata, 26, has heard voices for 10 weeks after a broken engagement", "No mood episode, no drugs, medical tests normal", "Over a month, under six months: schizophreniform for now", "Recheck at six months; if it continues, the label changes to schizophrenia"],
    },
  },
  "compare-delirium-dementia-depression": {
    more: [
      ask(["How fast did it start: hours, months or years?", "Does it change through the day?", "Can the person keep attention for a simple task?", "Does the person complain of poor memory, or does the family?", "Any low mood, early waking or loss of interest?"]),
      role(["Test attention first; it separates delirium", "In depression, people often say 'I don't know'; in dementia they may try and confabulate", "Repeat cognitive tests after mood treatment"]),
    ],
    example: {
      title: "Three grandparents",
      lines: ["A 75-year-old confused since yesterday with fever: delirium", "A 75-year-old slowly forgetting over three years, attention fine: dementia", "A 75-year-old slowed after his wife's death, says 'I can't remember anything': depression", "Each needs a different first step: medical, memory care or mood treatment"],
    },
  },
  "compare-bipolar2-bpd-adhd": {
    more: [
      ask(["How long does a high or irritable spell last?", "What sets it off: people, nothing, or always present?", "Was attention a problem since early school?", "Sleep: less need for sleep, or poor sleep and tired?"]),
      role(["A mood and sleep diary for four weeks often answers it", "Get school reports for ADHD and family history for bipolar"]),
    ],
    example: {
      title: "Three restless young adults",
      lines: ["Neha has four-day spells of little sleep and big plans, then weeks of depression: bipolar II", "Ritika's mood flips within an hour after a fight with a friend: borderline pattern", "Varun has been restless and disorganised every day since class 2: ADHD", "Same complaint, different time pattern"],
    },
  },
  "compare-grief": {
    more: [
      ask(["When did the death happen? How was the person before?", "Do the pain and yearning come in waves with reminders?", "Do you feel worthless, or only that you miss them?", "Any wish to join the person who died? Any plan?", "Are rituals and community support still around?"]),
      role(["Allow the grief; do not rush to label it", "Watch for depression, suicide risk and prolonged grief (beyond a year in adults by DSM, six months by ICD-11)", "Respect mourning practices such as the thirteenth-day rites and annual remembrance"]),
    ],
    example: {
      title: "Lakshmi, 60, after her husband's death",
      lines: ["Four months after his death she cries when she sees his chair, but enjoys her grandchildren", "Self-worth intact; sleep a little poor", "This is grief, not a disorder", "Review if she stops eating, feels worthless, or still cannot function after a year"],
    },
  },
  "compare-ocd-ocpd-gad": {
    more: [
      ask(["Does the thought feel unwanted and silly, or right and sensible to you?", "Is there a ritual that settles it?", "Is the worry about everyday matters, like money and health?", "Do others complain that you are too rigid or controlling?"]),
      role(["Y-BOCS for OCD, GAD-7 for worry", "OCPD rarely comes for help itself; family often brings the complaint"]),
    ],
    example: {
      title: "Three careful people",
      lines: ["Ajay checks the gas knob 20 times and hates the thought: OCD", "Mrs Shah rewrites the family budget daily and thinks others are careless: OCPD", "Karan worries all day about job, health and parents without a ritual: GAD"],
    },
  },
  "compare-somatic": {
    more: [
      ask(["What do you think is causing this?", "How many doctors and tests so far?", "What happens at home and work when the symptom is bad?", "Is there any legal case, insurance or leave linked to it?", "Any stress just before it started?"]),
      role(["Validate that the symptom is real for the person", "Agree on one main doctor and fewer tests", "Work on stress, avoidance and the meaning of symptoms"]),
    ],
    example: {
      title: "Weak legs after a quarrel",
      lines: ["Reena, 23, could not walk after a family quarrel; neurological tests are normal", "Hoover sign positive; she is not faking and wants to walk", "Fits functional neurological disorder", "Plan: explain the diagnosis kindly, physiotherapy and psychological work together"],
    },
  },
  "compare-personality-clusters": {
    more: [
      ask(["Is this how the person has been since late teens, in most settings?", "Is it present when well, not only during an illness?", "Who suffers: the person, or those around them?"]),
      role(["Collateral from family is essential", "Avoid the label in a single meeting or during an acute episode", "Use structured interviews such as SCID-5-PD where trained"]),
    ],
    example: {
      title: "Not every difficult patient has a personality disorder",
      lines: ["A man irritable during a manic episode is not antisocial", "A woman avoidant only since a traumatic event may have PTSD", "Look for a lifelong, wide pattern before naming a cluster"],
    },
  },
  "diff-low-mood": {
    more: [
      ask(["Any thyroid, anaemia, diabetes, recent infection?", "New medicines: steroids, beta blockers, hormonal pills, isotretinoin?", "Alcohol, cannabis, sleeping pills?", "Past highs, even short ones?", "Recent loss, or long-standing low since teen years?"]),
      flags(["Suicidal thoughts with a plan", "Psychotic features", "Low mood with new neurological signs"]),
    ],
    example: {
      title: "Not always depression",
      lines: ["Sunita, 30, tired and low since her baby was born, pale, short of breath", "Haemoglobin is low; mood improves as anaemia is treated", "Screen medical causes before calling it depression, and recheck mood after"],
    },
  },
  "diff-first-psychosis": {
    more: [
      ask(["Any fever, headache, fits, confusion?", "Cannabis, alcohol, stimulants, steroids?", "Recent childbirth?", "Mood: elated or very low?", "When did it start, and has it fully gone between spells?"]),
      flags(["Confusion or poor attention (delirium)", "Fever with stiffness", "New headache or focal signs", "First psychosis after age 40"]),
    ],
    example: {
      title: "Ganja and voices",
      lines: ["Vikram, 19, hears voices after daily ganja use for two months", "Voices fade within three weeks of stopping", "Fits substance-induced psychosis; keep watch, as some go on to a primary illness"],
    },
  },
  "pharm-antipsychotic-movement": {
    more: [
      family(["Neck twisting or eyes rolling up after a new tablet is a side effect: go back to the doctor the same day", "Restlessness and pacing can be the medicine, not the illness getting worse", "Fever with stiffness and confusion: go to emergency"]),
      role(["Notice restlessness in sessions and report it; it is often mistaken for anxiety", "Akathisia raises suicide risk: ask about it", "Do not advise changing or stopping medicines; raise it with the psychiatrist"]),
    ],
    example: {
      title: "The pacing patient",
      lines: ["Deepak, 25, started haloperidol a week ago and now cannot sit through the session", "He says 'my legs want to move'; he looks anxious and is pacing", "This sounds like akathisia; tell the psychiatrist today rather than calling it anxiety"],
    },
  },
  "pharm-lithium": {
    more: [
      family(["Drink enough water, especially in summer, during fever or vomiting", "Do not start painkillers such as ibuprofen without asking the doctor", "Vomiting, diarrhoea, coarse tremor or confusion: see a doctor the same day and ask before taking the next dose", "Blood levels and kidney and thyroid tests are part of the treatment"]),
      role(["Ask about hand tremor, thirst and urine in reviews", "Check adherence kindly: missed doses and sudden stopping raise relapse risk", "Talk about pregnancy plans and refer to the psychiatrist"]),
    ],
    example: {
      title: "A hot week in May",
      lines: ["Hemant, on lithium, had diarrhoea for two days and now has a coarse tremor and is unsteady", "Heat and fluid loss push the level up", "Possible toxicity: urgent medical review today, level checked"],
    },
  },
  "pharm-antidepressants": {
    more: [
      family(["Side effects often come before benefit; most settle in one to two weeks", "Benefit builds over two to six weeks", "Do not stop when feeling better; the doctor will reduce slowly", "Report any restlessness, new suicidal thoughts or a sudden high mood"]),
      role(["Watch for switching to a high mood, especially with a bipolar family history", "Ask about sexual side effects; people rarely raise them first", "Encourage adherence and discuss worries with the psychiatrist"]),
    ],
    example: {
      title: "'The tablets made it worse'",
      lines: ["Pooja, 20, feels jittery three days after starting an SSRI and wants to stop", "Explain early side effects and that benefit comes later", "Ask about suicidal thoughts; tell the psychiatrist about the jitteriness"],
    },
  },
  "pharm-clozapine": {
    more: [
      family(["Blood tests are a must; skipping them can be dangerous", "Fever, sore throat or mouth ulcers: get a blood count the same day", "Constipation is serious on clozapine: report it", "Drooling at night is common; use a towel on the pillow and tell the doctor"]),
      role(["Ask about constipation, chest pain, breathlessness and fits", "Note change in smoking: stopping smoking raises clozapine levels"]),
    ],
    example: {
      title: "The sore throat",
      lines: ["Ravi on clozapine has a fever and sore throat", "This can mean a low white cell count", "Send him for a blood count today and tell the psychiatrist"],
    },
  },
  "pharm-mood-stabilisers": {
    more: [
      family(["Valproate can harm an unborn baby: discuss contraception and plans with the doctor", "With lamotrigine, any new rash early on needs a doctor at once", "Do not double up missed doses"]),
      role(["Ask young women about pregnancy plans and contraception, and raise it with the psychiatrist", "Watch for rash, confusion, unsteadiness or sedation"]),
    ],
    example: {
      title: "Planning a wedding",
      lines: ["Kavita, 24, on valproate, mentions her wedding is next month", "This needs a talk with the psychiatrist about pregnancy and a possible switch", "Note it and arrange the review; do not advise stopping"],
    },
  },
  "pharm-alcohol-withdrawal": {
    more: [
      family(["Never stop heavy drinking suddenly at home without a doctor's plan", "Shakes, sweating, fits or confusion after stopping are emergencies", "Thiamine is given to protect the brain"]),
      role(["Ask the time of the last drink in every assessment", "Use the detox period to build motivation", "Plan relapse prevention before discharge"]),
    ],
    example: {
      title: "Day three after the last drink",
      lines: ["Mahesh stopped drinking two days ago; now confused, sweating, seeing insects", "Fits delirium tremens: medical emergency", "Call the doctor now; psychology work waits until he is clear"],
    },
  },
  "assess-mse": {
    more: [
      {
        title: "Phrase bank",
        pairs: [
          { label: "Appearance", value: "Thin young man, unkempt hair, wearing a soiled shirt, poor eye contact" },
          { label: "Speech", value: "Normal rate and volume, relevant and coherent, reaction time increased" },
          { label: "Mood", value: "In his words: 'man udaas rehta hai'; affect sad, restricted, congruent" },
          { label: "Thought", value: "Ideas of worthlessness; passive death wishes, no plan; no delusions elicited" },
          { label: "Perception", value: "Denies hallucinations; not seen responding to unseen stimuli" },
          { label: "Cognition", value: "Conscious, oriented to time, place and person; attention and recall intact" },
          { label: "Insight", value: "Grade 3: aware of being unwell, attributes it to stress; judgement intact" },
        ],
      },
    ],
    example: {
      title: "Turning observation into an MSE line",
      lines: ["You see: she keeps glancing at the corner and whispering", "Write: 'appears to be responding to unseen stimuli'", "You hear: 'everyone at work is against me, they put cameras in my room'", "Write: 'persecutory delusions, firmly held, not shared by her culture'"],
    },
  },
  "assess-scales": {
    more: [ask(["Choose the scale for the question you need answered", "Check the version and the language: use a validated translation if available", "Explain the scale in plain words and the time frame it asks about", "Score it, and see what the number means for this person", "Repeat it later to see change"])],
    example: {
      title: "Using the PHQ-9 well",
      lines: ["Score 18 at first visit, 9 after six weeks of therapy", "That is a real improvement, but not remission", "Item 9 was positive at first: always follow it with a direct risk talk"],
    },
  },
  "assess-suicide-risk": {
    more: [
      {
        title: "Question ladder",
        points: [
          "Do you feel life is not worth living?",
          "Have you thought of ending your life?",
          "Have you thought of how you would do it?",
          "Do you have access to that method?",
          "Have you made any preparations or attempts?",
          "What has stopped you so far?",
        ],
        steps: true,
      },
      flags(["A clear plan with means available", "A recent attempt", "Hopelessness with alcohol use", "Command voices to self-harm", "Sudden calm after severe distress"]),
    ],
    example: {
      title: "A safety plan in five lines",
      lines: ["Warning signs: not sleeping, staying in my room", "Calm me: walk with my sister, call my friend", "Remove: pesticide moved to the neighbour's shed", "Call: brother, Tele MANAS 14416, 112", "Next visit: Thursday"],
    },
  },
  "assess-iq-personality": {
    more: [role(["Use a test standardised for the person's language and setting", "Report scores with what they mean for daily life", "Never give IQ as the only finding: add adaptive behaviour"])],
    example: {
      title: "IQ plus daily life",
      lines: ["A 10-year-old scores in the borderline range on MISIC", "He manages school uniform, money and buses on his own", "Report the strengths and needs, not only the number"],
    },
  },
  "therapy-cbt": {
    more: [ask(["What went through your mind just then?", "What did that make you feel, and how strong?", "What did you do next?", "What is the evidence for and against that thought?", "What would you tell a friend who thought that?"])],
    example: {
      title: "A five-column thought record",
      lines: ["Situation: boss did not reply to my message", "Thought: 'He thinks I am useless' (belief 80 out of 100)", "Feeling: anxious 70, sad 50", "Evidence: he praised my report last week; he is busy", "Balanced thought: 'He is busy; I will check tomorrow' (belief in old thought now 30)"],
    },
  },
  "therapy-exposure": {
    more: [ask(["What do you fear will happen?", "What do you do to stop it happening or to feel safe?", "Rate each situation from 0 to 100 for fear", "Which step feels hard but possible this week?"])],
    example: {
      title: "A short hierarchy for contamination fear",
      lines: ["Touch a clean college bench (fear 30)", "Touch a door handle and eat a biscuit without washing (50)", "Touch the shoe rack and then the bed (70)", "Use the public toilet and wash only once (90)", "Stay with the fear until it falls, without washing"],
    },
  },
  "therapy-dbt": {
    more: [
      {
        title: "Skills at a glance",
        pairs: [
          { label: "TIPP", value: "Cold water on the face, intense exercise, paced breathing, paired muscle relaxation" },
          { label: "STOP", value: "Stop, take a step back, observe, proceed mindfully" },
          { label: "DEAR MAN", value: "Describe, express, assert, reinforce; stay mindful, appear confident, negotiate" },
          { label: "Opposite action", value: "Do the opposite of what the emotion urges when the urge does not fit the facts" },
        ],
      },
    ],
    example: {
      title: "A chain analysis",
      lines: ["Trigger: friend did not reply", "Thought: 'Nobody cares'", "Feeling: empty, angry", "Urge: to cut", "New skill tried: cold water and calling her sister", "Outcome: urge fell from 90 to 40"],
    },
  },
  "therapy-mi": {
    more: [
      {
        title: "Lines to borrow",
        pairs: [
          { label: "Open question", value: "What worries you most about your drinking?" },
          { label: "Reflection", value: "You enjoy the evenings with friends, and you are tired of the fights at home." },
          { label: "Scaling", value: "On a scale of 0 to 10, how important is it for you to cut down?" },
          { label: "Drawing out change talk", value: "Why a 4 and not a 1?" },
        ],
      },
    ],
    example: {
      title: "Responding to sustain talk",
      lines: ["Client: 'Everyone drinks, I'm not an alcoholic'", "Avoid: arguing that he is", "Try: 'You don't see yourself as someone with a problem, and your wife is worried'", "This keeps the talk open"],
    },
  },
  "theory-defences": {
    more: [role(["Name defences gently, in plain words", "Mature defences are strengths to support", "Primitive defences under stress do not mean a personality disorder"])],
    example: {
      title: "Spotting a defence",
      lines: ["A man describes his father's death in a flat, matter-of-fact voice: possible isolation of affect", "A student angry with her mother picks a fight with her sister: displacement", "A doctor with chest pain says it is 'just gas': denial"],
    },
  },
  "theory-development": {
    more: [role(["Use stages to ask good questions, not to label a child", "Check milestones against local norms"])],
    example: {
      title: "A teenager in the clinic",
      lines: ["A 15-year-old asks 'who am I?' and argues with parents", "Erikson: identity versus role confusion", "Piaget: formal operations, can argue in the abstract", "Normal development, not illness"],
    },
  },
  "theory-learning": {
    more: [role(["Use reinforcement charts with parents", "Phobias can be learned and unlearned", "Attachment history helps understand relationships in therapy"])],
    example: {
      title: "A star chart that works",
      lines: ["Goal: homework done before TV", "Reward right away: a star, five stars for a park visit", "Praise effort, not only success", "Fade the reward slowly once the habit forms"],
    },
  },
};
