/**
 * Quick Reference: the second layer of features, criteria points, look-alikes
 * and other names for the original disorder cards, with ICD-11 differences
 * where they change the picture. Appended onto DISORDERS in ./disorders.ts by
 * slug, after each card's own lines.
 */
import type { LookAlike } from "./disorders";

export type DisorderMore = { aka?: string[]; features?: string[]; criteria?: string[]; lookAlikes?: LookAlike[] };

export const DISORDER_MORE: Record<string, DisorderMore> = {
  "persistent-depressive-disorder": {
    features: ["Feels like personality ('I have always been this way') rather than an illness", "Hopelessness and low self-worth that colour work and relationships for years"],
    criteria: ["Never a manic or hypomanic episode, and cyclothymia never met; ICD-11 calls it dysthymic disorder"],
  },
  "premenstrual-dysphoric-disorder": {
    features: ["Physical symptoms alongside: breast tenderness, bloating, joint or muscle pain, weight gain", "Symptoms strain work, study and close relationships in the luteal week"],
    lookAlikes: [{ name: "Major depressive disorder", tell: "Low mood continues through the follicular week too.", slug: "major-depressive-disorder" }],
  },
  "disruptive-mood-dysregulation-disorder": {
    features: ["Outbursts happen at home, school and with peers, not with one person only", "Often co-occurs with ADHD and anxiety; later depression is the more common outcome"],
    criteria: ["ICD-11 has no separate DMDD: it codes oppositional defiant disorder with chronic irritability-anger"],
    lookAlikes: [{ name: "ADHD", tell: "Impulsive bursts are brief and not set on a background of constant angry mood.", slug: "adhd" }],
  },
  "bipolar-i-disorder": {
    aka: ["Bipolar affective disorder"],
    criteria: ["ICD-11: increased activity or felt energy is essential, alongside the mood change"],
  },
  "bipolar-ii-disorder": {
    features: ["Hypomania is often enjoyed and not reported unless family are asked", "Rapid cycling (4 or more episodes a year) and mixed features are common"],
    criteria: ["Hypomania is a clear change that others notice, without marked impairment or psychosis (either makes it mania)"],
  },
  "cyclothymic-disorder": {
    features: ["Seen by others as moody, unpredictable or 'temperamental'", "Raised risk of later bipolar I or II disorder"],
    criteria: ["Clear distress or impairment from the mood swings", "Not due to a substance or medical condition such as hyperthyroidism"],
  },
  schizophrenia: {
    aka: ["Dementia praecox (historical)"],
    features: ["Often a prodrome of withdrawal, falling marks or work, odd ideas before the first episode"],
    lookAlikes: [{ name: "Delusional disorder", tell: "Non-bizarre delusions with little else; work and self-care are kept.", slug: "delusional-disorder" }],
  },
  "schizophreniform-disorder": {
    features: ["About a third recover fully within 6 months; the rest go on to schizophrenia or schizoaffective disorder", "Specify with or without good prognostic features (sudden start, confusion, good earlier functioning, no blunted affect)"],
    criteria: ["Mood disorder with psychosis, substance and medical causes ruled out", "ICD-11 has no schizophreniform category: from 1 month it is schizophrenia, or an acute and transient psychotic disorder"],
    lookAlikes: [{ name: "Substance-induced psychosis", tell: "Cannabis or stimulants came first; clears with abstinence." }],
  },
  "brief-psychotic-disorder": {
    aka: ["Acute and transient psychotic disorder (ICD-11, close match)"],
    features: ["Emotional turmoil and confusion are common; risk of impulsive suicide in the acute phase", "Specify with marked stressor, without marked stressor, or with postpartum onset"],
    criteria: ["Not better explained by a mood disorder with psychosis, schizophrenia, a substance or a medical condition", "ICD-11 acute and transient psychotic disorder starts within 2 weeks and lasts up to 3 months, with symptoms that shift quickly"],
    lookAlikes: [{ name: "Schizophreniform disorder", tell: "Lasts beyond 1 month.", slug: "schizophreniform-disorder" }],
  },
  "schizoaffective-disorder": {
    features: ["Functioning often better than in schizophrenia, worse than in bipolar disorder", "Suicide risk is high, especially in the depressive type"],
    criteria: ["Not due to a substance or medical condition", "ICD-11 judges it within one episode: schizophrenia and mood criteria met together, without the 2-week psychosis-only rule"],
    lookAlikes: [{ name: "Substance-induced psychotic disorder", tell: "Mood and psychotic symptoms track drug use." }],
  },
  "delusional-disorder": {
    aka: ["Persistent delusional disorder", "Paranoia (older term)"],
    features: ["Delusions are usually non-bizarre: could happen in real life (spouse unfaithful, being followed)", "Jealous type can lead to checking, accusation and violence towards the partner"],
    criteria: ["Not better explained by OCD, body dysmorphic disorder, a mood disorder, a substance or a medical condition", "ICD-11 needs the delusion for at least 3 months"],
  },
  "generalised-anxiety-disorder": {
    features: ["Worry jumps from topic to topic ('what if') and is hard to switch off", "Body complaints (headache, stomach upset, palpitations) often bring people to a physician first"],
    criteria: ["ICD-11: general apprehension or worry for at least several months, without a 3 of 6 symptom count"],
  },
  "panic-disorder": {
    aka: ["Episodic paroxysmal anxiety (ICD-10)"],
    features: ["Attacks can wake the person from sleep (nocturnal panic)", "Repeated emergency visits for 'heart attack' with normal tests"],
    criteria: ["Not due to a substance (caffeine, stimulants) or medical condition (thyroid, arrhythmia)", "Not better explained by another disorder, such as social anxiety or PTSD"],
  },
  "social-anxiety-disorder": {
    features: ["Body signs: blushing, trembling, sweating, a shaky voice, which the person fears others will notice", "Avoids eye contact, eating in canteens, phone calls and asking questions in class"],
    criteria: ["Not due to a substance, medical condition or another disorder; if a medical condition is present (e.g. stammering), the fear is clearly excessive"],
    lookAlikes: [{ name: "Panic disorder", tell: "Attacks come out of the blue, not only when being watched.", slug: "panic-disorder" }],
  },
  agoraphobia: {
    features: ["Fear is about being trapped or helpless if panic or embarrassing symptoms come (fainting, losing bladder control)", "Can shrink life to home only"],
    criteria: ["The situations almost always provoke fear or anxiety", "Clear distress or impairment; if a medical condition exists, the fear is clearly excessive"],
    lookAlikes: [{ name: "Social anxiety disorder", tell: "Fear is of being judged, not of being trapped.", slug: "social-anxiety-disorder" }],
  },
  "specific-phobia": {
    aka: ["Simple phobia"],
    features: ["Children may cry, freeze, cling or have tantrums", "Often starts in childhood; many people have more than one phobia"],
    criteria: ["Clear distress or impairment"],
    lookAlikes: [
      { name: "Agoraphobia", tell: "Fear spans 2 or more kinds of situation and is about escape.", slug: "agoraphobia" },
      { name: "OCD", tell: "Avoids dirt because of contamination obsessions, with washing rituals.", slug: "obsessive-compulsive-disorder" },
    ],
  },
  "separation-anxiety-disorder": {
    features: ["Refuses school or work to stay near the attachment figure", "Headaches, stomach aches or vomiting before separation"],
    criteria: ["Fear is developmentally inappropriate (beyond the toddler years)", "Clear distress or impairment; not better explained by autism, psychosis, agoraphobia or GAD"],
    lookAlikes: [{ name: "Generalised anxiety disorder", tell: "Worries range widely, not only about separation.", slug: "generalised-anxiety-disorder" }],
  },
  "selective-mutism": {
    aka: ["Elective mutism (older term)"],
    features: ["May communicate by nods, pointing or whispering at school", "Usually starts before age 5, noticed once school begins"],
    criteria: ["Consistent failure to speak where speech is expected", "Not better explained by autism, schizophrenia or another psychotic disorder"],
    lookAlikes: [{ name: "Autism spectrum disorder", tell: "Social communication differences show at home too.", slug: "autism-spectrum-disorder" }],
  },
  "obsessive-compulsive-disorder": {
    features: ["Avoidance of triggers (touching doors, using public toilets) shrinks daily life"],
    criteria: ["Not due to a substance or medical condition, and not better explained by another disorder", "ICD-11 places hypochondriasis in this chapter and adds olfactory reference disorder"],
  },
  "body-dysmorphic-disorder": {
    features: ["Common areas: skin, hair, nose; seeks dermatology or cosmetic surgery"],
    criteria: ["Preoccupation with 1 or more perceived flaws not seen or seen as slight by others", "Clear distress or impairment; specify insight level and muscle dysmorphia"],
    lookAlikes: [
      { name: "Social anxiety disorder", tell: "Fear is of being judged in general, not about a specific body part.", slug: "social-anxiety-disorder" },
      { name: "Delusional disorder, somatic type", tell: "Diagnose BDD with absent insight instead when the belief is about appearance.", slug: "delusional-disorder" },
    ],
  },
  "hoarding-disorder": {
    aka: ["Compulsive hoarding"],
    features: ["Items saved: papers, clothes, bags, containers, sometimes animals", "Family conflict, fire and fall risks, poor hygiene"],
    criteria: ["Difficulty discarding due to a felt need to save and distress at discarding", "Not due to a brain injury or another disorder (such as frontotemporal dementia or psychosis)"],
    lookAlikes: [{ name: "Neurocognitive disorder", tell: "New-onset saving in later life with other cognitive decline.", slug: "frontotemporal-neurocognitive-disorder" }],
  },
  ptsd: {
    criteria: ["ICD-11 needs re-experiencing in the present, avoidance and sense of current threat; complex PTSD adds problems with emotion, self-worth and relationships"],
  },
  "acute-stress-disorder": {
    aka: ["Acute stress reaction (ICD-11 treats it as a normal response, not a disorder)"],
    features: ["Dissociation: dazed, time slowed, feeling unreal, memory gaps for parts of the event", "Sleep loss, startle and irritability", "Strong sense of being unsafe; avoids the place or people linked to the event"],
    criteria: ["Clear distress or impairment", "Not due to a substance, medical condition or brief psychotic disorder"],
    lookAlikes: [{ name: "Adjustment disorder", tell: "The stressor need not be traumatic; pattern differs.", slug: "adjustment-disorder" }],
  },
  "adjustment-disorder": {
    features: ["Specify with depressed mood, anxiety, disturbance of conduct, or mixed", "Suicidal thoughts can occur, especially in young people"],
    criteria: ["ICD-11 core: preoccupation with the stressor and failure to adapt, usually starting within a month"],
    lookAlikes: [{ name: "PTSD", tell: "A traumatic event with intrusions and avoidance.", slug: "ptsd" }],
  },
  "prolonged-grief-disorder": {
    aka: ["Complicated grief", "PGD"],
    features: ["Difficulty moving on: avoiding plans, friends or rituals", "Higher risk of suicide, sleep problems and poor physical health"],
    criteria: ["Clear distress or impairment", "ICD-11 sets at least 6 months after the loss at any age; DSM-5-TR uses 12 months for adults"],
  },
  "somatic-symptom-disorder": {
    aka: ["Bodily distress disorder (ICD-11)", "Somatization disorder (DSM-IV)"],
    features: ["Many consultations and tests; reassurance helps only briefly", "Common complaints in India: body ache, burning feet, gas, weakness, 'nerves'"],
    criteria: ["Thoughts, feelings or behaviours about the symptoms are excessive in at least one way", "Severity by how many of these are present: mild, moderate, severe"],
  },
  "illness-anxiety-disorder": {
    features: ["Checks the body, searches illnesses online, seeks repeated tests", "Normal results relieve worry only for a short time"],
    criteria: ["Not better explained by another disorder", "ICD-11 calls it hypochondriasis and places it with OCD-related disorders"],
    lookAlikes: [{ name: "Generalised anxiety disorder", tell: "Health is only one of many worries.", slug: "generalised-anxiety-disorder" }],
  },
  "functional-neurological-disorder": {
    features: ["Symptoms are not faked; the person cannot switch them off", "Can follow injury, illness or stress, but a stressor is not required for diagnosis"],
    criteria: ["ICD-11 calls it dissociative neurological symptom disorder"],
  },
  "dissociative-identity-disorder": {
    features: ["Identity changes may be seen by others or reported as voices, losing time, finding things one does not remember buying"],
    criteria: ["Disruption of identity with 2 or more distinct personality states", "Recurrent amnesia for everyday events, personal information or trauma", "Clear distress or impairment; in children not explained by imaginary playmates or play"],
    lookAlikes: [
      { name: "Schizophrenia", tell: "Voices in DID are often of child parts and inside the head; no thought disorder.", slug: "schizophrenia" },
      { name: "Borderline personality disorder", tell: "Unstable self without separate identity states and amnesia.", slug: "borderline-personality-disorder" },
    ],
  },
  "anorexia-nervosa": {
    aka: ["AN"],
    criteria: ["Specify restricting or binge-eating/purging type by the last 3 months", "ICD-11: BMI below 18.5 counts as significantly low in adults; below 14 is dangerously low"],
    lookAlikes: [{ name: "Major depressive disorder", tell: "Appetite loss without fear of weight gain.", slug: "major-depressive-disorder" }],
  },
  "bulimia-nervosa": {
    aka: ["BN"],
    features: ["Signs: swollen salivary glands, eroded teeth, calluses on knuckles (Russell's sign)"],
    criteria: ["Self-evaluation is unduly influenced by shape and weight", "Severity by compensatory episodes a week: mild 1 to 3, moderate 4 to 7, severe 8 to 13, extreme 14 or more"],
  },
  "binge-eating-disorder": {
    features: ["Binges happen in secret, often in the evening, after stress or dieting", "Common in people seeking weight-loss help; linked with obesity and diabetes", "No regular purging, fasting or over-exercise afterwards"],
    criteria: ["Recurrent binges: a large amount in a short time with loss of control", "At least 3 of 5 linked features (fast, uncomfortably full, not hungry, alone, guilty)"],
    lookAlikes: [
      { name: "Major depressive disorder", tell: "Overeating comes with low mood and is not a discrete binge.", slug: "major-depressive-disorder" },
      { name: "Night eating or medicine-related appetite gain", tell: "Eating after waking at night, or after starting olanzapine or similar." },
    ],
  },
  adhd: {
    features: ["Adults: lateness, unfinished work, impulsive spending, job changes, accidents"],
    criteria: ["ICD-11 gives no fixed symptom count and keeps onset in childhood"],
  },
  "autism-spectrum-disorder": {
    features: ["Early signs: little pointing or showing, not responding to name, loss of words, lining up toys", "Strengths are common: memory for detail, honesty, deep focus on interests"],
    lookAlikes: [{ name: "Language disorder", tell: "Language is delayed but social interest, gesture and play are typical." }],
  },
  "tourettes-disorder": {
    features: ["Coprolalia (swearing) is rare, not required"],
    criteria: ["Tics may wax and wane but persist more than 1 year since the first tic", "Not due to a substance (such as stimulants) or a medical condition (such as Huntington's disease)"],
    lookAlikes: [{ name: "Persistent (chronic) motor or vocal tic disorder", tell: "Motor or vocal tics, never both, for more than 1 year." }],
  },
  "oppositional-defiant-disorder": {
    features: ["Behaviour is often worst with parents or one teacher; may be calm with others"],
    criteria: ["Not only during psychosis, substance use, depression or bipolar disorder; DMDD criteria not met", "Severity by settings: mild 1, moderate 2, severe 3 or more"],
    lookAlikes: [{ name: "Disruptive mood dysregulation disorder", tell: "Severe outbursts with constant irritable mood in between.", slug: "disruptive-mood-dysregulation-disorder" }],
  },
  "conduct-disorder": {
    features: ["Limited prosocial emotions: little guilt or empathy, shallow feelings, unconcerned about performance"],
    criteria: ["Clear impairment in social, school or work functioning", "If 18 or older, antisocial personality disorder criteria are not met"],
    lookAlikes: [
      { name: "Oppositional defiant disorder", tell: "Defiance and anger without serious violation of others' rights.", slug: "oppositional-defiant-disorder" },
      { name: "ADHD", tell: "Impulsive rule-breaking without the deliberate harm; often both.", slug: "adhd" },
    ],
  },
  "alcohol-use-disorder": {
    criteria: ["Specify early remission (3 to 12 months without criteria apart from craving) or sustained remission (12 months or more)", "ICD-11 instead uses alcohol dependence (2 of 3: impaired control, rising priority, tolerance or withdrawal) and harmful pattern of use"],
    lookAlikes: [{ name: "Bipolar disorder", tell: "Heavy drinking only during manic or depressive episodes.", slug: "bipolar-i-disorder" }],
  },
  "opioid-use-disorder": {
    aka: ["Opioid dependence"],
    features: ["Intoxication: pinpoint pupils, drowsiness, slurred speech, slow breathing", "Injecting brings HIV, hepatitis C and abscess risk; overdose risk peaks after a break in use (lost tolerance)"],
    criteria: ["Includes impaired control, social problems, risky use and physiological features", "Severity: mild 2 to 3, moderate 4 to 5, severe 6 or more", "Specify on maintenance therapy, or in a controlled environment"],
    lookAlikes: [{ name: "Other sedative use", tell: "Benzodiazepine or alcohol use: pupils not pinpoint; check urine screen." }],
  },
  "gambling-disorder": {
    aka: ["Pathological gambling", "Compulsive gambling"],
    features: ["Online betting, fantasy sports, card games and lotteries are common routes in India", "Debt, borrowing, stealing or selling family valuables to fund bets", "Suicide risk rises with debt and shame"],
    criteria: ["Severity: mild 4 to 5, moderate 6 to 7, severe 8 to 9 criteria", "ICD-11 also lists gaming disorder with the same structure"],
    lookAlikes: [{ name: "Social or professional gambling", tell: "Limited, planned losses without loss of control or harm." }],
  },
  delirium: {
    criteria: ["Specify hyperactive, hypoactive or mixed, and the cause (substance intoxication, withdrawal, medicine, medical condition)"],
  },
  "alzheimers-disease": {
    features: ["Insight fades: family notices more than the person", "Behaviour and mood changes: apathy, low mood, wandering, suspiciousness, sleep reversal"],
    criteria: ["Not better explained by cerebrovascular disease, another neurodegenerative disease, a substance or another disorder"],
  },
  "lewy-body-dementia": {
    features: ["REM sleep behaviour disorder (acting out dreams) often comes years before"],
    criteria: ["Not better explained by cerebrovascular disease or another disorder"],
    lookAlikes: [{ name: "Alzheimer's disease", tell: "Memory leads and progression is steady; hallucinations and parkinsonism come late.", slug: "alzheimers-disease" }],
  },
  "wernicke-korsakoff": {
    features: ["Also seen after vomiting in pregnancy, bariatric surgery, starvation and cancer", "Confabulation: fills memory gaps with stories, without intent to deceive"],
    criteria: ["History of heavy alcohol use or other cause of thiamine deficiency", "Memory loss out of proportion to other thinking skills, which may be relatively kept", "Not explained by delirium"],
    lookAlikes: [{ name: "Delirium", tell: "Attention and alertness are poor and fluctuate.", slug: "delirium" }],
  },
  "insomnia-disorder": {
    aka: ["Chronic insomnia", "Primary insomnia (older term)"],
    features: ["Lies in bed worrying about sleep; clock watching", "Naps, caffeine, alcohol and screen use maintain it"],
    criteria: ["Sleep difficulty at least 3 nights a week for at least 3 months", "Causes clear distress or daytime impairment"],
  },
  "borderline-personality-disorder": {
    criteria: ["Not limited to an episode of another disorder or a substance", "ICD-11: rate personality disorder by severity, with an optional borderline pattern specifier"],
  },
  "antisocial-personality-disorder": {
    features: ["Irresponsible with work and money; may use charm to exploit", "Self-harm and early death from violence or accidents are common"],
    criteria: ["Not only during schizophrenia or bipolar disorder"],
  },
  "narcissistic-personality-disorder": {
    features: ["Reacts to criticism with rage, shame or withdrawal", "Vulnerable type: outwardly shy but feels secretly special and easily slighted"],
    criteria: ["Pervasive across contexts, not only in one relationship", "ICD-11 has no named narcissistic type: rate severity, often with dissociality trait"],
    lookAlikes: [{ name: "Antisocial personality disorder", tell: "Exploitation for material gain with law-breaking, less need for admiration.", slug: "antisocial-personality-disorder" }],
  },
  "avoidant-personality-disorder": {
    features: ["Holds back in close relationships for fear of shame", "Sees self as socially inept and unappealing"],
    criteria: ["Avoids new activities because they may be embarrassing", "ICD-11: rate severity, often with negative affectivity and detachment traits"],
  },
  "obsessive-compulsive-personality-disorder": {
    features: ["Cannot discard worn-out objects; miserly towards self and others", "Rigid and stubborn; insists others do things exactly their way"],
    criteria: ["The traits feel right to the person (ego-syntonic) but cause conflict or loss", "ICD-11: rate severity with the anankastia trait"],
    lookAlikes: [{ name: "Hoarding disorder", tell: "Saving dominates and living space is cluttered.", slug: "hoarding-disorder" }],
  },
  "schizotypal-personality-disorder": {
    aka: ["Schizotypal disorder (ICD-11, in the psychosis chapter)"],
    features: ["Inappropriate or constricted affect", "No close friends other than family"],
    criteria: ["ICD-11 places schizotypal disorder in the schizophrenia spectrum, not personality"],
    lookAlikes: [
      { name: "Schizoid personality disorder", tell: "Detached but without odd beliefs or perceptions.", slug: "schizoid-personality-disorder" },
      { name: "Autism spectrum disorder", tell: "Social differences from early childhood, without magical thinking.", slug: "autism-spectrum-disorder" },
    ],
  },
  "dhat-syndrome": {
    aka: ["Semen loss anxiety", "Jiryan"],
    features: ["Often linked with guilt about masturbation or night emissions", "Leads to visits to unqualified practitioners and costly remedies"],
    criteria: ["Ask what the person believes is happening and what it means to them", "Check for erectile problems, early ejaculation and urinary symptoms"],
  },
};
