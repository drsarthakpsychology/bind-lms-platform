/**
 * Case files, set H: psychosis spectrum, gambling, sleep and adjustment.
 * Original teaching cases; names, places and details are invented. Server
 * only.
 */
import type { CaseFile } from "./types";

export const CASES_H: CaseFile[] = [
  {
    id: "cf-36",
    title: "Voices when the mood is calm",
    patient: "Ms Deepika Nair, 32, bank cashier",
    setting: "Psychiatry OPD, medical college, Thiruvananthapuram",
    topic: "psychosis",
    level: 5,
    opening: [
      "Referral from a private psychiatrist: 'Recurrent mania and depression with psychosis. Voices persist between episodes. Diagnosis review please.'",
      "Deepika: 'Even when I am not high or low, the voices tell me I am being watched.'",
    ],
    moves: 5,
    docs: [
      { id: "old", kind: "old-notes", title: "Admission summaries", from: "Previous hospital", key: true, lines: [
        "Age 25: manic episode with grandiose and persecutory delusions; admitted three weeks.",
        "Age 28: severe depressive episode with voices calling her worthless.",
        "Age 30: manic episode with voices.",
        "Outpatient notes: more high and low spells treated at home; she has been in a mood episode for most of the seven years.",
      ] },
      { id: "fam", kind: "family", title: "Talk with her husband", from: "Psychology intern", key: true, lines: [
        "'Between the high and low spells she still hears the voices. Last year for about two months her mood was normal but she was sure the neighbours spied on her.'",
        "'Her aunt had schizophrenia.'",
      ] },
      { id: "int", kind: "interview", title: "Interview today", from: "Psychology intern", lines: [
        "Mood euthymic. Hears two male voices commenting on her. Believes cameras are in the bank.",
        "No thoughts of suicide today.",
      ] },
      { id: "rx", kind: "rx", title: "Medicine history", from: "Prescription file", lines: [
        "Mood stabiliser and an antipsychotic. Stops the antipsychotic when she feels well.",
      ] },
      { id: "scale", kind: "scale", title: "Mood ratings over a year", from: "Mood chart kept by her husband", lines: [
        "Two months of steady normal mood last spring; voices and suspicion noted on most of those days.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid normal. Drug screen negative.",
      ] },
      { id: "work", kind: "work", title: "Bank letter", from: "Branch manager", lines: [
        "'Several leaves for illness. She accused a colleague of recording her.'",
      ] },
    ],
    options: [
      { id: "sza", label: "Schizoaffective disorder, bipolar type", why: "Right. Major mood episodes (manic and depressive) occurring with psychosis for much of the illness, and at least two weeks of delusions and hallucinations without a mood episode (two months last spring), fit schizoaffective disorder, bipolar type." },
      { id: "bp1", label: "Bipolar I disorder with psychotic features", why: "In bipolar disorder with psychosis, the psychotic symptoms happen only during mood episodes. She has had psychosis for two months with a normal mood." },
      { id: "scz", label: "Schizophrenia with depressive spells", why: "In schizophrenia, mood episodes are brief compared with the whole illness. She has had full manic and depressive episodes over much of it." },
      { id: "del", label: "Delusional disorder with mood swings", why: "She has prominent hallucinations and full mood episodes; delusional disorder does not fit." },
      { id: "sub", label: "A substance-induced psychotic disorder", why: "Her drug screen is negative and there is no history of substance use." },
    ],
    answer: "sza",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "About two months of voices and suspicion with a normal mood", why: "Psychosis for at least two weeks without a mood episode." },
      { id: "c2", doc: "old", ok: true, text: "Manic and depressive episodes with psychosis over seven years", why: "Major mood episodes for a large part of the illness." },
      { id: "c3", doc: "scale", ok: true, text: "Mood chart: steady mood with voices most days last spring", why: "Objective support for psychosis outside mood episodes." },
      { id: "c4", doc: "int", ok: true, text: "Voices commenting on her today with euthymic mood", why: "Psychosis present between episodes." },
      { id: "c5", doc: "lab", ok: false, text: "Thyroid normal", why: "This does not point to one diagnosis over another." },
      { id: "c6", doc: "work", ok: false, text: "Several leaves for illness", why: "Impairment, not a criterion." },
      { id: "c7", doc: "fam", ok: false, text: "An aunt with schizophrenia", why: "Family loading, not a criterion." },
    ],
    chain: [
      { doc: "Admission summaries", finding: "Manic and depressive episodes with psychosis", meaning: "A major mood component." },
      { doc: "Husband and mood chart", finding: "Two months of psychosis with normal mood", meaning: "Psychosis outside mood episodes." },
      { doc: "Interview", finding: "Voices with euthymic mood today", meaning: "Confirms the pattern." },
      { doc: "Drug screen", finding: "Negative", meaning: "Not substance-induced." },
    ],
    risk: "No suicidal thoughts today, but suicide risk is high in schizoaffective disorder, especially in depressive phases. Stopping the antipsychotic raises relapse risk. Accusations at work risk conflict.",
    formulation: [
      "Predisposing: family history of schizophrenia.",
      "Precipitating: unclear; episodes recur.",
      "Perpetuating: stopping the antipsychotic when well; work stress.",
      "Protective: a husband who keeps a mood chart; insight into mood episodes.",
      "Presenting: voices between mood episodes.",
    ],
    plan: [
      "Share the mood chart with the psychiatrist to support the diagnosis review.",
      "Psychoeducation on why both mood and psychosis need ongoing care.",
      "Relapse signatures for both mood and psychosis; family involvement.",
      "Work support and a plan for conflicts at the bank.",
    ],
    errors: [
      "Not asking whether psychosis continues between mood episodes.",
      "Calling it bipolar disorder only.",
      "Ignoring a family-kept mood chart.",
    ],
  },
  {
    id: "cf-37",
    title: "After the robbery",
    patient: "Mr Imtiaz Khan, 34, petrol pump attendant",
    setting: "Casualty and psychiatry, district hospital, Moradabad",
    topic: "psychosis",
    level: 3,
    opening: [
      "Police brought him from home: 'Says the robbers are coming back for his family and that God has told him to guard the door.'",
      "His wife: 'He was normal until last Tuesday, when he was held at knifepoint at the pump.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Talk with his wife", from: "Psychology intern", key: true, lines: [
        "'Two days after the robbery he stopped sleeping and started talking to the wall. He says he hears the robbers outside.'",
        "'Never like this before. No drink, no drugs, no medicines.'",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Frightened; hears men whispering threats outside; believes God gave him a mission to guard the house.",
        "Speech sometimes muddled. Oriented to time and place. Mood frightened, not elated or low.",
        "Asked about harm: 'I will hit anyone who comes near my children.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests and screen", from: "Laboratory", lines: [
        "Drug screen negative. Sugar, sodium, calcium, thyroid normal. No fever.",
      ] },
      { id: "police", kind: "police", title: "Police memo", from: "Station house officer", lines: [
        "'Robbery at the pump on Tuesday night. Complainant threatened with a knife, not injured.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Casualty nurse notes", from: "Casualty nurse", lines: [
        "Alert. Pulse 96. No tremor. No head injury.",
      ] },
      { id: "follow", kind: "old-notes", title: "Follow-up note, day 12", from: "OPD resident", lines: [
        "'Voices and beliefs gone. Sleeping. Back to his usual self, wants to return to work.'",
      ] },
      { id: "old", kind: "old-notes", title: "Employer's note", from: "Pump owner", lines: [
        "'Hard worker for eight years. Never any trouble.'",
      ] },
    ],
    options: [
      { id: "bpd", label: "Brief psychotic disorder after stress", why: "Right. A sudden psychosis (voices, delusions, muddled speech) starting days after a terrifying robbery, in a man with no past illness or substances, lasting more than a day and resolving fully within a month (well by day 12), fits brief psychotic disorder with a marked stressor." },
      { id: "sfm", label: "Schizophreniform disorder, first onset", why: "Schizophreniform needs one to six months. He was well by day 12." },
      { id: "ptsd", label: "Acute stress disorder after robbery", why: "Acute stress disorder involves intrusions, avoidance and arousal, not delusions and hallucinations." },
      { id: "scz", label: "A first episode of schizophrenia", why: "Schizophrenia needs six months including any prodrome; he was well before and recovered fully within two weeks." },
      { id: "sub", label: "A substance-induced psychosis now", why: "His drug screen is negative and he uses no substances or medicines." },
    ],
    answer: "bpd",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Psychosis began two days after the robbery in a man never ill before", why: "Sudden onset after a marked stressor." },
      { id: "c2", doc: "follow", ok: true, text: "Back to his usual self by day 12", why: "Full recovery within a month." },
      { id: "c3", doc: "int", ok: true, text: "Hears threats outside and believes God gave him a mission", why: "Hallucinations and delusions." },
      { id: "c4", doc: "lab", ok: true, text: "Drug screen negative", why: "Rules out a substance cause." },
      { id: "c5", doc: "police", ok: false, text: "He was not injured", why: "Useful context, but it does not decide the diagnosis." },
      { id: "c6", doc: "nurse", ok: false, text: "Pulse 96", why: "This does not point to one diagnosis over another." },
      { id: "c7", doc: "old", ok: false, text: "A hard worker for eight years", why: "Shows premorbid function; not a criterion." },
    ],
    chain: [
      { doc: "Police memo and wife", finding: "Robbery at knifepoint, psychosis two days later", meaning: "A marked stressor with sudden onset." },
      { doc: "Interview", finding: "Voices, delusions, muddled speech, oriented", meaning: "Psychosis, not delirium." },
      { doc: "Screen", finding: "Negative", meaning: "Not substance-induced." },
      { doc: "Day 12 note", finding: "Fully recovered", meaning: "Duration under a month." },
    ],
    risk: "During the episode, risk to others ('I will hit anyone') and to himself. Watch for later trauma symptoms and relapse. Return to night shifts at the pump should be planned.",
    formulation: [
      "Predisposing: unknown.",
      "Precipitating: a terrifying robbery.",
      "Perpetuating: sleep loss, night shifts.",
      "Protective: a stable work record, a supportive wife, quick recovery.",
      "Presenting: guarding the door against robbers.",
    ],
    plan: [
      "Explain to him and his family that this kind of episode can follow severe stress and often does not return.",
      "Watch for PTSD symptoms and relapse signs; follow up for some months.",
      "Plan a graded return to work, perhaps day shifts first.",
    ],
    errors: [
      "Labelling it schizophrenia during the first days.",
      "Forgetting the timeline when giving a diagnosis.",
      "Missing later trauma symptoms.",
    ],
  },
  {
    id: "cf-38",
    title: "One more bet",
    patient: "Mr Vikram Joshi, 29, software developer",
    setting: "Psychiatry OPD, private hospital, Bengaluru",
    topic: "substance",
    level: 3,
    opening: [
      "Brought by his wife after she found loan app messages: 'He owes 14 lakh. He says he can win it back.'",
      "Vikram: 'It is just fantasy cricket and some online cards. Everyone does it.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview, alone", from: "Psychology intern", key: true, lines: [
        "Bets most nights on cricket and card apps; needs bigger bets to feel the same thrill.",
        "Has tried to stop four times; feels restless and irritable when he stops.",
        "After losing, bets again the next day to 'chase' the loss. Lies to his wife about his salary.",
        "Asked about suicide: 'Last month I thought of jumping from the office terrace when the loan agents called my manager.' No plan now.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his wife", from: "Psychology intern", key: true, lines: [
        "'He sold my gold and took loans from six apps. Agents call my parents too.'",
        "'He is not high or energetic. He is tense and stays up betting.'",
      ] },
      { id: "work", kind: "work", title: "HR email", from: "Shared by Vikram", lines: [
        "'Loan recovery agents have called the office several times. Your performance has dropped.'",
      ] },
      { id: "scale", kind: "scale", title: "Gambling and mood questionnaires", from: "Psychology intern", lines: [
        "Problem gambling score: high. Depression: moderate. No hypomanic episodes on screening.",
      ] },
      { id: "rx", kind: "rx", title: "Medicines", from: "Asked", lines: [
        "No regular medicines. No dopamine drugs.",
      ] },
      { id: "bank", kind: "old-notes", title: "Bank statements", from: "Shared by his wife", lines: [
        "Transfers to betting apps every night, rising from a few hundred to 50,000 rupees a night.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Normal.",
      ] },
    ],
    options: [
      { id: "gam", label: "Gambling disorder, persistent pattern", why: "Right. Gambling with increasing amounts for excitement, restlessness when trying to stop, repeated failed attempts, chasing losses, lying, risking his job and relationship, and needing others to bail him out fit gambling disorder." },
      { id: "bp", label: "Bipolar disorder with reckless spending", why: "There are no episodes of raised mood, energy or reduced sleep need; the betting is persistent and he is tense, not high." },
      { id: "dep", label: "Depression with escape behaviour", why: "He is moderately depressed and at risk, but the gambling pattern came first and is the core problem." },
      { id: "adhd", label: "Adult ADHD with impulsivity", why: "Nothing suggests lifelong inattention or impulsivity across settings." },
      { id: "ocd", label: "OCD with checking of betting apps", why: "He bets for excitement and to chase losses, not to relieve anxiety from unwanted thoughts." },
    ],
    answer: "gam",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Needs bigger bets for the same thrill", why: "Tolerance in gambling disorder." },
      { id: "c2", doc: "int", ok: true, text: "Bets again the next day to win back losses", why: "Betting again to win back losses: chasing." },
      { id: "c3", doc: "int", ok: true, text: "Four failed attempts to stop, restless when he stops", why: "Loss of control and withdrawal-like restlessness." },
      { id: "c4", doc: "fam", ok: true, text: "Sold her gold and took loans from six apps", why: "Relying on others and jeopardising relationships." },
      { id: "c5", doc: "lab", ok: false, text: "Blood tests normal", why: "This has no bearing on the diagnosis here." },
      { id: "c6", doc: "rx", ok: false, text: "No dopamine medicines", why: "Rules out a medicine cause; not evidence by itself." },
      { id: "c7", doc: "scale", ok: false, text: "Moderate depression", why: "Comes with it; not the core." },
    ],
    chain: [
      { doc: "Interview", finding: "Tolerance, chasing, failed attempts, lying", meaning: "Gambling disorder criteria." },
      { doc: "Bank statements", finding: "Nightly transfers rising to 50,000", meaning: "Objective escalation." },
      { doc: "Wife and HR", finding: "Gold sold, loans, agents calling work", meaning: "Severe impact." },
      { doc: "Screens", finding: "No hypomania", meaning: "Not bipolar spending." },
    ],
    risk: "High suicide risk: a recent thought of jumping, huge debt, harassment by loan agents, moderate depression. Assess fully, agree a safety plan, involve his wife, give Tele-MANAS 14416. Harassment by loan apps can be reported to the police cyber cell.",
    formulation: [
      "Predisposing: easy access to apps, a culture of fantasy cricket at work.",
      "Precipitating: an early big win.",
      "Perpetuating: chasing losses, secrecy, loans that fund more betting.",
      "Protective: a wife who acted, a job, willingness to come.",
      "Presenting: 14 lakh in debt.",
    ],
    plan: [
      "Safety first: assess the suicide risk and share it with the psychiatrist today.",
      "CBT for gambling: triggers, urges, chasing; block betting apps and hand over finances to his wife for now.",
      "Debt and legal help through the social worker; report harassment by loan agents.",
      "Treat the depression alongside.",
    ],
    errors: [
      "Accepting 'everyone does it'.",
      "Missing suicide risk in gambling debt.",
      "Calling it bipolar spending.",
    ],
  },
  {
    id: "cf-39",
    title: "Awake at two",
    patient: "Mrs Sunita Agarwal, 45, school vice principal",
    setting: "Sleep and psychology OPD, Jaipur",
    topic: "sleep",
    level: 2,
    opening: [
      "Self-referral: 'I have not slept properly for a year. I lie awake for hours.'",
      "Mrs Agarwal: 'I am afraid of tomorrow every night. I check the clock again and again.'",
    ],
    moves: 5,
    docs: [
      { id: "diary", kind: "scale", title: "Two-week sleep diary", from: "Filled by her", key: true, lines: [
        "In bed at 9.30 pm; asleep around 12.30 am; awake again at 2.30 am for an hour; up at 5.30 am.",
        "Naps 40 minutes after lunch on most days. Tea at 7 pm.",
        "On holidays at her sister's house, sleeps better.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Difficulty falling and staying asleep at least four nights a week for over a year.",
        "Worries in bed about not sleeping; uses her phone in bed when awake.",
        "Mood mostly fine; enjoys her work and family; no early-morning low mood; no thoughts of suicide.",
      ] },
      { id: "fam", kind: "family", title: "Call with her husband", from: "Psychology intern", lines: [
        "'She does not snore. No kicking or stopping breathing at night.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid and haemoglobin normal. Ferritin normal.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Family doctor", lines: [
        "'Tab. zolpidem 5 mg at night.' Taken for months; 'helps for a few hours'.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaires", from: "Psychology intern", lines: [
        "Insomnia severity: moderate. Depression: minimal. Anxiety: mild.",
      ] },
      { id: "work", kind: "work", title: "Note from her principal", from: "Shared by her", lines: [
        "'Excellent administrator. Seems tired in afternoon meetings.'",
      ] },
    ],
    options: [
      { id: "ins", label: "Insomnia disorder, chronic", why: "Right. Difficulty starting and keeping sleep at least three nights a week for over three months, with daytime effects, despite enough chance to sleep, not explained by another sleep disorder, depression or substances, fits chronic insomnia disorder. Long time in bed, naps, evening tea, phone in bed and clock watching keep it going." },
      { id: "dep", label: "Depression with poor sleep", why: "Her mood and enjoyment are fine and the depression score is minimal." },
      { id: "osa", label: "Obstructive sleep apnoea", why: "No snoring or witnessed pauses; the problem is getting to and staying asleep." },
      { id: "rls", label: "Restless legs syndrome at night", why: "No urge to move the legs; ferritin is normal." },
      { id: "gad", label: "Generalised anxiety disorder", why: "Her worry is about sleep itself, not many areas of life; anxiety is mild." },
    ],
    answer: "ins",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Trouble falling and staying asleep four nights a week for over a year", why: "Frequency and duration criteria for chronic insomnia." },
      { id: "c2", doc: "diary", ok: true, text: "In bed for eight hours but asleep for under five", why: "Low sleep efficiency, typical of insomnia." },
      { id: "c3", doc: "diary", ok: true, text: "Sleeps better away from her own bed", why: "Conditioned arousal to her bedroom." },
      { id: "c4", doc: "fam", ok: true, text: "No snoring or breathing pauses", why: "Makes sleep apnoea unlikely." },
      { id: "c5", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause; not diagnostic." },
      { id: "c6", doc: "rx", ok: false, text: "Zolpidem helps for a few hours", why: "Not evidence; a concern for long-term use." },
      { id: "c7", doc: "work", ok: false, text: "Tired in afternoon meetings", why: "A consequence, not a criterion on its own." },
    ],
    chain: [
      { doc: "Interview", finding: "A year of trouble sleeping most nights", meaning: "Chronic insomnia." },
      { doc: "Sleep diary", finding: "Long time in bed, naps, evening tea, better away", meaning: "Maintaining factors and conditioned arousal." },
      { doc: "Husband and tests", finding: "No apnoea signs; normal bloods", meaning: "Other causes unlikely." },
      { doc: "Questionnaires", finding: "Minimal depression", meaning: "Not secondary to depression." },
    ],
    risk: "Low. Long-term zolpidem can cause dependence and next-day impairment; raise with the doctor. Ask about drowsy driving.",
    formulation: [
      "Predisposing: a worrier with a demanding job.",
      "Precipitating: a stressful school inspection a year ago.",
      "Perpetuating: long time in bed, naps, evening tea, phone in bed, clock watching, sleeping tablets.",
      "Protective: good mood, supportive family.",
      "Presenting: a year of poor sleep.",
    ],
    plan: [
      "CBT for insomnia: a fixed wake time, bed only for sleep, leave bed if awake, sleep restriction to match actual sleep.",
      "Stop naps and evening tea; phone and clock out of the bedroom.",
      "Raise long-term zolpidem with the prescriber for a gradual plan.",
    ],
    errors: [
      "Adding more sleeping tablets.",
      "Advising more time in bed to 'catch up'.",
      "Missing the habits recorded in the diary.",
    ],
  },
  {
    id: "cf-40",
    title: "Far from home",
    patient: "Mr Bikash Das, 24, construction worker",
    setting: "Workers' health camp, Surat",
    topic: "depression",
    level: 3,
    opening: [
      "Camp doctor's note: 'Migrant worker from Odisha. Headaches, crying, cannot focus at work for two months since a site accident killed his friend. ? depression.'",
      "Bikash: 'I want to go home. Here nobody understands my language.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview in Odia, with an interpreter", from: "Psychology intern", key: true, lines: [
        "Sad and worried since his friend died in a scaffolding fall two months ago; he was not on site that day.",
        "Sleeps six hours, eats normally, still enjoys calls with his mother and cricket on his phone.",
        "No guilt beyond 'I should have been there'. No thoughts of suicide.",
        "No nightmares or flashbacks; did not see the accident.",
      ] },
      { id: "fam", kind: "family", title: "Call with his mother", from: "Psychology intern, with interpreter", key: true, lines: [
        "'He was always cheerful. Since his friend died he calls crying.'",
        "'The contractor has not paid him for two months.'",
      ] },
      { id: "work", kind: "work", title: "Contractor's note", from: "Site supervisor", lines: [
        "'Slower than before. Asked to go home.'",
      ] },
      { id: "scale", kind: "scale", title: "Depression and anxiety questionnaires (in Odia)", from: "Psychology intern", lines: [
        "Depression: mild, below the level of a depressive episode. Anxiety: mild to moderate.",
      ] },
      { id: "lab", kind: "lab", title: "Camp tests", from: "Camp doctor", lines: [
        "BP normal. Haemoglobin low normal. No fever.",
      ] },
      { id: "old", kind: "old-notes", title: "Labour card", from: "Worker's documents", lines: [
        "Registered construction worker; eligible for welfare board benefits.",
      ] },
      { id: "nurse", kind: "nurse", title: "Camp nurse note", from: "Camp nurse", lines: [
        "Tearful when speaking of his friend; settles with an Odia-speaking worker beside him.",
      ] },
    ],
    options: [
      { id: "adj", label: "Adjustment disorder, anxious and low", why: "Right. Distress (sadness, worry, poor focus) starting within weeks of a clear stressor (a friend's death, unpaid wages, isolation far from home), out of proportion and affecting work, without enough symptoms for a depressive episode or PTSD, fits adjustment disorder." },
      { id: "mdd", label: "Major depressive disorder, moderate", why: "He sleeps and eats normally and still enjoys calls and cricket; the symptoms do not reach a depressive episode." },
      { id: "ptsd", label: "PTSD after the accident on site", why: "He did not witness the death and has no intrusions or flashbacks." },
      { id: "pgd", label: "Prolonged grief disorder for his friend", why: "That needs at least six months after the death, and twelve in some systems; it has been two." },
      { id: "som", label: "Somatic symptom disorder with headache", why: "His headaches come with clear emotional distress after a stressor, without excessive health worry." },
    ],
    answer: "adj",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Sad and worried since his friend's death two months ago", why: "Onset within three months of a stressor." },
      { id: "c2", doc: "int", ok: true, text: "Sleep, appetite and enjoyment still intact", why: "Too few symptoms for a depressive episode." },
      { id: "c3", doc: "fam", ok: true, text: "Unpaid wages for two months", why: "An added stressor keeping distress going." },
      { id: "c4", doc: "scale", ok: true, text: "Mild depression score below a depressive episode", why: "Supports adjustment disorder." },
      { id: "c5", doc: "lab", ok: false, text: "BP normal", why: "This does not point to one diagnosis over another." },
      { id: "c6", doc: "old", ok: false, text: "Eligible for welfare board benefits", why: "Useful for the plan, not the diagnosis." },
      { id: "c7", doc: "work", ok: false, text: "Slower than before", why: "Impairment, not a criterion alone." },
    ],
    chain: [
      { doc: "Interview", finding: "Distress after a friend's death, without full depression or PTSD", meaning: "An adjustment reaction." },
      { doc: "Mother", finding: "Unpaid wages, always cheerful before", meaning: "Clear stressors and a change from baseline." },
      { doc: "Questionnaires in Odia", finding: "Mild depression, moderate anxiety", meaning: "Below a depressive episode." },
      { doc: "Nurse", finding: "Settles with an Odia speaker", meaning: "Language and isolation matter." },
    ],
    risk: "No suicidal thoughts now. Migrant workers far from family, unpaid and bereaved, are at raised risk; recheck. Unsafe scaffolding is a risk to him too.",
    formulation: [
      "Predisposing: migration away from family and language.",
      "Precipitating: a friend's death at work.",
      "Perpetuating: unpaid wages, isolation, a harsh site.",
      "Protective: a loving mother, cricket, a cheerful past.",
      "Presenting: headaches and crying at work.",
    ],
    plan: [
      "Supportive counselling and problem solving in his language, with an interpreter.",
      "Social work: link to the construction workers' welfare board and wage claims.",
      "Connect him with Odia-speaking workers; plan a visit home if he wishes.",
      "Review in a few weeks; reassess if symptoms deepen.",
    ],
    errors: [
      "Assessing without an interpreter.",
      "Calling it major depression on a headache and tears alone.",
      "Ignoring the unpaid wages.",
    ],
  },
];
