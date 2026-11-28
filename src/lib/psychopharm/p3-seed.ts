/**
 * P3 seed data: observer sub-tables: observation checklist (Part 4),
 * case-formulation notes (Part 6), therapy-planning (Part 8), vignettes
 * (Part 10). All "may"/educational, source-anchored, reviewer-gated.
 */
import { sourceTitle } from "./sources";

/** Part 4: a psychologist's in-session observation checklist. */
export const OBSERVATION_CHECKLIST = [
  { item: "Restlessness (can't sit still)", item_category: "psychomotor", explanation: "May be akathisia, which looks like anxiety but is a medicine effect; with suicidal talk, tell the prescriber the same day." },
  { item: "Tremor / stiffness", item_category: "motor", explanation: "Stiffness, slowness and tremor are movement effects of antipsychotics; a coarse tremor with unsteadiness on lithium is urgent." },
  { item: "Sleepiness in session", item_category: "sleep", explanation: "Yawning, dozing or slow replies may reflect a sedating medicine and its timing; note when the last dose was taken." },
  { item: "Affect", item_category: "mood", explanation: "Flattening or lability can shift with some medicines; note the baseline before the medicine started." },
  { item: "Speech speed", item_category: "psychomotor", explanation: "Slowing may reflect sedation or a psychomotor effect; fast, pressured speech may mean activation or the start of mania." },
  { item: "Psychomotor slowing", item_category: "psychomotor", explanation: "Look for slow movement, little arm swing or delayed replies; relevant to antipsychotics and benzodiazepines." },
  { item: "Eye contact", item_category: "engagement", explanation: "Changes can accompany sedation, activation, or the embarrassment of side effects such as drooling or weight gain." },
  { item: "Concentration", item_category: "cognitive", explanation: "Sedation or cognitive effects can reduce focus mid-session; shorter, concrete tasks may help." },
  { item: "Memory for the last session", item_category: "cognitive", explanation: "Gaps in what was agreed last time may reflect a sedating medicine; write key points down." },
  { item: "Missed or stopped tablets (reported)", item_category: "engagement", explanation: "Ask without judgement and pass it to the prescriber; side effects, cost and family beliefs are common reasons." },
  { item: "Weight change (reported)", item_category: "metabolic", explanation: "Many psychotropics can change weight and appetite; track over time and treat it as a real concern." },
  { item: "Sleep quality", item_category: "sleep", explanation: "Sedating and activating medicines change sleep timing and depth; a sudden drop in need for sleep with high energy needs the prescriber." },
  { item: "Appetite", item_category: "appetite", explanation: "Some medicines raise appetite markedly; stimulants and some antidepressants cut it." },
  { item: "Motivation", item_category: "motivation", explanation: "Low motivation can be a symptom, but also a medicine effect such as sedation or emotional blunting." },
  { item: "Thirst and passing more urine (reported)", item_category: "metabolic", explanation: "Common on lithium; excess thirst on olanzapine or clozapine can be a sign of raised blood sugar." },
];

/** Part 6: case-formulation friendly framing. */
export const CASE_FORMULATION = [
  {
    note: "When building a case formulation, consider whether an observation could also be influenced by medication, not as the cause, but as a contributor.",
    example: "A client appears emotionally flat. That may be depression, negative symptoms, parkinsonism from the medicine, or a mix. Frame it as a question for the team, not a conclusion.",
    class: "Antipsychotic",
  },
  {
    note: "Restlessness in a client on an antipsychotic belongs in the formulation as possible akathisia until the prescriber has seen it.",
    example: "Suresh, 24, paces the waiting area and says 'andar se bechaini hai' since his tablets were changed. Calling it anxiety and teaching breathing would miss a side effect linked with suicidal thoughts.",
    class: "Antipsychotic",
  },
  {
    note: "Consider whether reduced energy in a formulation reflects the medicine's sedation rather than a separate symptom.",
    example: "A drowsy, slow client on a sedating medicine may not have 'lost motivation': the medicine may be contributing, which the prescriber can review.",
    class: "Benzodiazepine",
  },
  {
    note: "Dependence can become part of the maintaining cycle: the tablet becomes a safety behaviour.",
    example: "Meera, 38, takes alprazolam 'just in case' before every bus ride. Her belief 'I can only travel with the tablet' keeps the fear going, and any change to the tablet is planned by the prescriber.",
    class: "Benzodiazepine",
  },
  {
    note: "Consider whether sleep or appetite change lines up with a medicine change, as that is a medicine signal, not necessarily a relapse.",
    example: "Weight gain that began with a new prescription is worth naming in the formulation as a possible medicine effect.",
    class: "Antidepressant",
  },
  {
    note: "Emotional blunting on an SSRI can look like residual depression; write both possibilities into the formulation.",
    example: "Kavita, 31, says after eight months on escitalopram, 'I am not sad, but nothing touches me.' Her depression scores are low, yet she has stopped enjoying music. The question goes to the prescriber.",
    class: "SSRI",
  },
];

