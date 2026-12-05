import type { PharmPoint, Source } from "../types";

/**
 * Medicine reference points, part 2: benzodiazepines, ADHD medicines,
 * dementia medicines, opioid substitution, sleep medicines and ECT.
 * Psychologists do not prescribe: each note says what to know, what to watch
 * for and what to raise with the doctor. Doses are left to the prescriber.
 */
const SRC: Source = { basis: ["NICE", "Textbook", "MHCA 2017"], checkedBy: "Quick Notes builder, against named sources", checkedOn: "2026-12-05", clinician: "pending" };
const watch = (points: string[]) => ({ title: "Watch for, and raise with the doctor", points });

export const PHARM_B: PharmPoint[] = [
  {
    id: "pharm-benzodiazepines",
    type: "pharm",
    title: "Benzodiazepines: short-term use, dependence and safe stopping",
    aka: ["Benzos", "Lorazepam", "Clonazepam", "Alprazolam", "Diazepam", "Chlordiazepoxide", "Nerve tablets", "Sleeping pills"],
    topic: "medicines",
    oneLine: "They calm fast, but tolerance and dependence build within weeks: use short term, never mix with alcohol, never stop suddenly after long use.",
    facts: [
      { label: "Usual limit", value: "No more than about 2 to 4 weeks, including the taper, for anxiety or sleep" },
      { label: "Psychologist's role", value: "Notice misuse and side effects, support CBT, raise concerns; never change the dose" },
    ],
    tables: [
      {
        title: "Common ones",
        table: {
          head: ["Medicine", "Acts for", "Often used for"],
          rows: [
            ["Lorazepam", "Short to medium", "Acute agitation, catatonia; safer when the liver is weak or in older adults"],
            ["Alprazolam", "Short, fast", "Panic; strong dependence and hard to stop"],
            ["Clonazepam", "Long", "Panic, some seizure types"],
            ["Diazepam", "Long", "Withdrawal, muscle spasm; often used for slow tapering"],
            ["Chlordiazepoxide", "Long", "Planned alcohol withdrawal"],
          ],
        },
      },
      {
        title: "Stopping after long use",
        table: {
          head: ["What can happen", "Why it matters"],
          rows: [
            ["Anxiety and poor sleep come back, often worse", "People think the illness has returned and restart"],
            ["Shaking, sweating, sensitivity to light and sound", "Withdrawal, not a new illness"],
            ["Fits or confusion if a high dose stops suddenly", "Medical danger: the doctor plans a slow taper"],
          ],
        },
      },
    ],
    monitoring: ["The doctor reviews the need at every visit", "A taper after long use goes slowly, over weeks to months", "Older adults: falls, confusion and memory problems"],
    interactions: ["Alcohol, opioids and other sedatives: breathing can slow dangerously", "Some medicines raise benzodiazepine levels; the doctor checks"],
    emergencies: [{ name: "Overdose with alcohol or opioids", signs: "Very drowsy, slow breathing, cannot be woken", firstStep: "Call 112 and the doctor now" }],
    points: [
      { title: "In India", points: ["Often bought without a prescription from chemists", "Alprazolam misuse is common; ask about it by name"] },
    ],
    more: [
      watch(["Taking more than prescribed, early refills, or tablets from several doctors or chemists", "Daytime drowsiness, memory lapses, falls", "Mixing with alcohol", "A wish to stop suddenly: advise against it and link to the doctor", "Driving or machine work while drowsy"]),
    ],
    example: {
      title: "Mrs Shah, 63, alprazolam for six years",
      lines: [
        "Started for poor sleep after her husband's surgery; still takes it nightly, sometimes two",
        "Had a fall in the bathroom at night last month; forgets recent talks",
        "The psychologist does not advise any change, and tells the prescriber about the fall and memory",
        "The doctor plans a slow taper; the psychologist starts CBT for insomnia alongside",
        "Three months later she sleeps a little less but feels clearer, with no more falls",
      ],
    },
    links: { moduleId: "medicine-profiles", summaryId: "anxiety", related: ["pharm-alcohol-withdrawal", "therapy-sleep", "criteria-panic", "pharm-sleep"], medicines: ["lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide"], practice: ["medicines"] },
    source: SRC,
    keywords: ["benzodiazepine", "dependence", "taper", "withdrawal", "alprazolam", "falls", "sedative"],
  },
  {
    id: "pharm-adhd",
    type: "pharm",
    title: "ADHD medicines: stimulants and non-stimulants",
    aka: ["Methylphenidate", "Atomoxetine", "Stimulants", "Clonidine", "Guanfacine", "ADHD tablets"],
    topic: "medicines",
    oneLine: "Stimulants work within an hour and help most; atomoxetine takes weeks; growth, sleep, appetite, pulse and blood pressure are watched.",
    facts: [
      { label: "Children", value: "Medicine is considered from age 5 (most medicines are licensed from 6) when ADHD still harms daily life after school and home changes" },
      { label: "Adults", value: "Medicine is offered when ADHD still harms daily life after changes at work and home; support continues" },
    ],
    tables: [
      {
        title: "Main medicines",
        table: {
          head: ["Medicine", "How it works in time", "Common effects", "Watch"],
          rows: [
            ["Methylphenidate, short-acting", "Within an hour, lasts about 4 hours", "Less appetite, poor sleep, headache, stomach ache", "Pulse and BP, growth, tics, mood"],
            ["Methylphenidate, long-acting", "Lasts about 8 to 12 hours", "Same; evening sleep trouble if taken late", "Same"],
            ["Atomoxetine", "Builds over several weeks", "Nausea, sleepiness, less appetite", "Rare liver harm; new suicidal thoughts in young people"],
            ["Clonidine or guanfacine", "Builds over weeks", "Sleepiness, low BP, dizziness", "Do not stop suddenly: BP can rise"],
          ],
        },
      },
    ],
    monitoring: ["Height and weight on a growth chart at regular visits", "Pulse and blood pressure before starting and after dose changes", "Heart history first: fainting with exercise, a family history of sudden death", "Rating forms from parents and teachers before and after"],
    interactions: ["Atomoxetine levels rise with fluoxetine or paroxetine", "Stimulants or atomoxetine are not combined with MAOI antidepressants, or started within 2 weeks of one"],
    emergencies: [{ name: "Chest pain, fainting, or new psychosis or mania", signs: "On a stimulant or atomoxetine", firstStep: "Chest pain or fainting: call 112. If not, doctor today" }],
    points: [
      { title: "What medicine does not replace", points: ["Parent training and classroom plans continue", "Learning disorders need their own help", "ADHD is not a listed disability under the RPwD Act on its own"] },
    ],
    more: [
      watch(["Lunch untouched, weight falling, sleeping very late", "New tics, low mood, irritability as the dose wears off", "Tablets shared or sold, especially by students before exams", "Teacher and parent reports that do not match"]),
    ],
    example: {
      title: "Arjun, 8, six weeks on methylphenidate",
      lines: [
        "Teacher's rating of inattention has fallen by half; he finishes classwork now",
        "His mother says lunch comes home untouched and he is awake till 11 pm",
        "The psychologist plots his weight: down 1 kg in six weeks",
        "She writes this to the prescribing doctor with the rating forms, and changes nothing herself",
        "The doctor adjusts the timing; the psychologist adds a wind-down routine and a bigger breakfast plan",
      ],
    },
    links: { moduleId: "child", summaryId: "child", related: ["criteria-adhd", "therapy-parent-training", "assess-child"], medicines: ["methylphenidate", "atomoxetine"], practice: ["medicines"] },
    source: SRC,
    keywords: ["adhd medicine", "methylphenidate", "atomoxetine", "stimulant", "growth", "appetite", "clonidine", "guanfacine"],
  },
  {
    id: "pharm-dementia",
    type: "pharm",
    title: "Dementia medicines and calming medicines in dementia",
    aka: ["Donepezil", "Rivastigmine", "Galantamine", "Memantine", "Cholinesterase inhibitors", "Antipsychotics in dementia"],
    topic: "medicines",
    oneLine: "They ease symptoms for a time but do not stop the disease; antipsychotics for agitation carry serious risks and come last.",
    tables: [
      {
        title: "The two groups",
        table: {
          head: ["Group", "Medicines", "Used in", "Common effects"],
          rows: [
            ["Cholinesterase inhibitors", "Donepezil, rivastigmine (tablet or patch), galantamine", "Mild to moderate Alzheimer's; donepezil or rivastigmine also in Lewy body and Parkinson's dementia", "Nausea, diarrhoea, poor appetite, slow pulse, vivid dreams"],
            ["NMDA blocker", "Memantine", "Moderate to severe Alzheimer's, alone or added", "Dizziness, headache, constipation, sleepiness"],
          ],
        },
      },
      {
        title: "Agitation: the order of steps",
        table: {
          head: ["Step", "What"],
          rows: [
            ["First", "Look for pain, infection, constipation, hunger, noise, a new place"],
            ["Then", "Routine, calm talk, activity, carer support"],
            ["Only if severe risk or distress", "An antipsychotic at a low dose, for a short time, reviewed often, by the doctor"],
            ["Why last", "Raised risk of stroke and death in dementia; Lewy body dementia can react severely"],
          ],
        },
      },
    ],
    monitoring: ["Pulse: slow heart rate and fainting on cholinesterase inhibitors", "Weight and appetite", "Benefit judged on memory, daily life and behaviour, with the carer's view"],
    interactions: ["Medicines with strong anticholinergic effects (some bladder tablets, older antihistamines, amitriptyline) worsen thinking", "Several sedatives together raise falls and confusion"],
    emergencies: [{ name: "Fainting or a very slow pulse", signs: "Dizzy spells, falls, blackouts", firstStep: "Tell the doctor the same day" }],
    points: [
      { title: "The psychologist's part", points: ["Baseline and repeat thinking screens to judge change", "ABC charts for behaviour before any calming medicine", "Explain to families what the medicines can and cannot do"] },
    ],
    more: [
      watch(["Falls, fainting, dizzy spells", "Weight loss or vomiting", "Sudden worse confusion: think delirium, a doctor now", "New sleepiness or stiffness on an antipsychotic"]),
    ],
    example: {
      title: "Mr Pillai, 78, on donepezil",
      lines: [
        "Alzheimer's disease, Thrissur; donepezil started three months ago",
        "His son reports two dizzy spells and a fall in the bathroom",
        "The psychologist notes it at the memory review and tells the doctor the same day",
        "The doctor finds a slow pulse and changes the treatment",
        "No more falls; the psychologist repeats the thinking screen at six months",
      ],
    },
    links: { moduleId: "neurocognitive", summaryId: "dementia", related: ["criteria-ncd", "therapy-caregiver-dementia", "criteria-delirium"], medicines: ["donepezil", "memantine", "quetiapine", "risperidone"], practice: ["medicines"] },
    source: SRC,
    keywords: ["donepezil", "rivastigmine", "galantamine", "memantine", "dementia", "agitation", "antipsychotic risk", "slow pulse"],
  },
  {
    id: "pharm-opioid-substitution",
    type: "pharm",
    title: "Opioid substitution treatment: buprenorphine, methadone and naltrexone",
    aka: ["OST", "Buprenorphine", "Methadone", "Naltrexone", "Naloxone", "Substitution therapy"],
    topic: "substance",
    oneLine: "A long-acting opioid taken daily replaces street opioids and cuts craving, injecting and overdose deaths; it is treatment, not addiction.",
    facts: [
      { label: "Aim", value: "Stability: no withdrawal, less craving, no injecting, back to work and family" },
      { label: "Psychologist's role", value: "MI, relapse prevention, family work; never change or stop a dose" },
    ],
    tables: [
      {
        title: "The medicines",
        table: {
          head: ["Medicine", "What it is", "Know"],
          rows: [
            ["Buprenorphine", "Partial opioid, under the tongue", "Safer in overdose; started only once withdrawal has begun, or withdrawal can be set off"],
            ["Buprenorphine with naloxone", "The same, combined", "Discourages injecting the tablet"],
            ["Methadone", "Full opioid, as a liquid", "More overdose risk, highest in the first weeks; can affect heart rhythm"],
            ["Naltrexone", "Opioid blocker", "Only after full withdrawal; if stopped, tolerance is gone and overdose risk is high"],
            ["Naloxone", "Reverses an overdose", "Short acting: the person needs care even after waking"],
          ],
        },
      },
    ],
    monitoring: ["Daily supervised doses at first; take-home doses later, as the centre allows", "Urine tests and regular reviews", "HIV, hepatitis B and C tests; vaccination for hepatitis B"],
    interactions: ["Alcohol, benzodiazepines and other sedatives with opioids: the main cause of overdose deaths", "Some medicines change methadone levels; the doctor checks"],
    emergencies: [{ name: "Overdose", signs: "Pinpoint pupils, slow or no breathing, cannot be woken", firstStep: "Call 112; naloxone if available; start rescue breathing if trained" }],
    points: [
      { title: "In India", points: ["OST centres and government drug treatment clinics give it free in many districts", "Buprenorphine is the most used; methadone is offered at some centres", "Controlled medicines: methadone only at licensed centres, buprenorphine only on a doctor's prescription"] },
    ],
    more: [
      watch(["Drowsy or slurred speech at sessions", "Missed doses or using on top", "Selling or giving away doses", "Low mood, suicidal thoughts", "Pregnancy: needs the doctor's plan, not stopping"]),
    ],
    example: {
      title: "Gurpreet, 26, three months on buprenorphine",
      lines: [
        "Has stopped injecting; urine tests clear of heroin for six weeks",
        "Says he took two sleeping tablets with a drink at a wedding to 'feel something'",
        "The psychologist explains why this mix can stop breathing, and tells the centre's doctor",
        "Session plan: high-risk situations such as weddings, refusal skills, his mother as support",
        "The dose stays the doctor's call; therapy continues weekly",
      ],
    },
    links: { moduleId: "substance", summaryId: "substance", related: ["criteria-oud", "therapy-mi", "assess-history-substance"], medicines: ["buprenorphine", "naltrexone"], practice: ["medicines"] },
    source: SRC,
    keywords: ["ost", "buprenorphine", "methadone", "naltrexone", "naloxone", "overdose", "harm reduction", "opioid"],
  },
  {
    id: "pharm-sleep",
    type: "pharm",
    title: "Sleep medicines: what they do and the risks",
    aka: ["Sleeping pills", "Hypnotics", "Zolpidem", "Zopiclone", "Z-drugs", "Melatonin", "Trazodone for sleep"],
    topic: "medicines",
    oneLine: "Therapy for insomnia comes first; tablets help for short spells, and long use brings tolerance, falls and next-day drowsiness.",
    facts: [{ label: "First line for long-term insomnia", value: "CBT for insomnia, not tablets" }],
    tables: [
      {
        title: "Groups the doctor may use",
        table: {
          head: ["Group", "Examples", "Know"],
          rows: [
            ["Z-drugs", "Zolpidem, zopiclone", "Short-term use; can cause sleepwalking, sleep eating or sleep driving"],
            ["Benzodiazepines", "Lorazepam, clonazepam", "Short-term; dependence and falls"],
            ["Melatonin", "Prolonged-release melatonin", "Mild effect; used in older adults and some children with developmental conditions"],
            ["Sedating antidepressants", "Trazodone, mirtazapine", "When depression is also present; weight gain with mirtazapine"],
            ["Sedating antihistamines", "Bought over the counter", "Next-day drowsiness; confusion in older adults"],
          ],
        },
      },
    ],
    monitoring: ["The lowest dose for the shortest time, with a review date", "Next-day drowsiness, especially before driving", "Falls and confusion in older adults"],
    interactions: ["Alcohol and other sedatives deepen sedation and slow breathing"],
    emergencies: [{ name: "Complex sleep behaviour", signs: "Walking, eating or driving while not awake, with no memory of it", firstStep: "Tell the prescribing doctor today" }],
    points: [
      { title: "The psychologist's part", points: ["Sleep diary and CBT for insomnia", "Support a doctor-led taper with sleep skills", "Screen for depression, anxiety, alcohol and sleep apnoea signs"] },
    ],
    more: [
      watch(["Taking more than prescribed, or nightly for months", "Memory gaps at night", "Falls or drowsiness at work", "Tablets bought without a prescription"]),
    ],
    example: {
      title: "Mrs Rao, 70, zolpidem for three years",
      lines: [
        "Takes zolpidem nightly; fell on the way to the bathroom last week",
        "Her daughter found her in the kitchen at night eating, with no memory of it next day",
        "The psychologist tells the prescribing doctor the same day and changes nothing herself",
        "The doctor plans to stop the tablet with a slow taper",
        "CBT for insomnia begins; by eight weeks she sleeps about six hours without the tablet",
      ],
    },
    links: { moduleId: "medicine-profiles", summaryId: "dsm-elimination-sleep", related: ["therapy-sleep", "criteria-insomnia", "pharm-benzodiazepines"], medicines: ["zolpidem", "melatonin", "trazodone", "mirtazapine"], practice: ["medicines"] },
    source: SRC,
    keywords: ["sleeping pill", "hypnotic", "zolpidem", "zopiclone", "melatonin", "falls", "sleep driving", "insomnia"],
  },
  {
    id: "pharm-ect",
    type: "pharm",
    title: "ECT: when it is used, consent and memory",
    aka: ["Electroconvulsive therapy", "ECT", "Modified ECT", "Shock treatment"],
    topic: "medicines",
    oneLine: "A controlled seizure under anaesthesia and muscle relaxant; fast in severe depression and catatonia, with short-term memory effects.",
    facts: [
      { label: "Course", value: "Usually 2 or 3 sessions a week; often about 6 to 12 in all" },
      { label: "Law in India", value: "Only modified ECT; for minors, only with guardian consent and the Review Board's prior permission" },
    ],
    tables: [
      {
        title: "When ECT is considered",
        table: {
          head: ["Situation", "Why"],
          rows: [
            ["Severe depression, especially with psychotic features", "Works faster than medicines"],
            ["Not eating or drinking, or very high suicide risk", "Life is at risk now"],
            ["Catatonia not responding to lorazepam", "Often works when medicines have not"],
            ["Severe mania not responding to treatment", "A second-line option"],
            ["Some severe illness in pregnancy", "May be safer than some medicines; specialist decision"],
          ],
        },
      },
      {
        title: "Side effects",
        table: {
          head: ["Effect", "When", "Usually"],
          rows: [
            ["Headache, muscle ache, nausea", "Hours after a session", "Passes the same day"],
            ["Confusion", "Just after waking", "Clears within hours"],
            ["Memory for events around the course", "During and after the course", "Improves over weeks to months; some gaps can last"],
            ["Anaesthetic risks", "During the session", "Low; checked before the course"],
          ],
        },
      },
    ],
    monitoring: ["Orientation and memory after sessions", "Mood ratings through the course", "A plan to prevent relapse afterwards: medicine and therapy"],
    emergencies: [{ name: "Long confusion after a session", signs: "Not oriented hours later, agitated, drowsy", firstStep: "Tell the treating team the same day" }],
    points: [
      { title: "Consent", points: ["Informed consent from the person with capacity; it can be withdrawn at any time", "Explain benefits, side effects, memory effects and other choices", "Advance directives and the nominated representative matter when capacity is lost"] },
    ],
    more: [
      { title: "The psychologist's part", points: ["Baseline and repeat thinking screens", "Mood ratings to track response", "Answer fears about 'shock' in plain words", "Relapse prevention therapy after the course"] },
    ],
    example: {
      title: "Mrs Thomas, 66, not eating",
      lines: [
        "Severe depression with beliefs that she has ruined her family; no food or water for two days",
        "The psychiatrist advises ECT; the team explains it in Malayalam, and her consent is taken",
        "The psychologist records a baseline thinking screen and HAM-D",
        "After eight sessions she eats, talks and the HAM-D has fallen by more than half",
        "She has gaps for the hospital weeks; her thinking screen is back to baseline at one month",
      ],
    },
    links: { moduleId: "depression", summaryId: "depression", related: ["criteria-mdd", "assess-law-mhca", "assess-hamd"], practice: ["medicines"] },
    source: SRC,
    keywords: ["ect", "electroconvulsive", "modified ect", "catatonia", "memory", "consent", "anaesthesia"],
  },
];
