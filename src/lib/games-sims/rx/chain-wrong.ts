/**
 * Fixed wrong options for a medicine chain's side effect and check steps.
 *
 * They used to be drawn from other medicines' pages, so a true fact that the
 * asked medicine's short page did not mention was marked wrong. Each option
 * here is a real fact about ANOTHER medicine, and `notFor` lists every
 * medicine it is true for, or could be argued for (checked against the
 * official product labels). A medicine never gets an option that names it
 * there; the test in rx.test.ts holds this.
 */
/** `whose`: said to a student who picks it, so the wrong pick still teaches something. */
type Line = { text: string; notFor: string[]; whose: string };

const lines = <K extends string>(x: Record<K, Line>) => x;

const BENZOS = ["lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide", "etizolam", "clobazam"];
const OPIOID = ["naltrexone", "buprenorphine", "methadone"];

export const AE_LINES = lines({
  flush: { text: "Flushing and vomiting after any alcohol", notFor: ["disulfiram", "chlordiazepoxide", "duloxetine", "buspirone"], whose: "That is what disulfiram does when alcohol is taken." },
  cheese: { text: "Dangerous blood pressure rise after aged cheese", notFor: ["venlafaxine", "desvenlafaxine", "bupropion", "atomoxetine", "methylphenidate", "buspirone"], whose: "That belongs to the older MAOI antidepressants." },
  // Enzyme changers can end an opioid's effect in someone who takes one.
  opioidwd: { text: "Sudden opioid withdrawal", notFor: [...OPIOID, "carbamazepine", "fluvoxamine", "fluoxetine", "paroxetine", "bupropion", "duloxetine", "sertraline", "citalopram"], whose: "That is what naltrexone does in someone who still takes opioids." },
  water: { text: "Passing litres of pale urine (the kidneys stop holding water)", notFor: ["lithium", "quetiapine", "olanzapine", "clozapine", "valproate", "memantine"], whose: "That is a lithium effect on the kidneys." },
  highna: { text: "High sodium", notFor: ["lithium", "valproate", "clozapine"], whose: "That can follow the water loss lithium causes." },
  calcium: { text: "High calcium from overactive parathyroid glands", notFor: ["lithium", "paroxetine", "acamprosate"], whose: "That is a lithium effect." },
  pinpoint: { text: "Pinpoint pupils", notFor: [...OPIOID, "venlafaxine", "chlorpromazine", "trifluoperazine", "buspirone", "pregabalin", "olanzapine", "quetiapine", "oxcarbazepine", "donepezil", "clozapine", "risperidone", "clonidine", "rivastigmine", "zuclopenthixol", "fluphenazine", "levosulpiride", "promethazine", "gabapentin"], whose: "Pinpoint pupils point to opioids." },
  breath: { text: "Slowed breathing at usual doses", notFor: [...BENZOS, "buprenorphine", "zolpidem", "pregabalin", "disulfiram", "propranolol", "olanzapine", "clozapine", "chlorpromazine", "quetiapine", "methadone", "zopiclone", "gabapentin", "promethazine", "hydroxyzine", "clonidine", "fluphenazine"], whose: "That is the danger with opioids, and with sleeping tablets on top of them." },
  pulse: { text: "Slowed pulse", notFor: ["donepezil", "propranolol", "lithium", "clozapine", "trazodone", "escitalopram", "trihexyphenidyl", "clonidine", "rivastigmine", "methadone", "citalopram", "levosulpiride"], whose: "That fits donepezil or propranolol." },
  benzowd: { text: "Dependence with withdrawal seizures", notFor: [...BENZOS, "zolpidem", "pregabalin", "bupropion", "buprenorphine", "clomipramine", "zopiclone", "gabapentin", "methadone", "clonidine"], whose: "That fits benzodiazepines such as alprazolam." },
  injection: { text: "Heavy sedation and delirium after a long-acting injection", notFor: ["olanzapine", "zuclopenthixol", "fluphenazine", "promethazine"], whose: "That is the rare reaction to the long acting olanzapine injection." },
  sidevision: { text: "Lasting loss of side vision", notFor: ["lithium", "pregabalin", "chlorpromazine", "trifluoperazine", "disulfiram", "clonazepam", "quetiapine", "fluphenazine", "promethazine", "gabapentin", "clobazam"], whose: "That belongs to vigabatrin, an epilepsy medicine." },
  sugar: { text: "Hides the warning signs of low blood sugar", notFor: ["propranolol", "sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "alprazolam", "disulfiram", "citalopram", "clonidine", "methadone"], whose: "That is what propranolol can do in someone with diabetes." },
  loss: { text: "Loss of appetite and marked weight loss", notFor: ["sertraline", "fluoxetine", "bupropion", "methylphenidate", "atomoxetine", "donepezil", "duloxetine", "venlafaxine", "valproate", "naltrexone", "lithium", "amitriptyline", "imipramine", "citalopram", "rivastigmine", "dosulepin", "nortriptyline", "clonidine", "methadone", "levosulpiride"], whose: "That fits stimulants such as methylphenidate." },
  drool: { text: "Constant drooling", notFor: ["clozapine", "paroxetine", "venlafaxine", "mirtazapine", "trazodone", "bupropion", "clomipramine", "haloperidol", "risperidone", "paliperidone", "aripiprazole", "lurasidone", "clonazepam", "donepezil", "rivastigmine", "zuclopenthixol", "fluphenazine", "levosulpiride", "clobazam", "etizolam", "citalopram", "gabapentin"], whose: "That is a common clozapine problem." },
});

export const MON_LINES = lines({
  hla: { text: "HLA-B*1502 test before the first dose", notFor: ["carbamazepine", "oxcarbazepine", "lamotrigine"], whose: "That test is done before carbamazepine." },
  white: { text: "White cell count every week for 18 weeks", notFor: ["clozapine", "carbamazepine", "mirtazapine", "valproate", "fluphenazine", "zuclopenthixol", "dosulepin", "nortriptyline", "promethazine"], whose: "That is the blood check for clozapine." },
  troponin: { text: "Troponin (a heart test) every week for 4 weeks", notFor: ["clozapine"], whose: "That is a heart check when clozapine is started." },
  level: { text: "Blood level 12 hours after the last dose", notFor: ["lithium", "clozapine", "valproate", "carbamazepine", "lamotrigine", "amitriptyline", "imipramine", "clomipramine", "haloperidol", "nortriptyline", "dosulepin", "citalopram", "methadone", "fluphenazine", "gabapentin", "clobazam"], whose: "That is how a lithium level is taken." },
  thyroid: { text: "Thyroid and calcium blood tests every 6 months", notFor: ["lithium", "quetiapine", "carbamazepine", "valproate", "oxcarbazepine"], whose: "Those checks are for lithium." },
  field: { text: "Side vision test every 6 months", notFor: ["chlorpromazine", "trifluoperazine", "lithium", "pregabalin", "quetiapine", "fluphenazine", "promethazine", "gabapentin"], whose: "That check is for vigabatrin, an epilepsy medicine." },
  cheese: { text: "A diet with no aged cheese", notFor: [], whose: "That diet is for the older MAOI antidepressants." },
  injection: { text: "Three hours of watching after every injection", notFor: ["olanzapine", "zuclopenthixol", "fluphenazine", "promethazine"], whose: "That is for the long acting olanzapine injection." },
  cows: { text: "Opioid withdrawal score before the first dose", notFor: [...OPIOID, "clonidine"], whose: "That is done before starting buprenorphine." },
  asthma: { text: "Asthma history before the first dose", notFor: ["propranolol", "donepezil", "chlorpromazine", "trifluoperazine", "zolpidem", "buprenorphine", "pregabalin", ...BENZOS, "rivastigmine", "methadone", "zopiclone", "promethazine", "hydroxyzine", "gabapentin", "clonidine", "fluphenazine"], whose: "That is asked before propranolol." },
  prevention: { text: "A signed pregnancy prevention plan every year", notFor: ["valproate", "carbamazepine", "paroxetine"], whose: "That plan is for valproate." },
  clotting: { text: "Clotting test (INR) every week", notFor: ["valproate"], whose: "That test is for warfarin, a blood thinner." },
});

export type AeKey = keyof typeof AE_LINES;
export type MonKey = keyof typeof MON_LINES;
type Three<K> = [K, K, K];

/** Three wrong side effects and three wrong checks for each medicine. */
export const CHAIN_WRONG: Record<string, { ae: Three<AeKey>; mon: Three<MonKey> }> = {
  sertraline: { ae: ["cheese", "highna", "pinpoint"], mon: ["hla", "white", "asthma"] },
  escitalopram: { ae: ["flush", "pinpoint", "calcium"], mon: ["thyroid", "cows", "white"] },
  fluoxetine: { ae: ["cheese", "highna", "pinpoint"], mon: ["white", "level", "field"] },
  paroxetine: { ae: ["flush", "highna", "pinpoint"], mon: ["hla", "level", "cheese"] },
  fluvoxamine: { ae: ["cheese", "pinpoint", "water"], mon: ["white", "field", "thyroid"] },
  venlafaxine: { ae: ["flush", "highna", "calcium"], mon: ["hla", "thyroid", "asthma"] },
  desvenlafaxine: { ae: ["flush", "breath", "highna"], mon: ["level", "cows", "white"] },
  duloxetine: { ae: ["highna", "cheese", "pinpoint"], mon: ["white", "thyroid", "cows"] },
  mirtazapine: { ae: ["loss", "opioidwd", "cheese"], mon: ["troponin", "prevention", "asthma"] },
  bupropion: { ae: ["breath", "pinpoint", "water"], mon: ["thyroid", "level", "hla"] },
  trazodone: { ae: ["cheese", "highna", "opioidwd"], mon: ["white", "field", "prevention"] },
  amitriptyline: { ae: ["drool", "pinpoint", "highna"], mon: ["thyroid", "cheese", "prevention"] },
  imipramine: { ae: ["drool", "pinpoint", "highna"], mon: ["hla", "cows", "thyroid"] },
  clomipramine: { ae: ["cheese", "pinpoint", "highna"], mon: ["field", "cows", "prevention"] },
  agomelatine: { ae: ["cheese", "opioidwd", "breath"], mon: ["white", "level", "asthma"] },
  vortioxetine: { ae: ["highna", "cheese", "flush"], mon: ["white", "troponin", "cows"] },
  haloperidol: { ae: ["flush", "water", "sugar"], mon: ["injection", "thyroid", "hla"] },
  chlorpromazine: { ae: ["cheese", "opioidwd", "water"], mon: ["hla", "cows", "prevention"] },
  trifluoperazine: { ae: ["flush", "opioidwd", "calcium"], mon: ["cows", "thyroid", "level"] },
  risperidone: { ae: ["water", "opioidwd", "injection"], mon: ["asthma", "cheese", "hla"] },
  paliperidone: { ae: ["injection", "flush", "sidevision"], mon: ["asthma", "troponin", "prevention"] },
  olanzapine: { ae: ["loss", "cheese", "opioidwd"], mon: ["hla", "troponin", "cows"] },
  quetiapine: { ae: ["opioidwd", "loss", "cheese"], mon: ["troponin", "asthma", "hla"] },
  aripiprazole: { ae: ["breath", "injection", "flush"], mon: ["hla", "cows", "asthma"] },
  amisulpride: { ae: ["water", "flush", "opioidwd"], mon: ["troponin", "cheese", "hla"] },
  lurasidone: { ae: ["opioidwd", "sugar", "cheese"], mon: ["troponin", "level", "prevention"] },
  clozapine: { ae: ["loss", "opioidwd", "cheese"], mon: ["hla", "field", "cows"] },
  flupentixol: { ae: ["flush", "injection", "water"], mon: ["cows", "troponin", "cheese"] },
  trihexyphenidyl: { ae: ["drool", "pinpoint", "opioidwd"], mon: ["troponin", "clotting", "hla"] },
  lithium: { ae: ["flush", "opioidwd", "cheese"], mon: ["hla", "white", "asthma"] },
  valproate: { ae: ["flush", "opioidwd", "calcium"], mon: ["troponin", "cheese", "field"] },
  carbamazepine: { ae: ["water", "highna", "cheese"], mon: ["troponin", "cows", "asthma"] },
  oxcarbazepine: { ae: ["water", "flush", "calcium"], mon: ["troponin", "cheese", "field"] },
  lamotrigine: { ae: ["water", "opioidwd", "flush"], mon: ["troponin", "thyroid", "cheese"] },
  lorazepam: { ae: ["cheese", "water", "opioidwd"], mon: ["white", "thyroid", "hla"] },
  clonazepam: { ae: ["flush", "calcium", "opioidwd"], mon: ["field", "level", "troponin"] },
  alprazolam: { ae: ["cheese", "water", "sidevision"], mon: ["thyroid", "hla", "troponin"] },
  diazepam: { ae: ["opioidwd", "flush", "calcium"], mon: ["white", "cheese", "field"] },
  chlordiazepoxide: { ae: ["water", "sidevision", "cheese"], mon: ["hla", "troponin", "thyroid"] },
  zolpidem: { ae: ["flush", "opioidwd", "water"], mon: ["white", "thyroid", "level"] },
  melatonin: { ae: ["breath", "opioidwd", "benzowd"], mon: ["white", "level", "hla"] },
  propranolol: { ae: ["flush", "opioidwd", "calcium"], mon: ["white", "field", "cheese"] },
  buspirone: { ae: ["benzowd", "breath", "calcium"], mon: ["hla", "white", "thyroid"] },
  pregabalin: { ae: ["flush", "water", "opioidwd"], mon: ["white", "thyroid", "hla"] },
  methylphenidate: { ae: ["breath", "pinpoint", "pulse"], mon: ["level", "thyroid", "clotting"] },
  atomoxetine: { ae: ["pulse", "pinpoint", "breath"], mon: ["white", "hla", "level"] },
  donepezil: { ae: ["opioidwd", "flush", "calcium"], mon: ["white", "level", "clotting"] },
  memantine: { ae: ["opioidwd", "flush", "cheese"], mon: ["white", "asthma", "level"] },
  naltrexone: { ae: ["flush", "benzowd", "breath"], mon: ["white", "cheese", "asthma"] },
  acamprosate: { ae: ["flush", "opioidwd", "benzowd"], mon: ["hla", "white", "asthma"] },
  disulfiram: { ae: ["opioidwd", "benzowd", "water"], mon: ["thyroid", "level", "hla"] },
  buprenorphine: { ae: ["flush", "water", "cheese"], mon: ["white", "thyroid", "hla"] },
  // Added 23 Dec 2026.
  citalopram: { ae: ["flush", "pinpoint", "calcium"], mon: ["thyroid", "cows", "white"] },
  nortriptyline: { ae: ["drool", "pinpoint", "highna"], mon: ["thyroid", "cheese", "prevention"] },
  dosulepin: { ae: ["cheese", "pinpoint", "highna"], mon: ["field", "cows", "prevention"] },
  zuclopenthixol: { ae: ["flush", "calcium", "opioidwd"], mon: ["hla", "cows", "thyroid"] },
  fluphenazine: { ae: ["flush", "opioidwd", "calcium"], mon: ["cows", "thyroid", "hla"] },
  levosulpiride: { ae: ["water", "flush", "opioidwd"], mon: ["troponin", "cheese", "hla"] },
  zopiclone: { ae: ["cheese", "highna", "opioidwd"], mon: ["white", "thyroid", "hla"] },
  etizolam: { ae: ["cheese", "highna", "calcium"], mon: ["white", "thyroid", "hla"] },
  clobazam: { ae: ["cheese", "highna", "calcium"], mon: ["white", "thyroid", "troponin"] },
  hydroxyzine: { ae: ["cheese", "opioidwd", "calcium"], mon: ["white", "thyroid", "cows"] },
  gabapentin: { ae: ["flush", "water", "opioidwd"], mon: ["white", "thyroid", "clotting"] },
  clonidine: { ae: ["injection", "calcium", "opioidwd"], mon: ["white", "thyroid", "hla"] },
  rivastigmine: { ae: ["opioidwd", "flush", "calcium"], mon: ["white", "level", "clotting"] },
  methadone: { ae: ["flush", "water", "cheese"], mon: ["white", "thyroid", "hla"] },
  promethazine: { ae: ["flush", "opioidwd", "cheese"], mon: ["hla", "thyroid", "cows"] },
};

/** Whose fact a wrong side effect or check really is. */
export function whoseLine(text: string): string | undefined {
  return [...Object.values(AE_LINES), ...Object.values(MON_LINES)].find((l) => l.text === text)?.whose;
}

/** The three wrong options for one step of one medicine (empty when none are written). */
export function chainWrong(id: string, step: "ae" | "mon"): string[] {
  const w = CHAIN_WRONG[id];
  if (!w) return [];
  return step === "ae" ? w.ae.map((k) => AE_LINES[k].text) : w.mon.map((k) => MON_LINES[k].text);
}

/**
 * Class and mechanism options still come from other medicines. These pairs
 * are left out because the option is true, or could be argued, for the asked
 * medicine: { the medicine the option comes from: the medicines asked about }.
 */
const SGA = ["olanzapine", "quetiapine", "aripiprazole", "risperidone", "paliperidone", "lurasidone", "clozapine"];
const STABILISER_NOT_FOR = [...BENZOS, ...SGA, "pregabalin", "gabapentin", "clomipramine", "propranolol"];
const SEDATING = [...SGA, "chlorpromazine", "trifluoperazine", "fluphenazine", "zuclopenthixol", "mirtazapine", "trazodone", "amitriptyline", "imipramine", "clomipramine", "nortriptyline", "dosulepin", "citalopram", "escitalopram"];
export const ARGUABLE: Record<string, string[]> = {
  // Benzodiazepines and pregabalin also stop seizures; several antipsychotics steady mood.
  valproate: STABILISER_NOT_FOR,
  carbamazepine: STABILISER_NOT_FOR,
  oxcarbazepine: STABILISER_NOT_FOR,
  lamotrigine: STABILISER_NOT_FOR,
  lithium: SGA,
  // Partial 5-HT1A action.
  buspirone: ["quetiapine", "clozapine", "trazodone"],
  // Histamine block is also true of many sedating medicines.
  hydroxyzine: SEDATING,
  promethazine: SEDATING,
  // Calms noradrenaline, as propranolol does further down the line.
  clonidine: ["propranolol"],
  gabapentin: ["valproate", "carbamazepine", "oxcarbazepine", "lamotrigine", "acamprosate"],
  // Less release of excitatory messengers, calmer glutamate.
  pregabalin: ["valproate", "carbamazepine", "oxcarbazepine", "lamotrigine"],
  acamprosate: ["lithium", "valproate", "carbamazepine", "oxcarbazepine", "lamotrigine", "pregabalin", "gabapentin", "methadone"],
  // Alpha-2 block.
  mirtazapine: ["risperidone", "paliperidone", "clozapine", "quetiapine"],
  // Some acetylcholine block.
  trihexyphenidyl: ["quetiapine", "mirtazapine"],
};

/** Weaker actions the short page leaves out: an option built on one of these ideas could be argued for, so it is never offered. */
export const ALSO_DOES: Record<string, string[]> = {
  nortriptyline: ["h1", "m1", "a1", "5ht2", "nachannel"],
  dosulepin: ["h1", "m1", "a1", "5ht2", "nachannel"],
  zuclopenthixol: ["a1", "5ht2", "m1"],
  fluphenazine: ["a1", "5ht2", "h1", "m1"],
  hydroxyzine: ["d2", "5ht2", "a1", "m1"],
  promethazine: ["d2", "5ht2", "a1", "m1", "nachannel"],
  gabapentin: ["gaba", "glutamate", "moodstab", "nachannel"],
  methadone: ["glutamate", "sert", "net"],
  clonidine: ["a1"],
  buspirone: ["d2"],
};