/** Part 8: therapy-planning considerations (always "may", never "will"). */
export const THERAPY_PLANNING = [
  { therapy_type: "exposure", consideration: "Sedation may reduce participation, so plan shorter or lower-arousal exposure steps." },
  { therapy_type: "exposure", consideration: "A benzodiazepine taken just before exposure may blunt the learning; discuss timing with the prescriber rather than advising the client." },
  { therapy_type: "cbt", consideration: "Reduced concentration may call for shorter, more concrete exercises, more breaks and written summaries." },
  { therapy_type: "cbt", consideration: "Early side effects can feed catastrophic thoughts ('the tablets are poisoning me'); psychoeducation and a question list for the prescriber help." },
  { therapy_type: "dbt", consideration: "Memory difficulties may make written and mindfulness homework more concrete and repeated." },
  { therapy_type: "trauma", consideration: "Fatigue during trauma work may call for slower pacing and more stabilisation." },
  { therapy_type: "counselling", consideration: "Early sedation or activation may affect engagement; offer a lower-intensity opening." },
  { therapy_type: "counselling", consideration: "Adherence talks go better when the client's reasons for missing tablets are heard first; the prescriber hears the outcome." },
];

/** Part 10: illustrative vignettes (flagged as illustrative, never new claims). */
export const VIGNETTES = [
  {
    drug_class: "SSRI",
    scenario: "Rohan, 22, started sertraline two weeks ago. He says he feels 'more on edge' and cannot sit through lectures, and, when asked gently, that sex has changed. He also says that some nights he wishes he would not wake up.",
    expected: ["Possible early activation before the benefit builds", "Possible sexual side effect: ask directly", "New passive suicidal thoughts in a young person: ask about plans and tell the psychiatrist the same day"],
    explanation: "Early activation and sexual effects are common with SSRIs and differ from the original complaint. New suicidal thoughts in the first weeks, especially under 25, go to the psychiatrist the same day.",
  },
  {
    drug_class: "Antipsychotic",
    scenario: "Imran, 27, on haloperidol for a month, keeps standing up during the session, shifting from foot to foot, and says his body 'will not stay still'. His mother thinks he is becoming more ill.",
    expected: ["Possible akathisia, which can look like anxiety or agitation", "Ask about suicidal thoughts, which are linked with akathisia", "Tell the prescriber the same day; do not advise any change to the tablets"],
    explanation: "Akathisia is a movement effect worth naming; the family needs to hear that it is a side effect, and the prescriber decides any change.",
  },
  {
    drug_class: "Antipsychotic",
    scenario: "Lata, 34, on clozapine for a year, mentions she has not passed stool for four days and her belly feels tight and sore. She says it happens often and she will take a home remedy.",
    expected: ["Possible serious constipation on clozapine", "This is an emergency, not a home-remedy problem"],
    explanation: "Clozapine slows the gut, and severe constipation can become life-threatening. A swollen, painful belly or vomiting needs emergency care.",
  },
  {
    drug_class: "Benzodiazepine",
    scenario: "Mr Joshi, 61, reports feeling 'slow-brained' and drowsy since his clonazepam was changed, and his wife says he now has two pegs of whisky at night to sleep.",
    expected: ["Sedation effects on speed and memory", "Alcohol with a benzodiazepine raises the risk of oversedation and slow breathing: tell the prescriber the same day"],
    explanation: "Benzodiazepines act as brakes; a recent change may explain the sedation, and alcohol adds to it. Very drowsy and hard to wake is an emergency.",
  },
  {
    drug_class: "Mood stabilizer",
    scenario: "Hemant, 40, on lithium, arrives after two days of loose motions in the May heat. His hands shake coarsely, he sways when he walks and he loses track mid-sentence.",
    expected: ["Possible lithium toxicity", "Urgent medical care now; it is an emergency when confused or very unsteady"],
    explanation: "Fluid loss can push lithium levels up. Coarse tremor, unsteadiness and confusion point to toxicity, which needs medical care and a blood level at once, not a therapy session.",
  },
  {
    drug_class: "SNRI",
    scenario: "Pooja, 29, on venlafaxine, forgot her tablets on a two-day trip and now feels dizzy, tearful and has 'electric shocks' in her head. She is sure her depression is back.",
    expected: ["Possible discontinuation symptoms after missed doses", "Tell the prescriber, who guides what happens next; she need not change anything on her own"],
    explanation: "Short-acting antidepressants can bring quick discontinuation symptoms that look like relapse. The prescriber guides what happens next.",
  },
];

export function p3CitesFor(source: string) {
  return sourceTitle(source);
}