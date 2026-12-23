/**
 * One page per family of medicines: what the family shares, said once, and a
 * table that shows how its members differ. The medicine pages keep only what
 * is special to each (and the family's danger signs, which stay on every page).
 * The one picture here explains how the whole family works.
 */
import { AKATHISIA, CLOT, FAINT, HIGH_SUGAR, LITHIUM_NOW, LOW_MOOD, STROKE, BENZO_FITS, BENZO_MORE, DEPENDENCE, FALL, LIVER, LOW_SODIUM, MANIA, METABOLIC, NMS, OVERDOSE, PROLACTIN, RASH_NOW, SEROTONIN, SLEEPY_BREATH, SPASM, SPASM_BREATH, SUICIDE, TARDIVE, TCA_OVERDOSE, type TimeStep } from "./care";
import type { MedDiagram } from "./diagrams";
export { classHref } from "./class-href";
import { dangerParts, type DangerPart } from "./page";
import { FACTS } from "./facts";
import type { MedGroup } from "./types";

type Row = { id: string; best: string; problem: string; check: string };
export type MedClass = {
  id: string;
  name: string;
  /** What the family is for, in one line. */
  line: string;
  group: MedGroup;
  now: string[];
  sameDay: string[];
  slow: string[];
  notice: string[];
  rows: Row[];
  how: string;
  figure: string | null;
  time: TimeStep[];
  stopping: string[];
  pregnancy: string;
  tests: string[];
  myths: { myth: string; truth: string }[];
  /** Study module that teaches the family. */
  study: string;
};

