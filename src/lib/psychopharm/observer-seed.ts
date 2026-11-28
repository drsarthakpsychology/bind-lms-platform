/**
 * Observer-layer seed: Phase 2 (Parts 1 to 11).
 *
 * Two separate annotated SHOULD-be-generated sets. Provides the durable schema
 * for the observer tables.
 *
 * Every observation nonetheless obeys the "may contribute to" rule, keeps its
 * source + page, and is reviewer-gated. This is the educational observational
 * layer for psychology students: observations, therapist questions, checklist,
 * timeline, formulation, red flags, pearls. Nothing here is a prescription.
 *
 * This file holds the CROSS-DRUG (class-level) observations that apply to many
 * bands and drugs at once; per-drug content lives in the drug-scoped drafts.
 * The same safety rules as src/lib/meds/psychologist.ts: the psychologist
 * notices, asks and passes on, never advises a dose change, and every red flag
 * says where it goes (the prescriber the same day, or emergency care).
 */

import { sourceTitle } from "./sources";

/** Class-level session observations (F1). "may" phrasing only: a medicine may contribute, never 'causes'. */
export const CLASS_OBSERVATIONS = [
  {
    class: "Benzodiazepine",
    observations: [
      {
        observation: "A client may appear drowsier, or calmer than their symptoms alone might predict.",
        confidence: "possible" as const,
        dose_dependence: "more likely at the start, or after a dose change by the prescriber",
        rationale: "Benzodiazepines enhance GABA; sedation is a shared class finding, especially early in use.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may speak or react slightly more slowly as sedation settles.",
        confidence: "possible" as const,
        dose_dependence: "usually eases with continued use",
        rationale: "Sedation slows reaction time and speech; affect may look flatter than it is.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may not remember parts of the last session or the homework, especially if a dose was taken shortly before.",
        confidence: "possible" as const,
        dose_dependence: "more likely with short-acting medicines and higher doses",
        rationale: "Benzodiazepines can impair laying down new memories; repeat key points and write them down.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may feel anxious again between doses or on waking, which may be rebound anxiety rather than the illness alone.",
        confidence: "reported" as const,
        dose_dependence: "more likely with short-acting medicines such as alprazolam",
        rationale: "Short-acting benzodiazepines wear off within hours; rebound can be mistaken for treatment failure.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may mention running out early, needing 'one more' tablet, or getting tablets from more than one chemist.",
        confidence: "reported" as const,
        dose_dependence: "more likely with regular use over weeks",
        rationale: "Tolerance and dependence develop with regular use; pass this to the prescriber without judgement.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "SSRI",
    observations: [
      {
        observation: "A client may feel a little more activated or restless early in treatment.",
        confidence: "possible" as const,
        dose_dependence: "usually in the first weeks",
        rationale: "SSRIs can briefly raise activation and anxiety before the benefit builds.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may be reluctant to talk about sexual side effects unless asked directly.",
        confidence: "reported" as const,
        dose_dependence: "common across the dose range",
        rationale: "SSRIs often affect desire, arousal and orgasm; this is rarely volunteered and is a common reason for missed tablets.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may report nausea, loose stools or headache in the first one to two weeks, which often settles.",
        confidence: "possible" as const,
        dose_dependence: "usually early in treatment",
        rationale: "Gut serotonin receptors are affected first; most early effects ease as the body adjusts.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may describe feeling emotionally flat after some months: 'I do not cry, but I do not laugh either'.",
        confidence: "reported" as const,
        dose_dependence: "may be more likely at higher doses",
        rationale: "Emotional blunting can look like residual depression; name it as a question for the prescriber.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may feel dizzy, irritable or have 'electric shock' feelings after missing doses or running out.",
        confidence: "reported" as const,
        dose_dependence: "more likely with short-acting SSRIs such as paroxetine",
        rationale: "Discontinuation symptoms can be mistaken for relapse; the prescriber plans any change.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "SNRI",
    observations: [
      {
        observation: "A client may sweat more, or mention headaches or a racing heart.",
        confidence: "possible" as const,
        dose_dependence: "more likely at higher doses",
        rationale: "Noradrenaline effects add to the serotonin effects; blood pressure is checked for this reason.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may feel unwell within a day of a missed dose: dizzy, nauseous, tearful or 'shocky'.",
        confidence: "reported" as const,
        dose_dependence: "especially with venlafaxine, which is short-acting",
        rationale: "Discontinuation symptoms come quickly with short-acting medicines and can look like relapse.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may report nausea and poor sleep in the first weeks.",
        confidence: "possible" as const,
        dose_dependence: "usually early in treatment",
        rationale: "Early side effects often ease; if they persist, the client raises them with the prescriber.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "Antipsychotic",
    observations: [
      {
        observation: "A client may be unable to sit still, shifting legs, standing up or pacing, and may call it 'ghabrahat' or tension.",
        confidence: "possible" as const,
        dose_dependence: "more likely soon after starting or after a dose change",
        rationale: "Akathisia is an inner restlessness that is often mistaken for anxiety or agitation and is linked with suicidal thoughts.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may look slowed or stiff, with a mask-like face and little arm swing, which may be mistaken for depression or negative symptoms.",
        confidence: "possible" as const,
        dose_dependence: "more likely with older antipsychotics and higher doses",
        rationale: "Drug-related parkinsonism overlaps with depression and negative symptoms; describe what you see.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may be very sleepy or slow in morning sessions.",
        confidence: "possible" as const,
        dose_dependence: "more likely with sedating medicines such as quetiapine, olanzapine and clozapine",
        rationale: "Sedation can lower engagement; session timing may matter more than effort.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may describe a big rise in appetite and weight, and may feel ashamed about it.",
        confidence: "reported" as const,
        dose_dependence: "more likely with olanzapine and clozapine",
        rationale: "Weight gain is a common reason for stopping tablets quietly; it deserves a respectful conversation.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may not mention missed periods, breast changes, milk discharge or sexual problems unless asked.",
        confidence: "reported" as const,
        dose_dependence: "more likely with risperidone, paliperidone and amisulpride",
        rationale: "Raised prolactin is common with some antipsychotics and is often hidden out of embarrassment.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client on clozapine may drool at night, feel sleepy, or mention hard stools.",
        confidence: "reported" as const,
        dose_dependence: "common with clozapine",
        rationale: "Constipation on clozapine can become dangerous; it should never be brushed aside.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "Mood stabilizer",
    observations: [
      {
        observation: "A client on lithium may have a fine hand tremor, be very thirsty and pass more urine.",
        confidence: "possible" as const,
        dose_dependence: "common at usual blood levels",
        rationale: "These are common lithium effects; a coarse tremor or unsteadiness is different and urgent.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may say they feel flat, less creative or 'not myself', and may want to stop.",
        confidence: "reported" as const,
        dose_dependence: "may be more noticeable in the first months",
        rationale: "Missing the highs is a common reason for stopping, and stopping suddenly raises relapse risk.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may complain of slower thinking or poorer memory and concentration.",
        confidence: "reported" as const,
        dose_dependence: "varies by medicine and blood level",
        rationale: "Cognitive complaints can come from the illness, the medicine or both; note them for the prescriber.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client on carbamazepine or oxcarbazepine may be dizzy, unsteady or see double.",
        confidence: "possible" as const,
        dose_dependence: "more likely early on or at higher levels",
        rationale: "These effects raise fall risk and can be mistaken for being drunk or tired.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "Tricyclic",
    observations: [
      {
        observation: "A client may have a dry mouth, constipation, blurred vision and dizziness on standing.",
        confidence: "possible" as const,
        dose_dependence: "common, even at low doses for pain or sleep",
        rationale: "Anticholinergic effects are typical of this class and are worse in older adults.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may be drowsy in sessions, especially if the tablet is taken at night and the session is early.",
        confidence: "possible" as const,
        dose_dependence: "more likely at higher doses",
        rationale: "Many tricyclics are sedating; this can affect concentration in session.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "Stimulant",
    observations: [
      {
        observation: "A child or adult may eat little at lunch and fall asleep late.",
        confidence: "possible" as const,
        dose_dependence: "more likely with longer-acting forms",
        rationale: "Reduced appetite and delayed sleep are common; height and weight are checked.",
        source_id: "stahl_pg_7th",
      },
      {
        observation: "A client may seem more focused for some hours after a morning dose, then irritable or tearful as it wears off in the evening.",
        confidence: "reported" as const,
        dose_dependence: "depends on how long the medicine lasts",
        rationale: "Evening rebound can be mistaken for a mood problem; note the timing.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
  {
    class: "Z-drug",
    observations: [
      {
        observation: "A client may describe doing things at night with no memory, such as eating, messaging or walking.",
        confidence: "reported" as const,
        dose_dependence: "more likely if not going straight to bed after the tablet",
        rationale: "Complex sleep behaviours are a known risk with Z-drugs and can be dangerous.",
        source_id: "stahl_pg_7th",
      },
    ],
  },
];

/** Class-level therapist-question catalog (Part 2), cross-psych class. */
export const TherapistQuestions = [
  {
    category: "sleep" as const,
    question: "Has your sleep changed since you started the medicine: falling asleep, staying asleep, vivid dreams?",
    explores: "Whether sleep effects began with, or shifted with, the medicine.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "energy" as const,
    question: "Do you feel more tired or sleepy during the day since the medicine started or changed?",
    explores: "Sedation compared with a baseline energy problem.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "movement" as const,
    question: "Any stiffness in your arms or legs, shaking, or a feeling that you cannot sit still?",
    explores: "Stiffness, tremor and akathisia; akathisia is often mistaken for anxiety.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "safety" as const,
    question: "Since the medicine started or changed, have you had any thoughts of harming yourself, or that life is not worth living?",
    explores: "New or worse suicidal thoughts go to the psychiatrist the same day; a plan or intent is an emergency.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "anxiety" as const,
    question: "Has the worry eased, or is there a new restlessness you did not have before?",
    explores: "Telling benefit apart from akathisia or early activation.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "adherence" as const,
    question: "Many people miss tablets, or stop them when they feel better or get side effects. How has it been for you?",
    explores: "Missed or stopped doses, asked without judgement and passed to the prescriber; the psychologist does not advise on doses.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "attention" as const,
    question: "How has your concentration been in sessions or at work?",
    explores: "Attention and sedation effects that change how therapy is paced.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "mood" as const,
    question: "Compared with last week, how is your mood overall? Any days of very high energy or little need for sleep?",
    explores: "Mood tracking separate from sedation, and any switch towards mania.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "memory" as const,
    question: "Any trouble remembering words or recent things since the change?",
    explores: "Memory effects, for example with benzodiazepines, anticholinergic medicines or lithium.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "sexual_functioning" as const,
    question: "Some medicines change sex, periods or the breasts. Has anything like that changed for you?",
    explores: "Sexual and prolactin effects that are rarely volunteered and often lead to missed tablets.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "appetite" as const,
    question: "How has your appetite and weight been since starting?",
    explores: "Appetite and weight changes, an early sign of metabolic effects.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "motivation" as const,
    question: "Has motivation or interest in things stayed the same?",
    explores: "Apathy or emotional blunting, which matter for therapy engagement.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "social_functioning" as const,
    question: "How comfortable have you felt with people this week?",
    explores: "Withdrawal, irritability or disinhibition that may link with a medicine change.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "substances" as const,
    question: "Do you take alcohol, bhang, sleeping tablets or anything else alongside the medicine?",
    explores: "Mixing with alcohol or sedatives raises the risk of oversedation and slow breathing.",
    source_id: "stahl_pg_7th",
  },
  {
    category: "other_medicines" as const,
    question: "Are you taking anything from another doctor or the chemist, or ayurvedic or homeopathic medicines?",
    explores: "Interactions, such as painkillers with lithium, or tramadol with antidepressants (serotonin syndrome).",
    source_id: "stahl_pg_7th",
  },
  {
    category: "beliefs" as const,
    question: "What have you and your family heard about this medicine?",
    explores: "Fears of addiction, 'garmi' or kidney damage that shape adherence; answer with plain facts and pass questions to the prescriber.",
    source_id: "stahl_pg_7th",
  },
];

/** Therapist Q / obs-observation author: a light mapping this script pours into the observer tables. */
export function observerChipsSeeder() {
  return { TherapistQuestions: TherapistQuestions.map((q) => ({ ...q })) };
}

// Standardise the shared caveat.
export const OBSERVER_NOTE =
  "Noticing, asking and passing on are in scope. Deciding that a medicine is the cause, or advising any change to it, is not: that is the prescriber's job.";

export function citesFor(source: string) {
  return `${sourceTitle(source)} (see psych_sources)`;
}

/**
 * Red flags (Part 9), source-anchored per class. Each says where it goes: the
 * prescriber the same day, or emergency care. Never a dose instruction.
 */
export const RED_FLAGS = [
  {
    class: "All classes",
    flags: [
      { signal: "Sudden severe restlessness (unable to sit still)", guidance: "Tell the prescriber the same day: akathisia can be mistaken for agitation, and with suicidal talk it is urgent." },
      { signal: "Neck twisting, eyes rolling up or jaw locking, often after a new medicine", guidance: "See a doctor the same day: this is an acute dystonia, frightening but treatable. Trouble breathing or swallowing is an emergency (112)." },
      { signal: "New involuntary movements of the face, tongue, lips or limbs", guidance: "Tell the prescriber; longer-term movement effects such as tardive dyskinesia are watched for." },
      { signal: "A sudden high mood, little need for sleep or racing ideas", guidance: "Tell the prescriber the same day: mania can follow a new antidepressant." },
      { signal: "Confusion or marked disorientation", guidance: "New confusion can be delirium or toxicity: get medical care now; with fever, stiffness, very unsteady walking or drowsiness, call 112." },
      { signal: "New falls or unsteadiness", guidance: "Sedation and coordination effects raise fall risk, especially in older adults: tell the prescriber." },
      { signal: "High fever with stiff muscles, or sweating, shaking and jerking after a medicine change", guidance: "This can be neuroleptic malignant syndrome or serotonin syndrome, both medical emergencies. Get emergency care now (112)." },
      { signal: "Fainting, or a racing or uneven heartbeat", guidance: "Tell the doctor the same day; collapse is an emergency." },
      { signal: "New or worse thoughts of suicide", guidance: "Ask directly, do not leave the person alone if the risk is high, and arrange urgent help the same day. Tele-MANAS: 14416. With a plan, intent or recent attempt, it is an emergency: 112." },
      { signal: "Any overdose, even if the person seems well", guidance: "This is an emergency. Call 112 or go to the nearest emergency department now, and take the strips along." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Benzodiazepine",
    flags: [
      { signal: "Very sleepy and hard to wake, or slow or shallow breathing, especially with alcohol or opioids", guidance: "This is an emergency. Call 112 now and stay with the person." },
      { signal: "Fits, confusion or seeing things after stopping suddenly", guidance: "This is an emergency: stopping suddenly after regular use can bring on fits." },
      { signal: "Taking more than prescribed, or getting tablets from several doctors or chemists", guidance: "Tell the prescriber the same day. Do not advise the person to stop on their own; sudden stopping after regular use is risky." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "SSRI",
    flags: [
      { signal: "Shaking, jerky or twitching muscles, fever, heavy sweating or confusion, especially after a new antidepressant or tramadol", guidance: "Possible serotonin syndrome: this is an emergency." },
      { signal: "New agitation, restlessness or suicidal thoughts in the first weeks, especially under 25", guidance: "Ask directly about suicide and tell the psychiatrist the same day." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "SNRI",
    flags: [
      { signal: "Shaking, jerky or twitching muscles, fever, heavy sweating or confusion, especially after a new antidepressant or tramadol", guidance: "Possible serotonin syndrome: this is an emergency." },
      { signal: "Severe headache or very high blood pressure readings", guidance: "Tell the doctor the same day." },
      { signal: "New agitation, restlessness or suicidal thoughts in the first weeks, especially under 25", guidance: "Ask directly about suicide and tell the psychiatrist the same day." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Tricyclic",
    flags: [
      { signal: "Any suicidal thoughts", guidance: "These tablets are dangerous in overdose: tell the psychiatrist the same day and talk with the family about keeping the supply safe." },
      { signal: "Palpitations or fainting", guidance: "Tell the doctor the same day." },
      { signal: "A fit or collapse", guidance: "This is an emergency (112)." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Antipsychotic",
    flags: [
      { signal: "On clozapine: fever, sore throat or mouth ulcers", guidance: "See the doctor the same day: a blood count is needed to check the white cells." },
      { signal: "On clozapine: severe constipation, a swollen belly, vomiting or tummy pain", guidance: "This is an emergency: clozapine can stop the bowel moving." },
      { signal: "On clozapine: chest pain or breathlessness", guidance: "This is an emergency (112): possible heart inflammation." },
      { signal: "On clozapine: fever or a racing heart, especially in the first weeks", guidance: "See the doctor the same day." },
      { signal: "Missed periods, breast swelling or milk discharge", guidance: "Tell the prescriber; these are side effects to report, nothing to be ashamed of." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Mood stabilizer",
    flags: [
      { signal: "On lithium: vomiting, diarrhoea, a coarse tremor, unsteady walking or confusion", guidance: "Possible lithium toxicity: urgent medical care today, and an emergency if the person is confused or very unsteady." },
      { signal: "On lithium: fever, heat, not drinking enough, or new painkillers or water tablets from elsewhere", guidance: "Tell the prescriber the same day: these can push the lithium level up." },
      { signal: "On lamotrigine or carbamazepine: any rash, especially in the first two months", guidance: "See a doctor the same day; with fever, blisters, peeling skin or a sore mouth or eyes, it is an emergency." },
      { signal: "On valproate: a pregnancy, or a woman who may become pregnant without reliable contraception", guidance: "Tell the prescriber at once: it can harm an unborn baby. She should not stop the tablets on her own." },
      { signal: "Yellow eyes, severe tummy pain or vomiting", guidance: "See a doctor the same day; severe tummy pain with vomiting is an emergency." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Stimulant",
    flags: [
      { signal: "Chest pain, fainting or a racing heart", guidance: "Tell the doctor the same day; collapse is an emergency." },
      { signal: "Tablets going missing, being shared or sold", guidance: "Tell the prescriber; stimulants can be misused." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Z-drug",
    flags: [
      { signal: "Driving, cooking or going out while not fully awake", guidance: "Tell the prescriber the same day: complex sleep behaviours can be dangerous." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Opioid antagonist",
    flags: [
      { signal: "Plans to use opioids to get past the block, or after stopping the medicine", guidance: "High overdose risk: tell the prescriber the same day. A suspected overdose is an emergency (112)." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Alcohol-aversion",
    flags: [
      { signal: "Any drinking while on it, with flushing, vomiting, chest pain or breathlessness", guidance: "This is an emergency." },
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "partial mu-opioid",
    flags: [
      { signal: "Very drowsy, hard to wake or slow breathing, especially with alcohol or sedatives", guidance: "This is an emergency. Call 112 now and stay with the person." },
    ],
    source: "stahl_pg_7th",
  },
];

/** Clinical pearls (Part 11): from the sources. */
export const CLINICAL_PEARLS = [
  {
    class: "SSRI",
    pearls: [
      "Patients may describe sexual side effects in everyday language rather than medical terms: ask directly.",
      "The benefits of an antidepressant are often not obvious to the client early on; several weeks is normal.",
      "Clients sometimes confuse the medicine's early effects, such as activation or drowsiness, with their illness getting worse.",
      "Feeling 'flat' after months on an SSRI can be a medicine effect rather than leftover depression; describe it to the prescriber.",
      "Feeling ill after missed doses is common and is not addiction; a family that hears 'these tablets are addictive' may stop them suddenly.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "SNRI",
    pearls: [
      "Venlafaxine is short-acting: dizziness and 'shocks' after a late dose are common and can look like relapse.",
      "Sweating and a racing heart can be mistaken for panic; ask when they started.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Antipsychotic",
    pearls: [
      "Restlessness (akathisia) from antipsychotics is often mistaken for anxiety: the difference matters, because it is linked with suicidal thoughts.",
      "Prolactin effects, such as period or breast changes, are rarely volunteered unless asked.",
      "Slowness and a blank face can be parkinsonism from the medicine, not only negative symptoms or depression.",
      "Weight gain is one of the commonest reasons for quietly stopping; plan meals and activity with the family early.",
      "A person on clozapine who mentions constipation deserves a serious answer, not reassurance.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Benzodiazepine",
    pearls: [
      "Benzodiazepines can dull the anxiety that exposure work needs; plan with the prescriber rather than around it.",
      "Memory gaps after a dose mean key points of a session should be written down.",
      "Anxiety that returns between doses may be rebound, not the illness winning.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Mood stabilizer",
    pearls: [
      "Families often hear that lithium 'damages the kidneys' and stop it. Over years it can affect the kidneys in some people, which is why regular tests are done; stopping suddenly raises relapse risk, so questions go to the prescriber.",
      "Summer heat, fasting, diarrhoea and painkillers bought at the chemist all matter for a person on lithium.",
      "Missing the highs is a real loss for some people with bipolar disorder; talk about it openly, as it is a common reason for stopping.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Tricyclic",
    pearls: [
      "Low-dose tricyclics for pain or sleep still carry overdose risk if suicidal thoughts appear.",
      "Dry mouth, constipation and dizziness on standing are more troublesome in older adults.",
    ],
    source: "stahl_pg_7th",
  },
  {
    class: "Stimulant",
    pearls: [
      "Ask about appetite and sleep at every review; height and weight checks are part of care for children.",
      "Evening irritability may be the medicine wearing off rather than a new mood problem.",
    ],
    source: "stahl_pg_7th",
  },
];

/**
 * Medication timeline (Part 3): educational stages, no treatment instructions.
 */
export const TIMELINE_STAGES = [
  { stage_type: "start", label: "Medicine started", note: "The onset of effect and of early side effects varies by medicine and dose. Early side effects often come before the benefit." },
  { stage_type: "early", label: "Possible early changes", note: "Sedation, activation, nausea or restlessness can appear in the first days. Ask about suicidal thoughts and restlessness in the first weeks, especially in young people." },
  { stage_type: "adaptation", label: "Expected adaptation period", note: "The body usually adapts over the first weeks and many early side effects ease. Antidepressant benefit often builds over two to six weeks; for OCD, longer." },
  { stage_type: "long_term", label: "Long-term observations", note: "Weight, metabolic changes, movement effects, sexual effects and emotional flatness show over months. Blood tests are part of care for some medicines." },
  { stage_type: "common_observations", label: "Things psychology students commonly notice", note: "Affect, energy, sleep, restlessness, appetite, memory for the last session, and missed or stopped tablets." },
];
