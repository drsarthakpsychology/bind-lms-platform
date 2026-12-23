/**
 * Detective: guess the medicine or disorder from clues revealed one at a
 * time. Fewer clues used = more points. Answers are concept ids. Each case has
 * three fixed wrong choices from the same family.
 */
/** `wrong` is the three fixed wrong choices: the ones hint 3 names come first. */
export type Case = { answer: string; family: "drug" | "disorder"; clues: [string, string, string, string]; wrong: [string, string, string] };

/** Names for wrong choices that have no concept card. */
export const OPTION_NAMES: Record<string, string> = {
  acamprosate: "Acamprosate",
  methadone: "Methadone",
  zolpidem: "Zolpidem",
  "folic-acid": "Folic acid",
  "vitamin-b12": "Vitamin B12",
  "acute-stress-disorder": "Acute stress disorder",
  arfid: "Avoidant/restrictive food intake disorder (ARFID)",
  histrionic: "Histrionic personality disorder",
  odd: "Oppositional defiant disorder",
  "learning-disorder": "Specific learning disorder",
  "illness-anxiety": "Illness anxiety disorder",
};

export const CASES: Case[] = [
  { answer: "lithium", family: "drug", clues: ["A naturally occurring element used as a medicine", "Blood levels are checked regularly; the safe window is narrow", "Ibuprofen and dehydration push its level up", "Coarse tremor, vomiting and confusion signal toxicity"], wrong: ["valproate", "lamotrigine", "carbamazepine"] },
  { answer: "clozapine", family: "drug", clues: ["An antipsychotic kept for when others have failed", "Reduces suicidal behaviour in schizophrenia", "Weekly blood counts at the start", "Can drop neutrophils; a sore throat or fever needs a same-day check"], wrong: ["olanzapine", "risperidone", "haloperidol"] },
  { answer: "valproate", family: "drug", clues: ["A mood stabiliser also used for epilepsy", "Weight gain and hair thinning are common complaints", "Liver function and pancreatitis need watching", "Avoided in women who could become pregnant: major birth-defect risk"], wrong: ["lamotrigine", "carbamazepine", "lithium"] },
  { answer: "lamotrigine", family: "drug", clues: ["A mood stabiliser better at preventing lows than highs", "The dose is increased very slowly over weeks", "Valproate doubles its level", "A spreading rash must be reported immediately (SJS)"], wrong: ["lithium", "valproate", "carbamazepine"] },
  { answer: "carbamazepine", family: "drug", clues: ["An anticonvulsant mood stabiliser", "It speeds up its own breakdown", "It can make the contraceptive pill fail", "Low sodium, low white cells and a gene test (HLA-B*1502) in some Asian patients"], wrong: ["valproate", "lamotrigine", "lithium"] },
  { answer: "olanzapine", family: "drug", clues: ["A second-generation antipsychotic", "Very sedating, often taken at night", "Appetite rises sharply", "Among the highest risks for weight gain and diabetes"], wrong: ["aripiprazole", "risperidone", "haloperidol"] },
  { answer: "risperidone", family: "drug", clues: ["A second-generation antipsychotic, also available as a long-acting injection", "Movement side effects rise with dose", "Periods may stop", "Raised prolactin is its signature side effect"], wrong: ["aripiprazole", "olanzapine", "clozapine"] },
  { answer: "aripiprazole", family: "drug", clues: ["A second-generation antipsychotic", "Low risk of weight gain and prolactin rise", "Restlessness (akathisia) is common", "A dopamine partial agonist: a 'dimmer switch'"], wrong: ["olanzapine", "haloperidol", "risperidone"] },
  { answer: "haloperidol", family: "drug", clues: ["An older, first-generation antipsychotic", "Often given by injection for acute agitation", "Young men may get sudden neck or eye spasms", "High-potency D2 blocker with strong EPS risk"], wrong: ["aripiprazole", "olanzapine", "clozapine"] },
  { answer: "fluoxetine", family: "drug", clues: ["An SSRI antidepressant", "Can feel activating; often taken in the morning", "Its active metabolite lingers for weeks", "Least likely SSRI to cause withdrawal when stopped"], wrong: ["paroxetine", "mirtazapine", "bupropion"] },
  { answer: "paroxetine", family: "drug", clues: ["An SSRI antidepressant", "More sedating and anticholinergic than other SSRIs", "Short half-life", "Most likely SSRI to cause discontinuation symptoms"], wrong: ["fluoxetine", "mirtazapine", "bupropion"] },
  { answer: "mirtazapine", family: "drug", clues: ["An antidepressant that isn't an SSRI", "Usually taken at bedtime", "Helps with poor sleep and poor appetite", "Weight gain and sleepiness are typical"], wrong: ["bupropion", "fluoxetine", "paroxetine"] },
  { answer: "bupropion", family: "drug", clues: ["An antidepressant also used to quit smoking", "Rarely causes sexual side effects", "Acts on dopamine and noradrenaline", "Avoided with seizures or eating disorders"], wrong: ["mirtazapine", "paroxetine", "fluoxetine"] },
  { answer: "methylphenidate", family: "drug", clues: ["Used most often in children and adults with attention problems", "Appetite drops at lunchtime", "Heart rate and blood pressure are checked", "A stimulant for ADHD"], wrong: ["bupropion", "atomoxetine", "donepezil"] },
  { answer: "donepezil", family: "drug", clues: ["Used in older adults", "Can slow the heart rate", "Nausea and vivid dreams are common early", "Boosts acetylcholine in Alzheimer's disease"], wrong: ["memantine", "mirtazapine", "methylphenidate"] },
  { answer: "disulfiram", family: "drug", clues: ["Used in addiction treatment", "Works only if taken daily and willingly", "Flushing, vomiting and a racing heart if the person drinks", "Blocks the breakdown of acetaldehyde"], wrong: ["naltrexone", "acamprosate", "naloxone"] },
  { answer: "naloxone", family: "drug", clues: ["An emergency medicine", "Given by injection or nasal spray", "Pinpoint pupils and slowed breathing are what it treats", "Reverses opioid overdose"], wrong: ["buprenorphine", "flumazenil", "disulfiram"] },
  { answer: "benzodiazepine", family: "drug", clues: ["A class of calming medicines", "Very effective quickly, but only for short-term use", "Dangerous with alcohol or opioids", "Stopping suddenly after long use can cause seizures"], wrong: ["mirtazapine", "zolpidem", "buprenorphine"] },
  { answer: "buprenorphine", family: "drug", clues: ["Used in addiction treatment", "Placed under the tongue", "Safer in overdose than full opioids (ceiling effect)", "A partial opioid agonist for opioid substitution"], wrong: ["methadone", "naltrexone", "naloxone"] },
  { answer: "thiamine", family: "drug", clues: ["A vitamin", "Given with or before glucose in at-risk patients", "Heavy drinkers are often low in it", "Prevents Wernicke's encephalopathy"], wrong: ["folic-acid", "vitamin-b12", "disulfiram"] },
  { answer: "delirium", family: "disorder", clues: ["Starts suddenly, over hours to days", "Worse in the evening and at night", "Attention is poor and it fluctuates", "Usually a medical cause: infection, drugs, low sodium"], wrong: ["alzheimers", "lewy", "schizophrenia"] },
  { answer: "schizophrenia", family: "disorder", clues: ["Often starts in the late teens or twenties", "Studies, washing and friendships slip, and the face shows little feeling", "Hears voices or holds fixed false beliefs, even when mood is normal", "Signs last at least 6 months, with a drop in daily life"], wrong: ["schizophreniform", "delusional-disorder", "bipolar1"] },
  { answer: "bipolar1", family: "disorder", clues: ["Mood swings run in the family", "Depression may be the first episode", "Sleep need falls, plans and spending grow", "At least one full manic episode"], wrong: ["bipolar2", "cyclothymia", "mdd"] },
  { answer: "ocd", family: "disorder", clues: ["Often hidden out of embarrassment", "Takes more than an hour a day", "The person knows the thoughts come from their own mind", "Unwanted thoughts plus rituals to ease the anxiety"], wrong: ["ocpd", "gad", "panic"] },
  { answer: "ptsd", family: "disorder", clues: ["Follows a frightening event", "Avoids reminders", "Nightmares and flashbacks", "Symptoms last more than a month"], wrong: ["acute-stress-disorder", "adjustment", "panic"] },
  { answer: "anorexia", family: "disorder", clues: ["Commonest in adolescent girls, but not only them", "Periods may stop, heart rate may fall", "Intense fear of gaining weight", "Restriction to a significantly low body weight"], wrong: ["bulimia", "arfid", "ocd"] },
  { answer: "panic", family: "disorder", clues: ["Often first seen in the emergency room", "Heart pounding, breathlessness, fear of dying", "Peaks within minutes", "Repeated unexpected attacks plus worry about the next one"], wrong: ["gad", "agoraphobia", "ptsd"] },
  { answer: "bpd", family: "disorder", clues: ["Relationships swing between idealising and devaluing", "Self-harm may occur", "Chronic emptiness", "DBT has the strongest evidence"], wrong: ["bipolar2", "histrionic", "ptsd"] },
  { answer: "adhd", family: "disorder", clues: ["Present since childhood", "Shows up at home and at school", "Losing things, interrupting, restless", "Several symptoms before age 12"], wrong: ["odd", "learning-disorder", "gad"] },
  { answer: "lewy", family: "disorder", clues: ["A dementia", "Cognition fluctuates from day to day", "Vivid visual hallucinations", "Very sensitive to antipsychotics; Parkinson-like stiffness"], wrong: ["alzheimers", "delirium", "schizophrenia"] },
  { answer: "wernicke", family: "disorder", clues: ["An emergency in heavy drinkers", "Unsteady walking", "Abnormal eye movements", "Confusion from thiamine deficiency"], wrong: ["korsakoff", "alcohol-withdrawal", "lewy"] },
  { answer: "dhat", family: "disorder", clues: ["Described in South Asia", "Young men with weakness and fatigue", "Often comes with anxiety or low mood", "Worry about losing semen"], wrong: ["mdd", "illness-anxiety", "gad"] },
];

export { POINTS, WRONG_PENALTY } from "./detective-rules";
