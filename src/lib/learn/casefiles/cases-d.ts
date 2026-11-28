/**
 * Case files, set D: substances, personality, sleep, delusional jealousy and
 * adult ADHD. Original teaching cases; names, places and details are
 * invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_D: CaseFile[] = [
  {
    id: "cf-16",
    title: "The missing money",
    patient: "Mr Gagandeep Sandhu, 24, BA dropout",
    setting: "De-addiction OPD, civil hospital, Bathinda",
    topic: "substance",
    level: 3,
    opening: [
      "Brought by his mother and uncle: 'He has become lazy and sad. Money is going from the house.'",
      "Gagandeep: 'I am just depressed. Give me a tablet for sleep, that is all.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Talk with his mother", from: "Psychology intern", key: true, lines: [
        "'Ten thousand rupees and my gold earrings are gone this year. He says he lent money to friends.'",
        "'He locks himself in the bathroom for a long time. Once I found a burnt spoon and silver foil.'",
        "'When he does not go out for a day, he sweats, yawns, his nose runs and he cannot sit still.'",
      ] },
      { id: "nurse", kind: "nurse", title: "OPD nurse notes", from: "OPD nurse", lines: [
        "Pulse 104, sweating, yawning repeatedly, pupils dilated, goosebumps on the forearms.",
        "Old marks on the left forearm along a vein.",
      ] },
      { id: "lab", kind: "lab", title: "Urine drug screen", from: "Laboratory", key: true, lines: [
        "Positive for opiates and morphine. Negative for benzodiazepines, amphetamines and cannabis.",
        "Hepatitis C antibody: positive. HIV test: negative, counselling done.",
      ] },
      { id: "int", kind: "interview", title: "Interview, alone", from: "Psychology intern", lines: [
        "After reassurance about confidentiality: 'Chitta. First smoking on foil with friends, now injecting for a year. I need it in the morning or my body breaks.'",
        "Has tried to stop three times; restarted within days 'because of the pain'.",
        "Low mood since the habit grew; no thoughts of suicide; once overdosed and a friend 'woke' him with cold water.",
      ] },
      { id: "work", kind: "work", title: "Letter from his old college", from: "Principal", lines: [
        "'Attendance fell sharply in the second year. He was found sleeping in class with pinpoint pupils.'",
      ] },
      { id: "rx", kind: "rx", title: "Slips from a private clinic", from: "Last six months", lines: [
        "'Tab. alprazolam 0.5 mg twice daily. Tab. tramadol 50 mg for body pain.' Bought repeatedly from the chemist.",
      ] },
      { id: "scale", kind: "scale", title: "Depression and withdrawal ratings", from: "Psychology intern", lines: [
        "Depression scale: moderate. Opioid withdrawal scale today: moderate.",
      ] },
      { id: "old", kind: "old-notes", title: "School report, Class 10", from: "Mother's file", lines: [
        "'Good at kabaddi. Average studies. Regular.'",
      ] },
    ],
    options: [
      { id: "oud", label: "Opioid use disorder with withdrawal now", why: "Right. Daily heroin use moving from smoking to injecting, craving, failed attempts to stop, money taken, a past overdose, withdrawal signs (sweating, yawning, runny nose, dilated pupils, goosebumps) and a positive screen fit opioid use disorder, currently in withdrawal." },
      { id: "mdd", label: "Major depressive disorder with poor sleep", why: "He is low, but the mood followed the habit, and the physical signs, the screen and his own account point to opioids as the main problem. Mood is reassessed after stabilisation." },
      { id: "benz", label: "Sedative use disorder from alprazolam", why: "Alprazolam is a risk, especially with opioids, but the screen is negative for benzodiazepines and the withdrawal picture is opioid." },
      { id: "can", label: "Cannabis use disorder with low motivation", why: "The cannabis screen is negative and there is no history of daily cannabis; 'chitta' is heroin." },
      { id: "asp", label: "Antisocial personality with stealing", why: "Taking money to buy drugs is common in dependence. Antisocial personality needs a pattern from before 15 across life; his school record was regular." },
    ],
    answer: "oud",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Sweating, yawning, runny nose and restlessness after a day without going out", why: "A typical opioid withdrawal picture described by his mother." },
      { id: "c2", doc: "lab", ok: true, text: "Urine positive for opiates and morphine", why: "Objective evidence of recent heroin or morphine use." },
      { id: "c3", doc: "int", ok: true, text: "Needs it in the morning; three failed attempts to stop", why: "Physical dependence and loss of control." },
      { id: "c4", doc: "nurse", ok: true, text: "Old marks along a forearm vein", why: "Evidence of injecting." },
      { id: "c5", doc: "old", ok: false, text: "Good at kabaddi and regular in Class 10", why: "Shows his earlier level; not evidence for the diagnosis." },
      { id: "c6", doc: "scale", ok: false, text: "Moderate depression score", why: "Mood is affected, but this is secondary here." },
      { id: "c7", doc: "rx", ok: false, text: "Alprazolam bought repeatedly", why: "A dangerous mix with opioids to raise, but not the main diagnosis." },
      { id: "c8", doc: "lab", ok: false, text: "HIV test negative", why: "Reassuring, but not diagnostic." },
    ],
    chain: [
      { doc: "Mother", finding: "Money and gold missing, foil and spoon, withdrawal signs", meaning: "Hidden dependence with withdrawal." },
      { doc: "Interview", finding: "Smoking to injecting, morning use, failed attempts, past overdose", meaning: "Opioid use disorder with high risk." },
      { doc: "Urine screen and nurse", finding: "Positive opiates, track marks, withdrawal signs today", meaning: "Confirms current use and withdrawal." },
      { doc: "Blood tests", finding: "Hepatitis C positive", meaning: "An injecting harm needing medical care." },
    ],
    risk: "High overdose risk: injecting, a past overdose, alprazolam and tramadol on top, and the drop in tolerance after any attempt to stop. Teach overdose signs to the family, raise naloxone and substitution treatment with the psychiatrist, and refer for hepatitis C care.",
    formulation: [
      "Predisposing: peer group using heroin, local easy supply.",
      "Precipitating: first use on foil with friends; dropping out of college.",
      "Perpetuating: withdrawal pain, craving, a chemist selling sedatives, shame and secrecy.",
      "Protective: a mother and uncle who brought him, his own wish to stop, an earlier steady record.",
      "Presenting: 'depressed and lazy' with missing money.",
    ],
    plan: [
      "Raise with the psychiatrist: opioid use disorder in withdrawal, the case for opioid substitution treatment, and the alprazolam and tramadol.",
      "Motivational interviewing to build on his wish to stop; set goals he chooses.",
      "Family psychoeducation without blame; overdose signs; keep naloxone if available.",
      "Link to hepatitis C treatment and needle safety while he is still using.",
    ],
    errors: [
      "Accepting 'just depressed' and giving a sleeping tablet.",
      "Missing the withdrawal signs written by the nurse.",
      "Shaming him in front of family, which closes the door.",
    ],
  },
  {
    id: "cf-17",
    title: "Moods that change by the hour",
    patient: "Ms Sneha Kulkarni, 24, call centre trainer",
    setting: "Psychiatry OPD, private hospital, Pune",
    topic: "personality",
    level: 4,
    opening: [
      "Referral from casualty: 'Superficial cuts to forearm after argument with boyfriend. Third visit this year. ? Bipolar. Please assess.'",
      "Sneha: 'My moods go up and down like a yo-yo. A friend said it is bipolar.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview: what the mood swings are like", from: "Psychology intern", key: true, lines: [
        "Swings last 'a few hours': furious after a text is unanswered, then empty, then fine after an apology.",
        "Sleep usually six or seven hours, even on 'high' days. No spells of days with little sleep and high energy.",
        "Feels 'empty inside' most of the time. Frightened of being left; checks her boyfriend's location constantly.",
        "Cuts to 'let the pressure out'; once took ten paracetamol after a breakup and told her friend straight away.",
      ] },
      { id: "fam", kind: "family", title: "Call with her elder sister", from: "Psychology intern, with consent", key: true, lines: [
        "'Since college she either loves people or hates them. Best friend one day, enemy the next.'",
        "'She is never high for days. Her mood depends on what happened that morning.'",
        "'Our father drank and hit our mother. Sneha was the one who tried to stop him.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Casualty notes", from: "Casualty nurse", lines: [
        "Superficial parallel cuts, dressed. Calm within an hour of arrival. Asked staff to call her boyfriend.",
      ] },
      { id: "work", kind: "work", title: "Email from her team lead", from: "Shared by Sneha", lines: [
        "'Sneha is an excellent trainer on good days. She has resigned and withdrawn the resignation twice this year after conflicts.'",
      ] },
      { id: "rx", kind: "rx", title: "Previous prescriptions", from: "Two doctors", lines: [
        "Sodium valproate for 'mood swings', stopped by her. Escitalopram, some help with anxiety.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaires", from: "Psychology intern", lines: [
        "Mood disorder screen: negative for past hypomania. Borderline features screen: high.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid and blood counts normal.",
      ] },
      { id: "old", kind: "old-notes", title: "College counsellor note, age 19", from: "College counselling cell", lines: [
        "'Seen after cutting herself when a friend moved away. Intense, warm, quickly hurt.'",
      ] },
    ],
    options: [
      { id: "bpd", label: "Borderline personality disorder", why: "Right. Mood shifts over hours tied to relationships, fear of abandonment, unstable intense relationships, chronic emptiness, impulsive self-harm and a pattern since late adolescence fit borderline personality disorder." },
      { id: "bp2", label: "Bipolar II disorder with rapid cycling", why: "Bipolar episodes last days, with a change in sleep need and energy. Her shifts last hours and follow events, with normal sleep and a negative hypomania screen." },
      { id: "mdd", label: "Recurrent depression with self-harm", why: "She has low spells, but the core pattern is reactive mood, emptiness, fear of abandonment and unstable relationships rather than lasting episodes." },
      { id: "ptsd", label: "Complex PTSD after childhood abuse", why: "Childhood exposure to violence is part of her story, and trauma symptoms should be asked about. But there are no reported intrusions or avoidance of trauma reminders; the pattern fits borderline personality." },
      { id: "adj", label: "Adjustment disorder after a breakup", why: "The pattern goes back to college and repeats across many relationships, not one stressor." },
    ],
    answer: "bpd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Mood swings last a few hours and follow relationship events", why: "Reactive, short-lived mood shifts fit borderline personality rather than bipolar episodes." },
      { id: "c2", doc: "int", ok: true, text: "Fear of being left; constant checking of her boyfriend's location", why: "Frantic efforts to avoid abandonment." },
      { id: "c3", doc: "fam", ok: true, text: "Best friend one day, enemy the next, since college", why: "Unstable, intense relationships over years." },
      { id: "c4", doc: "int", ok: true, text: "Feels empty inside most of the time", why: "Chronic emptiness is a core feature." },
      { id: "c5", doc: "rx", ok: false, text: "Valproate was tried for mood swings", why: "Shows the earlier label, not the diagnosis." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause but does not support the diagnosis." },
      { id: "c7", doc: "nurse", ok: false, text: "Calm within an hour of arriving at casualty", why: "Consistent with reactive mood, but on its own weak." },
      { id: "c8", doc: "work", ok: false, text: "Excellent trainer on good days", why: "A strength to build on, not a criterion." },
    ],
    chain: [
      { doc: "Interview", finding: "Hour-long shifts, normal sleep, emptiness, fear of abandonment, self-harm to relieve pressure", meaning: "A borderline pattern, not mood episodes." },
      { doc: "Sister", finding: "Love-hate friendships since college; never high for days", meaning: "Long-standing pattern, confirmed by someone close." },
      { doc: "Screens", finding: "No past hypomania; high borderline features", meaning: "Supports the distinction from bipolar II." },
      { doc: "Old note", finding: "Cutting at 19 when a friend moved away", meaning: "Early onset tied to separation." },
    ],
    risk: "Repeated self-harm and one overdose. Risk of suicide is real in borderline personality and rises with alcohol, losses and impulsive moments. Agree a crisis plan, limit paracetamol at home, and ask at every contact.",
    formulation: [
      "Predisposing: a violent home in childhood where she protected her mother; emotional sensitivity.",
      "Precipitating: relationship ruptures and perceived rejection.",
      "Perpetuating: self-harm that brings quick relief, checking and reassurance, being labelled bipolar.",
      "Protective: a caring sister, real skill at work, she seeks help after crises.",
      "Presenting: self-harm after an argument, asking about bipolar.",
    ],
    plan: [
      "Explain the diagnosis with hope: borderline personality is treatable and often improves with time and therapy.",
      "Offer a structured therapy for emotion regulation and self-harm, such as DBT skills.",
      "Agree a crisis plan with her own warning signs and Tele-MANAS 14416.",
      "Share with the psychiatrist that the picture does not suggest bipolar disorder, so medicine can be reviewed.",
    ],
    errors: [
      "Calling hour-long mood shifts bipolar.",
      "Dismissing self-harm as attention seeking.",
      "Missing the childhood violence in the history.",
    ],
  },
  {
    id: "cf-18",
    title: "Asleep in the lecture",
    patient: "Mr Nikhil Verma, 19, first-year MBBS student",
    setting: "Psychiatry OPD, medical college, Jabalpur",
    topic: "sleep",
    level: 4,
    opening: [
      "Referral from the dean's office: 'Falls asleep in lectures and practicals. ? Depression or drug use. Please assess before disciplinary action.'",
      "Nikhil: 'I sleep enough. I just cannot stay awake. Even during exams.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Sleep history", from: "Psychology intern", key: true, lines: [
        "Sleepy every day for two years; falls asleep in buses, lectures, once while eating.",
        "Short naps leave him refreshed for an hour or two.",
        "When he laughs hard at a joke, his knees buckle and his jaw goes slack for a few seconds; he stays aware.",
        "Sometimes cannot move for a minute on waking, and sees a figure in the room as he falls asleep.",
      ] },
      { id: "fam", kind: "family", title: "Call with his mother", from: "Psychology intern", lines: [
        "'He sleeps nine hours at home and still dozes off at dinner.'",
        "'When his cousins make him laugh, he drops to the floor and we tease him. He is not fainting, he can hear us.'",
        "'No drinking, no smoking. He is a serious boy.'",
      ] },
      { id: "lab", kind: "lab", title: "Sleep study report", from: "Sleep laboratory", key: true, lines: [
        "Overnight study: no sleep apnoea. Next-day nap test: falls asleep quickly on every nap and enters REM sleep early in several naps.",
      ] },
      { id: "school", kind: "school", title: "Attendance and conduct note", from: "College office", lines: [
        "'Good marks in the first internal test. Fell asleep in anatomy dissection twice. Faculty suspect late nights on the phone.'",
      ] },
      { id: "scale", kind: "scale", title: "Sleepiness and mood ratings", from: "Psychology intern", lines: [
        "Daytime sleepiness score: very high. Depression scale: minimal.",
      ] },
      { id: "screen", kind: "lab", title: "Urine drug screen", from: "Laboratory", lines: [
        "Negative.",
      ] },
      { id: "rx", kind: "rx", title: "Slip from a local doctor", from: "Last year", lines: [
        "'Multivitamin, iron tonic. Advised to sleep early.'",
      ] },
      { id: "old", kind: "old-notes", title: "School report, Class 12", from: "Mother's file", lines: [
        "'Excellent student. Sometimes sleepy in the last period.'",
      ] },
    ],
    options: [
      { id: "narc", label: "Narcolepsy with sudden muscle weakness", why: "Right. Daily irresistible sleepiness for two years, refreshing naps, brief loss of muscle tone with laughter while aware (cataplexy), sleep paralysis, hallucinations at sleep onset, and a nap test showing fast sleep onset and early REM fit narcolepsy." },
      { id: "dep", label: "Depression with excessive sleep", why: "His mood score is minimal and he enjoys his studies. Depression does not cause cataplexy." },
      { id: "osa", label: "Obstructive sleep apnoea", why: "The overnight study showed no apnoea, and apnoea does not cause cataplexy." },
      { id: "insuff", label: "Not enough sleep from late phone use", why: "He sleeps nine hours at home and is still sleepy. Short sleep alone does not explain cataplexy or the nap test." },
      { id: "sz", label: "Atonic seizures with sudden falls", why: "He stays aware and the falls come with laughter. That emotional trigger with preserved awareness is typical of cataplexy." },
    ],
    answer: "narc",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Knees buckle with laughter while he stays aware", why: "Cataplexy, the most specific feature of narcolepsy." },
      { id: "c2", doc: "lab", ok: true, text: "Falls asleep quickly in every nap with early REM sleep", why: "The nap test pattern of narcolepsy." },
      { id: "c3", doc: "int", ok: true, text: "Cannot move for a minute on waking; sees a figure at sleep onset", why: "Sleep paralysis and hypnagogic hallucinations are common in narcolepsy." },
      { id: "c4", doc: "fam", ok: true, text: "Sleeps nine hours at home and still dozes at dinner", why: "Sleepiness despite enough sleep." },
      { id: "c5", doc: "screen", ok: false, text: "Urine drug screen negative", why: "Rules out one explanation but does not point to narcolepsy." },
      { id: "c6", doc: "school", ok: false, text: "Faculty suspect late nights on the phone", why: "A guess not supported by the history." },
      { id: "c7", doc: "rx", ok: false, text: "Given multivitamins and iron", why: "Not evidence for any diagnosis." },
      { id: "c8", doc: "scale", ok: false, text: "Minimal depression score", why: "Argues against depression but does not itself show narcolepsy." },
    ],
    chain: [
      { doc: "Sleep history", finding: "Daily sleepiness, cataplexy, sleep paralysis, hallucinations", meaning: "The classic features of narcolepsy." },
      { doc: "Mother", finding: "Drops when laughing but can hear; sleeps nine hours", meaning: "Confirms cataplexy and enough night sleep." },
      { doc: "Sleep study", finding: "No apnoea; fast sleep onset with early REM on naps", meaning: "Objective confirmation." },
      { doc: "Drug screen and mood", finding: "Negative; minimal depression", meaning: "Alternatives less likely." },
    ],
    risk: "Falling asleep in dissection, on buses and while eating can cause injury. Advise against driving or operating machinery until treated. Shame and disciplinary action are a mood risk; check mood at follow up.",
    formulation: [
      "Predisposing: a neurological sleep disorder that usually begins in the teens or twenties.",
      "Precipitating: rising academic demands made it visible.",
      "Perpetuating: being seen as lazy or using drugs; no diagnosis for two years.",
      "Protective: strong ability, a supportive mother, an early referral.",
      "Presenting: falling asleep in lectures, facing discipline.",
    ],
    plan: [
      "Share the findings with the psychiatrist and a sleep or neurology specialist, who decide on medicines.",
      "Write to the dean, with his consent: a medical condition, with planned short naps and adjusted practical timings.",
      "Sleep hygiene and two scheduled short naps a day.",
      "Driving safety advice and a follow up on mood and stigma.",
    ],
    errors: [
      "Assuming late-night phone use or drugs.",
      "Calling the falls fainting or seizures without asking about awareness and triggers.",
      "Missing cataplexy because nobody asked what happens when he laughs.",
    ],
  },
  {
    id: "cf-19",
    title: "Certain she is cheating",
    patient: "Mr Joseph Varghese, 52, bank branch manager",
    setting: "Psychiatry OPD, medical college, Kochi",
    topic: "psychosis",
    level: 4,
    opening: [
      "Referred by the family doctor after his wife came alone first: 'He is sure I am having an affair. I am not. I am frightened.'",
      "Joseph, at the next visit: 'I have proof. I do not need a psychiatrist, she does.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview with Joseph", from: "Psychology intern", key: true, lines: [
        "Two years certain his wife is unfaithful. 'Proof': she changed her hairstyle; a car with a 7 in the number plate passes the house.",
        "Checks her phone at night, follows her to the market, smells her saree.",
        "No voices, no thought interference. Speech organised. Runs his branch well.",
        "Asked about what he might do: 'If I catch them, I do not know what I will do.' Keeps a hunting knife from his father.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his wife Mary", from: "Psychology intern", key: true, lines: [
        "'He has pushed me against the wall twice. He says he will kill the man.'",
        "'He drinks two pegs every night, more on Sundays.'",
        "'Our daughter in Dubai wants me to come there but I cannot leave him.'",
      ] },
      { id: "work", kind: "work", title: "Bank appraisal remarks", from: "Regional office", lines: [
        "'Branch targets met. Staff note he is suspicious of a male colleague who visits his home area.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests and scan", from: "Laboratory and radiology", lines: [
        "Liver enzymes mildly raised. Thyroid normal. CT head normal.",
      ] },
      { id: "scale", kind: "scale", title: "Cognitive screen", from: "Psychology intern", lines: [
        "Normal for age and education.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Family doctor", lines: [
        "'Tab. clonazepam 0.25 mg at night for sleep.'",
      ] },
      { id: "old", kind: "old-notes", title: "Parish priest's note", from: "Brought by Mary", lines: [
        "'Joseph has always been a respected man in the parish. This suspicion is new in the last two years.'",
      ] },
      { id: "nurse", kind: "nurse", title: "OPD nurse note", from: "OPD nurse", lines: [
        "BP 150/94. Calm, well dressed, guarded.",
      ] },
    ],
    options: [
      { id: "del", label: "Delusional disorder, jealous type", why: "Right. A fixed false belief of infidelity for two years, based on trivial 'evidence', with checking and following, no hallucinations or disorganisation, and good function elsewhere, fits delusional disorder, jealous type. The risk to his wife is serious." },
      { id: "scz", label: "Paranoid schizophrenia of late onset", why: "Schizophrenia usually brings hallucinations, disorganisation or negative symptoms and a decline in function. He has a single fixed theme and works well." },
      { id: "alc", label: "Alcohol-related jealousy only", why: "Alcohol can feed morbid jealousy and must be addressed, but two pegs a night does not explain a fixed belief over two years. Both can coexist." },
      { id: "ocd", label: "OCD with doubts about his wife", why: "In OCD the doubts feel unwanted and he would see them as excessive. He is certain and sees no problem in himself." },
      { id: "dem", label: "Early dementia with suspicion", why: "His cognitive screen and scan are normal and he runs a branch well." },
    ],
    answer: "del",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Certainty based on a hairstyle and a number plate", why: "A fixed belief held on trivial evidence: a delusion." },
      { id: "c2", doc: "int", ok: true, text: "No voices, organised speech, runs his branch well", why: "Preserved function without other psychotic features fits delusional disorder." },
      { id: "c3", doc: "old", ok: true, text: "Respected for years; suspicion only in the last two years", why: "A clear onset in midlife with a single theme." },
      { id: "c4", doc: "fam", ok: true, text: "Pushed her twice and threatened to kill the man", why: "Jealous delusions carry a real risk of violence to the partner." },
      { id: "c5", doc: "lab", ok: false, text: "Liver enzymes mildly raised", why: "Worth noting with his drinking, but not diagnostic." },
      { id: "c6", doc: "nurse", ok: false, text: "BP 150/94", why: "A physical finding to follow up, not relevant to the diagnosis." },
      { id: "c7", doc: "rx", ok: false, text: "Clonazepam for sleep", why: "Not evidence for the diagnosis." },
      { id: "c8", doc: "work", ok: false, text: "Branch targets met", why: "Good function is consistent but the line alone is weak." },
    ],
    chain: [
      { doc: "Interview", finding: "Two years of fixed jealousy on trivial evidence, checking and following", meaning: "A jealous delusion with safety behaviours." },
      { doc: "Interview", finding: "No other psychotic symptoms; good function", meaning: "Delusional disorder rather than schizophrenia." },
      { doc: "Wife", finding: "Pushing, threats to kill, a knife at home", meaning: "Serious risk of violence." },
      { doc: "Scan and cognitive screen", finding: "Normal", meaning: "Organic causes less likely." },
    ],
    risk: "High risk to Mary and to the imagined rival: threats, past pushing, a knife at home, alcohol. Tell the psychiatrist today. See Mary alone with a safety plan, information on the domestic violence law and help on 181 and 112, and the knife removed. Explain to Joseph the limits of confidentiality.",
    formulation: [
      "Predisposing: unknown; midlife onset, possible personality traits of suspicion.",
      "Precipitating: unclear, perhaps the daughter leaving for Dubai.",
      "Perpetuating: checking and following that 'find' new proof, alcohol, no insight.",
      "Protective: a respected role, a priest who knows him, a daughter who cares.",
      "Presenting: certainty of an affair, with threats.",
    ],
    plan: [
      "Raise the risk with the psychiatrist today; they decide on treatment and any need for admission.",
      "Engage Joseph through his distress and sleep, not by arguing about the affair.",
      "Safety work with Mary separately; involve the daughter with consent.",
      "Address alcohol, which can worsen jealousy and violence.",
    ],
    errors: [
      "Arguing with the delusion to prove she is faithful.",
      "Seeing Mary and Joseph together and missing the violence.",
      "Labelling it schizophrenia without the other features.",
    ],
  },
  {
    id: "cf-20",
    title: "Always running late",
    patient: "Ms Aditi Menon, 30, architect",
    setting: "Adult psychiatry OPD, Bengaluru",
    topic: "neurodevelopmental",
    level: 4,
    opening: [
      "Self-referral: 'I lose everything, I miss deadlines, I start ten projects. My nephew was diagnosed with ADHD and I saw myself.'",
      "A previous doctor wrote: '? bipolar, mood swings and overspending.'",
    ],
    moves: 5,
    docs: [
      { id: "school", kind: "school", title: "Old report cards, Classes 2 to 7", from: "Brought by her mother", key: true, lines: [
        "Class 2: 'Bright but talks all the time, never finishes classwork.'",
        "Class 4: 'Careless mistakes. Loses her tiffin box weekly.'",
        "Class 7: 'Daydreams. Could do much better if she paid attention.'",
      ] },
      { id: "int", kind: "interview", title: "Interview: mood and attention", from: "Psychology intern", key: true, lines: [
        "Inattention, disorganisation and restlessness 'every day of my life', worse when bored.",
        "Mood 'goes up and down' within a day with frustration, but no spells of days with little sleep and high energy.",
        "Impulsive online shopping when stressed; regrets it within hours.",
        "Sleeps late because she 'cannot switch off', but feels tired, not energised, after short sleep.",
      ] },
      { id: "fam", kind: "family", title: "Call with her mother", from: "Psychology intern", lines: [
        "'She was like a spinning top as a child. Her brother is the same.'",
        "'She has never been high for days like my cousin with bipolar was.'",
      ] },
      { id: "work", kind: "work", title: "Appraisal from her firm", from: "Shared by Aditi", lines: [
        "'Highly creative design work. Misses client deadlines and loses drawings. Needs reminders.'",
      ] },
      { id: "scale", kind: "scale", title: "Adult ADHD and mood questionnaires", from: "Psychology intern", lines: [
        "Adult ADHD self-report: high on inattention and hyperactivity. Mood disorder screen for hypomania: negative.",
      ] },
      { id: "rx", kind: "rx", title: "Previous prescription", from: "Earlier psychiatrist", lines: [
        "'Tab. lithium, low dose.' Stopped after two months: 'no change, just thirsty'.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid normal. Haemoglobin normal.",
      ] },
      { id: "old", kind: "old-notes", title: "College note", from: "Architecture college", lines: [
        "'Submitted thesis late with an extension. Excellent jury presentation.'",
      ] },
    ],
    options: [
      { id: "adhd", label: "ADHD, combined presentation, in an adult", why: "Right. Lifelong inattention, disorganisation and restlessness recorded in school reports from Class 2, present every day across work and home, with a family history, and no discrete mood episodes, fit adult ADHD. Mood swings within a day and impulsive spending are common in ADHD." },
      { id: "bp2", label: "Bipolar II disorder with mood swings", why: "Bipolar needs episodes of days with less need for sleep and more energy. Her difficulties are constant, began in childhood, and the hypomania screen is negative." },
      { id: "gad", label: "Generalised anxiety disorder with poor focus", why: "Worry can disturb concentration, but the school reports show lifelong inattention and hyperactivity, not worry." },
      { id: "bpd", label: "Borderline personality with impulsivity", why: "She does not describe fear of abandonment, emptiness, unstable relationships or self-harm. Her impulsivity is part of an attention pattern since childhood." },
      { id: "cyc", label: "Cyclothymic disorder with frequent shifts", why: "Cyclothymia has many low and high periods over two years. Hers are same-day frustrations and a constant attention problem." },
    ],
    answer: "adhd",
    claims: [
      { id: "c1", doc: "school", ok: true, text: "Class 2: talks all the time, never finishes classwork", why: "Symptoms present well before age 12, recorded at the time." },
      { id: "c2", doc: "int", ok: true, text: "Inattention and restlessness every day of her life, not in episodes", why: "A constant trait pattern, unlike mood episodes." },
      { id: "c3", doc: "work", ok: true, text: "Misses deadlines and loses drawings at work", why: "Impairment in a second setting." },
      { id: "c4", doc: "fam", ok: true, text: "Never high for days; her brother is the same", why: "Argues against bipolar and adds family history." },
      { id: "c5", doc: "rx", ok: false, text: "Lithium gave no change", why: "A clue that the earlier label was wrong, but not evidence for ADHD itself." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause; not diagnostic." },
      { id: "c7", doc: "old", ok: false, text: "Excellent jury presentation", why: "A strength; strengths are not criteria." },
      { id: "c8", doc: "int", ok: false, text: "Impulsive online shopping when stressed", why: "Fits ADHD but also many other conditions, so it does not decide." },
    ],
    chain: [
      { doc: "School reports", finding: "Inattention and overactivity from Class 2", meaning: "Childhood onset, documented." },
      { doc: "Interview", finding: "Daily, lifelong pattern; no episodes of high energy with little sleep", meaning: "ADHD rather than a mood disorder." },
      { doc: "Work appraisal", finding: "Missed deadlines and lost drawings", meaning: "Impairment in more than one setting." },
      { doc: "Screens", finding: "High ADHD, negative hypomania", meaning: "Supports the distinction." },
    ],
    risk: "Low suicide risk on questioning, but ask; adults with ADHD have more accidents, debt from impulsive spending and low mood after years of criticism. Ask about driving and finances.",
    formulation: [
      "Predisposing: a family history of ADHD in her brother and nephew.",
      "Precipitating: rising demands as a project lead.",
      "Perpetuating: a wrong label and treatment, late nights, criticism at work.",
      "Protective: creativity, insight, a supportive mother.",
      "Presenting: lost things and missed deadlines, once called bipolar.",
    ],
    plan: [
      "Complete a structured adult ADHD assessment with the developmental history.",
      "Share with the psychiatrist that the picture fits ADHD more than bipolar, so medicine can be reviewed.",
      "Coaching and CBT for adult ADHD: planners, reminders, breaking projects into steps.",
      "Work adjustments she may request, and a budget plan for impulsive spending.",
    ],
    errors: [
      "Calling lifelong mood swings and spending bipolar without asking about episodes.",
      "Skipping school reports and the childhood history.",
      "Thinking ADHD only affects boys and children.",
    ],
  },
];