export const CLASSES: MedClass[] = [
  {
    id: "ssri-snri",
    name: "SSRIs and SNRIs",
    line: "The first choice for depression, anxiety disorders and OCD.",
    group: "Antidepressants",
    now: [SEROTONIN, "Collapse, or a fit", OVERDOSE],
    sameDay: [SUICIDE, MANIA, LOW_SODIUM, "Unusual bruising or bleeding, above all with ibuprofen, aspirin or blood thinners"],
    slow: ["Blood pressure going up (SNRIs)", "Weight gain in some (paroxetine most)"],
    notice: ["Nausea, headache and poor sleep in the first two weeks", "More anxiety or jitters at first, before it gets better", "Sexual problems, often hidden: ask gently", "Feeling flat after some months"],
    rows: [
      { id: "sertraline", best: "Heart disease, pregnancy, breastfeeding", problem: "Loose stools", check: "Sodium in older people" },
      { id: "escitalopram", best: "Simple and well tolerated", problem: "Heart rhythm at high doses", check: "Lower top dose over 65" },
      { id: "citalopram", best: "Depression and panic", problem: "Heart rhythm at high doses", check: "Lower top dose over 65" },
      { id: "fluoxetine", best: "Young people, bulimia", problem: "Restless, poor sleep", check: "Many interactions" },
      { id: "paroxetine", best: "Panic, social anxiety", problem: "Hardest SSRI to stop; weight", check: "Avoid in pregnancy" },
      { id: "fluvoxamine", best: "OCD", problem: "Nausea", check: "Raises clozapine and caffeine" },
      { id: "venlafaxine", best: "When an SSRI has not worked", problem: "Hard to stop; sweating", check: "Blood pressure" },
      { id: "desvenlafaxine", best: "One simple dose, few interactions", problem: "Nausea", check: "Blood pressure, kidneys" },
      { id: "duloxetine", best: "Depression with nerve pain", problem: "Nausea", check: "Liver, alcohol" },
    ],
    how: "They block the pump that takes serotonin back into the nerve cell, so more of it stays in the gap. SNRIs do the same for noradrenaline. The pump is blocked within hours, but mood lifts over weeks, as the brain adapts.",
    figure: "ssri-synapse",
    time: [
      { when: "First 1 to 2 weeks", what: "Side effects come first, and often settle" },
      { when: "2 to 6 weeks", what: "Mood and anxiety begin to lift" },
      { when: "8 to 12 weeks", what: "OCD needs this long" },
      { when: "At least 6 months after feeling well", what: "Kept on, to prevent relapse" },
    ],
    stopping: ["Stopping suddenly can bring dizziness, 'electric shock' feelings, nausea and low mood. It is worst with paroxetine and venlafaxine, and mildest with fluoxetine.", "The doctor lowers the dose over weeks."],
    pregnancy: "Often continued when needed, because untreated depression also carries risk. Paroxetine is usually avoided. The baby is watched for some days after birth. Never stop on your own.",
    tests: ["Ask about past highs (mania) before starting", "First review within 1 week if aged 18 to 25 or at risk of suicide, otherwise within 2 weeks", "Blood pressure with SNRIs", "Sodium in older people, above all with water tablets"],
    myths: [
      { myth: "They are addictive.", truth: "There is no craving and no need for more and more. But the body adapts, so stopping suddenly feels bad." },
      { myth: "They change who you are.", truth: "They ease symptoms. If a person feels flat or unlike themselves, the doctor can change the dose or the medicine." },
      { myth: "Once you feel better you can stop.", truth: "Stopping early is a common cause of relapse." },
    ],
    study: "antidepressants",
  },
  {
    id: "other-antidepressants",
    name: "Tricyclics and other antidepressants",
    line: "For depression when an SSRI does not suit, and for pain, poor sleep or poor appetite.",
    group: "Antidepressants",
    now: [TCA_OVERDOSE, SEROTONIN, "Any fit, above all with bupropion", "A painful erection, or one lasting over 4 hours (trazodone)"],
    sameDay: [SUICIDE, MANIA, FAINT, `${LIVER}, above all with agomelatine`],
    slow: ["Weight gain (mirtazapine, tricyclics)", "Blood pressure going up (bupropion)"],
    notice: ["Tricyclics: dry mouth, constipation, blurred sight, sleepiness", "Mirtazapine: sleepy and hungry", "Bupropion: restless, poor sleep", "Dizziness on standing, above all in older people"],
    rows: [
      { id: "mirtazapine", best: "Poor sleep and appetite", problem: "Weight gain", check: "Fever or sore throat: blood count" },
      { id: "bupropion", best: "Low energy; stopping smoking", problem: "Can cause fits", check: "Past fits, eating disorder" },
      { id: "trazodone", best: "Sleep, at low doses", problem: "Dizziness, falls", check: "Erection over 4 hours: hospital" },
      { id: "agomelatine", best: "Sleep pattern out of step", problem: "Liver", check: "Liver tests on schedule" },
      { id: "vortioxetine", best: "Poor concentration in depression", problem: "Nausea", check: "Lower dose with bupropion" },
      { id: "amitriptyline", best: "Nerve pain, migraine", problem: "Dry mouth, sleepiness", check: "Small supplies: overdose kills" },
      { id: "nortriptyline", best: "Nerve pain, with fewer side effects", problem: "Dry mouth", check: "Small supplies; blood level" },
      { id: "imipramine", best: "Older medicine for depression", problem: "Dry mouth, dizziness", check: "Small supplies; heart tracing" },
      { id: "clomipramine", best: "OCD, when SSRIs fail", problem: "Fits at high doses", check: "Heart tracing" },
      { id: "dosulepin", best: "Rarely a good choice today", problem: "Very sleepy", check: "Most dangerous in overdose" },
    ],
    how: "Tricyclics block the serotonin and noradrenaline pumps like an SNRI, and many other receptors too. Those extra blocks cause most of the side effects, and the block of sodium channels in the heart makes an overdose deadly. The other medicines here each work in their own way.",
    figure: "tca-synapse",
    time: [
      { when: "First days", what: "Sleepiness, dry mouth or dizziness" },
      { when: "2 to 6 weeks", what: "Mood lifts. Pain can ease sooner" },
    ],
    stopping: ["The doctor lowers the dose over weeks.", "Agomelatine and bupropion cause few stopping symptoms, but plan it with the doctor."],
    pregnancy: "Used only when needed. An SSRI such as sertraline is often preferred. Never stop on your own.",
    tests: ["Suicide risk before every supply of a tricyclic", "Heart tracing (ECG) with tricyclics if over 50 or with heart disease", "Liver tests with agomelatine", "Weight with mirtazapine"],
    myths: [
      { myth: "Older medicines are safer because they are well known.", truth: "Tricyclics are far more dangerous in overdose than SSRIs." },
      { myth: "Low-dose amitriptyline means the person is depressed.", truth: "Low doses are mostly for pain, headache or sleep. Ask why it was given." },
    ],
    study: "antidepressants",
  },
  {
    id: "antipsychotics",
    name: "Antipsychotics",
    line: "For psychosis, mania and severe agitation. Some also help bipolar depression.",
    group: "Antipsychotics",
    now: [NMS, SPASM_BREATH, STROKE, CLOT, `On olanzapine, quetiapine or clozapine: ${HIGH_SUGAR[0].toLowerCase()}${HIGH_SUGAR.slice(1)}`, "On clozapine: a swollen or painful belly with no stools", OVERDOSE],
    sameDay: [SPASM, AKATHISIA, FAINT, "On clozapine: fever, sore throat or mouth ulcers"],
    slow: [METABOLIC, PROLACTIN, TARDIVE],
    notice: ["Stiffness, slowness, a face with little expression: can look like depression", "Restlessness and pacing: can look like anxiety", "Sleepiness and large appetite", "Missed periods or sexual problems, often kept secret"],
    rows: [
      { id: "olanzapine", best: "Fast and strong", problem: "Weight, diabetes", check: "Weight, sugar" },
      { id: "risperidone", best: "Works well, low cost", problem: "Prolactin: missed periods", check: "Periods, stiffness" },
      { id: "paliperidone", best: "Monthly injection", problem: "Prolactin", check: "Kidneys" },
      { id: "quetiapine", best: "Bipolar depression, Parkinson's", problem: "Sleepy, dizzy", check: "Weight, blood pressure" },
      { id: "aripiprazole", best: "Little weight gain", problem: "Restlessness", check: "New gambling or spending" },
      { id: "lurasidone", best: "Little weight gain; bipolar depression", problem: "Restlessness", check: "Taken with a meal" },
      { id: "amisulpride", best: "Lack of drive, at low doses", problem: "Prolactin", check: "Kidneys, heart tracing" },
      { id: "clozapine", best: "When two others have failed", problem: "White cells, heart, bowel", check: "Blood count; constipation" },
      { id: "haloperidol", best: "Emergencies", problem: "Stiffness, spasm", check: "Movements" },
      { id: "chlorpromazine", best: "Strongly calming", problem: "Low blood pressure, sunburn", check: "Blood pressure" },
      { id: "trifluoperazine", best: "Very low cost", problem: "Stiffness", check: "Is the added tablet needed?" },
      { id: "flupentixol", best: "Depot injection", problem: "Stiffness, restlessness", check: "Movements" },
      { id: "zuclopenthixol", best: "Calming depot injection", problem: "Sleepiness, stiffness", check: "Two injections, similar names" },
      { id: "fluphenazine", best: "Low-cost depot injection", problem: "Stiffness after each injection", check: "Movements" },
      { id: "levosulpiride", best: "Not for psychosis: a stomach tablet", problem: "Stiffness, missed periods", check: "Ask about gas tablets" },
    ],
    how: "They turn down dopamine signals at D2 receptors. In one brain pathway that eases voices and fixed false beliefs. In the others the same action causes stiffness, high prolactin and feeling flat. Newer ones also block serotonin 2A, which softens the stiffness.",
    figure: "d2-block-pathways",
    time: [
      { when: "First days", what: "Calmer and sleepier. Spasm and restlessness can start" },
      { when: "2 to 6 weeks", what: "Voices and fixed false beliefs ease" },
      { when: "Months to years", what: "Prevents relapse. Weight, sugar and movements are checked" },
    ],
    stopping: ["Relapse can come weeks or months after stopping, so the person may feel that stopping was fine.", "The doctor lowers the dose slowly. After an injection the medicine stays for months."],
    pregnancy: "Often continued when needed, because relapse is also a risk. Blood sugar is checked. The baby may be stiff or sleepy at first and is watched. Never stop on your own.",
    tests: ["Weight and waist, blood sugar and blood fats at the start, at 3 months, then at least yearly", "Movements at every visit", "Periods, breast changes and sexual function: ask", "Heart tracing (ECG) if there is heart risk", "Blood count on schedule with clozapine"],
    myths: [
      { myth: "They are only to make people quiet.", truth: "Sleepiness is a side effect. The aim is less fear, fewer voices and a normal day." },
      { myth: "Injections are a punishment.", truth: "They free a person from daily tablets. Many people choose them." },
      { myth: "Restlessness means the illness is worse.", truth: "It is often akathisia, a side effect that can be treated." },
    ],
    study: "antipsychotics",
  },
  {
    id: "mood-stabilisers",
    name: "Mood stabilisers",
    line: "For bipolar disorder: they treat mania and prevent new highs and lows.",
    group: "Mood stabilisers",
    now: [`On lithium: ${LITHIUM_NOW[0].toLowerCase()}${LITHIUM_NOW.slice(1)}`, RASH_NOW, "On valproate: confused, or severe tummy pain with vomiting", OVERDOSE],
    sameDay: ["On lithium: vomiting, loose motions, fever, or shaking that gets worse. Ask before taking the next dose", "Any new rash with lamotrigine, carbamazepine or oxcarbazepine: before the next dose", LOW_MOOD, "A pregnancy, or plans for one", LIVER],
    slow: ["Lithium: thyroid, kidneys, calcium", "Valproate: weight, periods, thinning hair", "Carbamazepine, oxcarbazepine: low sodium"],
    notice: ["Lithium: fine shaking of the hands, thirst", "Valproate: weight gain, thinning hair", "Carbamazepine: dizziness, double vision", "Missing the highs: a common hidden reason for stopping"],
    rows: [
      { id: "lithium", best: "Prevents highs and lows; lowers suicide", problem: "Safe range is narrow", check: "Blood level, kidneys, thyroid" },
      { id: "valproate", best: "Mania and mixed states", problem: "Harms an unborn baby", check: "Contraception, liver" },
      { id: "lamotrigine", best: "Prevents bipolar depression", problem: "Severe rash", check: "Skin, for 8 weeks" },
      { id: "carbamazepine", best: "Mania, second choice", problem: "Weakens other medicines and the pill", check: "Gene test, sodium, blood count" },
      { id: "oxcarbazepine", best: "Epilepsy; mood, limited evidence", problem: "Low sodium", check: "Sodium" },
    ],
    how: "Lithium works inside the nerve cell and calms overactive signals. The others were first epilepsy medicines: they block sodium channels in cells that fire too fast.",
    figure: "mood-stabiliser-targets",
    time: [
      { when: "1 to 3 weeks", what: "Mania settles. An antipsychotic is often added at first" },
      { when: "About 6 weeks", what: "Lamotrigine reaches its working dose" },
      { when: "Months to years", what: "Prevents new episodes" },
    ],
    stopping: ["Stopping lithium suddenly brings a high risk of mania and suicide within months.", "In epilepsy, stopping suddenly can bring on fits.", "A rash needs a doctor the same day, before the next dose. With fever, blisters or sore eyes, hospital now."],
    pregnancy: "Plan before pregnancy. Valproate is avoided in girls and women who could become pregnant. Carbamazepine and oxcarbazepine weaken the pill. Lithium needs a specialist plan. Never stop on your own.",
    tests: ["Lithium: level 5 to 7 days after each change, then regularly; kidney, thyroid, calcium and weight every 6 months", "Valproate: liver and blood count, weight, contraception", "Carbamazepine: gene test (HLA-B*15:02) where available, blood count, sodium, liver"],
    myths: [
      { myth: "Lithium is only for very severe illness.", truth: "It has the best evidence of all for preventing relapse and suicide." },
      { myth: "Drinking less water keeps lithium in balance.", truth: "It is the other way round. Too little water makes lithium build up." },
      { myth: "No symptoms means no need for the tablets.", truth: "Feeling well is what the medicine is doing." },
    ],
    study: "stabilisers",
  },
  {
    id: "calming-sleep",
    name: "Calming and sleep medicines",
    line: "For short-term severe anxiety, poor sleep, alcohol withdrawal and catatonia.",
    group: "Anxiety and sleep",
    now: [SLEEPY_BREATH, BENZO_FITS, "Driving or leaving home while asleep", "On pregabalin or gabapentin: swelling of the face, lips or tongue, or trouble breathing", OVERDOSE],
    sameDay: [BENZO_MORE, FALL, "Doing things at night that the person does not remember", "Wheezing on propranolol: hospital now if breathing is hard"],
    slow: [DEPENDENCE, "Poor memory with long use"],
    notice: ["Calm within the hour, then sleepiness and slow thinking", "Anxiety that returns between doses: often the medicine wearing off", "Gaps in memory, so therapy may not stick", "Asking for the next supply early"],
    rows: [
      { id: "lorazepam", best: "Catatonia, emergencies, liver disease", problem: "Habit within weeks", check: "Breathing after injections" },
      { id: "clonazepam", best: "Panic, for a few weeks", problem: "Often continued for years", check: "Is there an end date?" },
      { id: "alprazolam", best: "Rarely a good choice", problem: "Fast habit, sharp return of anxiety", check: "A plan to stop" },
      { id: "etizolam", best: "Rarely a good choice", problem: "Same as alprazolam; hidden in mixed strips", check: "Read every strip" },
      { id: "diazepam", best: "Coming off other sedatives", problem: "Builds up in older people", check: "Liver" },
      { id: "chlordiazepoxide", best: "Alcohol withdrawal", problem: "Too sleepy", check: "Thiamine is given too" },
      { id: "clobazam", best: "Epilepsy", problem: "Sleepiness", check: "Never miss doses in epilepsy" },
      { id: "zolpidem", best: "Falling asleep, a few nights", problem: "Acts done while asleep", check: "Falls" },
      { id: "zopiclone", best: "Sleep, up to 4 weeks", problem: "Bitter taste, morning sleepiness", check: "Falls" },
      { id: "melatonin", best: "Sleep timing, children with autism or ADHD", problem: "Mild headache", check: "Fixed time each evening" },
      { id: "propranolol", best: "Shaking, racing heart, restlessness", problem: "Slow pulse", check: "Asthma: avoid" },
      { id: "buspirone", best: "Worry, with no habit", problem: "Slow to work", check: "Taken every day" },
      { id: "pregabalin", best: "Worry and nerve pain", problem: "Misuse, weight", check: "Opioids: dangerous" },
      { id: "gabapentin", best: "Nerve pain", problem: "Misuse, sleepiness", check: "Kidneys; opioids" },
      { id: "hydroxyzine", best: "Short anxiety, itching", problem: "Sleepiness", check: "Heart rhythm" },
    ],
    how: "Most of them (benzodiazepines, etizolam, zolpidem, zopiclone) make GABA, the brain's own brake, work harder. The brain answers by turning its brake down, which is why the effect fades and stopping feels bad. Melatonin, propranolol, buspirone, pregabalin and hydroxyzine work in other ways.",
    figure: "benzo-gabaa",
    time: [
      { when: "Within an hour", what: "Calm or sleep" },
      { when: "2 to 4 weeks", what: "The body gets used to it. The plan is to stop before this" },
      { when: "Buspirone: 2 to 4 weeks", what: "It starts to work only then" },
    ],
    stopping: ["After regular use, never stop a benzodiazepine suddenly: it can cause fits.", "The doctor may change to a long-acting one, then lower it by small steps over weeks or months.", "Therapy for anxiety or sleep during this time makes success more likely."],
    pregnancy: "Avoid benzodiazepines and sleeping tablets if possible: the baby can be sleepy and slow to breathe. Do not stop suddenly after regular use. Ask the doctor.",
    tests: ["Why was it started, and when will it stop?", "Alcohol, opioids and other sedatives", "Driving and work with machines", "Falls in older people"],
    myths: [
      { myth: "A small dose cannot cause a habit.", truth: "Daily use for weeks can, even at small doses." },
      { myth: "If anxiety returns on stopping, the person needs it for life.", truth: "It is often withdrawal, which passes with a slower plan." },
    ],
    study: "stabilisers",
  },
  {
    id: "adhd-dementia-addiction",
    name: "ADHD, dementia, addiction and side effect medicines",
    line: "Medicines with one special job each.",
    group: "ADHD, dementia and addiction",
    now: ["Very drowsy or slow breathing on buprenorphine or methadone", "Severe reaction after alcohol on disulfiram: vomiting, chest pain, breathlessness", "Collapse, or a very slow pulse", OVERDOSE],
    sameDay: ["A fall or feeling faint on a dementia medicine. Hospital now if the person has fainted", "New suicidal thoughts in a young person on atomoxetine", "Any opioid use while on naltrexone", LIVER],
    slow: ["Growth, pulse and blood pressure (ADHD medicines)", "Weight loss (dementia medicines)", "Poor memory (trihexyphenidyl)"],
    notice: ["ADHD: better focus; less appetite, late sleep", "Dementia: the change is small, and slower decline is the aim", "Addiction: less craving, a steadier day", "Side effect medicines: less stiffness; dry mouth, forgetfulness"],
    rows: [
      { id: "methylphenidate", best: "ADHD: works the same day", problem: "Appetite, sleep", check: "Height, weight, pulse" },
      { id: "atomoxetine", best: "ADHD with tics or misuse risk", problem: "Nausea; slow to work", check: "Mood, pulse" },
      { id: "clonidine", best: "ADHD with tics; opioid withdrawal", problem: "Sleepy, low blood pressure", check: "Never stop suddenly" },
      { id: "donepezil", best: "Alzheimer's: once a day", problem: "Upset stomach, slow pulse", check: "Pulse" },
      { id: "rivastigmine", best: "Parkinson's dementia; skin patch", problem: "Vomiting, weight loss", check: "Weight; missed days" },
      { id: "memantine", best: "Moderate to severe Alzheimer's", problem: "Dizziness", check: "Kidneys" },
      { id: "naltrexone", best: "Alcohol: cuts craving", problem: "Severe withdrawal if opioids are present", check: "Opioid free first; liver" },
      { id: "acamprosate", best: "Alcohol: staying sober", problem: "Loose stools", check: "Kidneys" },
      { id: "disulfiram", best: "Alcohol: a warning that works if supervised", problem: "Reaction with any alcohol", check: "Consent, heart, liver" },
      { id: "buprenorphine", best: "Opioid dependence: main choice in India", problem: "Withdrawal if started too early", check: "Other sedatives" },
      { id: "methadone", best: "Opioid dependence: supervised daily", problem: "Overdose in the first two weeks", check: "Sleepiness, heart tracing" },
      { id: "trihexyphenidyl", best: "Stiffness from antipsychotics", problem: "Memory, misuse", check: "Is it still needed?" },
      { id: "promethazine", best: "Spasm; calming with haloperidol", problem: "Very sleepy", check: "Breathing after injections" },
    ],
    how: "These medicines do not share one way of working. ADHD medicines raise dopamine and noradrenaline in the frontal brain. Dementia medicines protect the memory messenger acetylcholine. Addiction medicines block, replace or calm the reward system. Each medicine's own page has its picture.",
    figure: null,
    time: [
      { when: "Within an hour", what: "Methylphenidate, clonidine, promethazine" },
      { when: "6 to 12 weeks", what: "Atomoxetine, full effect" },
      { when: "Months to years", what: "Dementia and addiction treatment" },
    ],
    stopping: ["Clonidine: never stop suddenly, because blood pressure can shoot up.", "Buprenorphine and methadone: leaving treatment early is when most overdoses happen.", "Naltrexone: after stopping, an old opioid dose can kill."],
    pregnancy: "Opioid treatment goes on in pregnancy with a specialist. Disulfiram is avoided. For the rest, talk to the doctor early.",
    tests: ["ADHD: height, weight, pulse, blood pressure", "Dementia: pulse, weight", "Addiction: other sedatives, liver, kidneys"],
    myths: [
      { myth: "Buprenorphine or methadone is one addiction for another.", truth: "It is treatment. It cuts deaths and lets people work and care for their families." },
      { myth: "ADHD medicine makes children drug users.", truth: "Treated ADHD does not raise that risk. Tablets must still be locked away." },
      { myth: "Disulfiram can be mixed in food.", truth: "Never. It can kill, and it breaks trust and the law on consent." },
    ],
    study: "medicine-profiles",
  },
];

export function classById(id: string): MedClass | undefined {
  return CLASSES.find((c) => c.id === id);
}
/** The family page a medicine belongs to. */
export function classOf(medId: string): MedClass | undefined {
  return CLASSES.find((c) => c.rows.some((r) => r.id === medId));
}

/** A class page as data: the website and the app draw exactly this. */
export type ClassPage = {
  id: string;
  name: string;
  line: string;
  group: MedGroup;
  danger: DangerPart[];
  notice: string[];
  rows: { id: string; name: string; best: string; problem: string; check: string }[];
  how: string;
  diagrams: MedDiagram[];
  time: TimeStep[];
  stopping: string[];
  folds: { id: "pregnancy" | "tests" | "myths"; title: string; brief: string; points: string[]; facts: { label: string; text: string }[] }[];
};

export function classPage(id: string): ClassPage | null {
  const c = classById(id);
  if (!c) return null;
  const name = (m: string) => FACTS.find((x) => x.id === m)?.name ?? m;
  return {
    id: c.id,
    name: c.name,
    line: c.line,
    group: c.group,
    danger: dangerParts(c),
    notice: c.notice,
    rows: c.rows.map((r) => ({ ...r, name: name(r.id) })),
    how: c.how,
    diagrams: c.figure ? [{ kind: "figure", id: c.figure, title: null }] : [],
    time: c.time,
    stopping: c.stopping,
    folds: [
      { id: "pregnancy", title: "Pregnancy", brief: "Plan early, with the doctor", points: [c.pregnancy], facts: [] },
      { id: "tests", title: "Tests and checks", brief: "What is checked, and when", points: c.tests, facts: [] },
      { id: "myths", title: "Common myths", brief: "What families often believe", points: [], facts: c.myths.map((m) => ({ label: m.myth, text: m.truth })) },
    ],
  };
}

/** Name, line and address of every class page, for the medicines list. */
export const classIndex = () => CLASSES.map((c) => ({ id: c.id, name: c.name, line: c.line, group: c.group }));
