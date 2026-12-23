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
type Line = { text: string; notFor: string[] };

const lines = <K extends string>(x: Record<K, Line>) => x;

const BENZOS = ["lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide", "clobazam", "etizolam"];
const OPIOID = ["naltrexone", "buprenorphine", "methadone"];

export const AE_LINES = lines({
  flush: { text: "Flushing and vomiting after any alcohol", notFor: ["disulfiram", "chlordiazepoxide", "duloxetine", "buspirone"] },
  cheese: { text: "Dangerous blood pressure rise after aged cheese", notFor: ["venlafaxine", "desvenlafaxine", "bupropion", "atomoxetine", "methylphenidate", "buspirone"] },
  // Enzyme changers can end an opioid's effect in someone who takes one.
  opioidwd: { text: "Sudden opioid withdrawal", notFor: [...OPIOID, "carbamazepine", "fluvoxamine", "fluoxetine", "paroxetine", "bupropion", "duloxetine", "sertraline"] },
  water: { text: "Passing litres of pale urine (the kidneys stop holding water)", notFor: ["lithium", "quetiapine", "olanzapine", "clozapine", "valproate", "memantine"] },
  highna: { text: "High sodium", notFor: ["lithium", "valproate", "clozapine"] },
  calcium: { text: "High calcium from overactive parathyroid glands", notFor: ["lithium", "paroxetine", "acamprosate"] },
  pinpoint: { text: "Pinpoint pupils", notFor: [...OPIOID, "venlafaxine", "chlorpromazine", "trifluoperazine", "buspirone", "pregabalin", "olanzapine", "quetiapine", "oxcarbazepine", "donepezil", "clozapine", "risperidone", "fluphenazine", "promethazine", "clonidine", "gabapentin", "rivastigmine", "zuclopenthixol"] },
  breath: { text: "Slowed breathing at usual doses", notFor: [...BENZOS, "buprenorphine", "zolpidem", "pregabalin", "disulfiram", "propranolol", "olanzapine", "clozapine", "chlorpromazine", "quetiapine", "methadone", "gabapentin", "zopiclone", "promethazine", "clonidine"] },
  pulse: { text: "Slowed pulse", notFor: ["donepezil", "propranolol", "lithium", "clozapine", "trazodone", "escitalopram", "trihexyphenidyl", "rivastigmine", "clonidine", "methadone", "citalopram"] },
  benzowd: { text: "Dependence with withdrawal seizures", notFor: [...BENZOS, "zolpidem", "pregabalin", "bupropion", "buprenorphine", "clomipramine", "zopiclone", "gabapentin", "methadone"] },
  injection: { text: "Heavy sedation and delirium after a long-acting injection", notFor: ["olanzapine", "zuclopenthixol", "fluphenazine"] },
  sidevision: { text: "Lasting loss of side vision", notFor: ["lithium", "pregabalin", "chlorpromazine", "trifluoperazine", "disulfiram", "clonazepam", "quetiapine", "fluphenazine", "promethazine", "gabapentin"] },
  sugar: { text: "Hides the warning signs of low blood sugar", notFor: ["propranolol", "sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "alprazolam", "disulfiram", "citalopram", "clonidine"] },
  loss: { text: "Loss of appetite and marked weight loss", notFor: ["sertraline", "fluoxetine", "bupropion", "methylphenidate", "atomoxetine", "donepezil", "duloxetine", "venlafaxine", "valproate", "naltrexone", "lithium", "amitriptyline", "imipramine", "citalopram", "rivastigmine", "nortriptyline", "dosulepin"] },
  drool: { text: "Constant drooling", notFor: ["clozapine", "paroxetine", "venlafaxine", "mirtazapine", "trazodone", "bupropion", "clomipramine", "haloperidol", "risperidone", "paliperidone", "aripiprazole", "lurasidone", "clonazepam", "donepezil", "zuclopenthixol", "fluphenazine", "levosulpiride", "rivastigmine", "clobazam"] },
});

export const MON_LINES = lines({
  hla: { text: "HLA-B*1502 test before the first dose", notFor: ["carbamazepine", "oxcarbazepine", "lamotrigine"] },
  white: { text: "White cell count every week for 18 weeks", notFor: ["clozapine", "carbamazepine", "mirtazapine", "valproate"] },
  troponin: { text: "Troponin (a heart test) every week for 4 weeks", notFor: ["clozapine"] },
  level: { text: "Blood level 12 hours after the last dose", notFor: ["lithium", "clozapine", "valproate", "carbamazepine", "lamotrigine", "amitriptyline", "imipramine", "clomipramine", "haloperidol", "nortriptyline", "dosulepin", "clobazam"] },
  thyroid: { text: "Thyroid and calcium blood tests every 6 months", notFor: ["lithium", "quetiapine", "carbamazepine", "valproate", "oxcarbazepine"] },
  field: { text: "Side vision test every 6 months", notFor: ["chlorpromazine", "trifluoperazine", "lithium", "pregabalin", "quetiapine", "fluphenazine", "promethazine", "gabapentin"] },
  cheese: { text: "A diet with no aged cheese", notFor: [] },
  injection: { text: "Three hours of watching after every injection", notFor: ["olanzapine", "zuclopenthixol"] },
  cows: { text: "Opioid withdrawal score before the first dose", notFor: [...OPIOID, "clonidine"] },
  asthma: { text: "Asthma history before the first dose", notFor: ["propranolol", "donepezil", "chlorpromazine", "trifluoperazine", "zolpidem", "buprenorphine", "pregabalin", ...BENZOS, "rivastigmine", "methadone", "gabapentin", "zopiclone", "promethazine"] },
  prevention: { text: "A signed pregnancy prevention plan every year", notFor: ["valproate", "carbamazepine", "paroxetine"] },
  clotting: { text: "Clotting test (INR) every week", notFor: ["valproate"] },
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
  promethazine: { ae: ["cheese", "water", "opioidwd"], mon: ["white", "thyroid", "hla"] },
};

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
const HISTAMINE_BLOCK = ["mirtazapine", "trazodone", "amitriptyline", "nortriptyline", "imipramine", "clomipramine", "dosulepin", "chlorpromazine", "zuclopenthixol", "olanzapine", "quetiapine", "clozapine", "risperidone", "paliperidone"];
export const ARGUABLE: Record<string, string[]> = {
  // Benzodiazepines and pregabalin also stop seizures; several antipsychotics steady mood.
  valproate: STABILISER_NOT_FOR,
  carbamazepine: STABILISER_NOT_FOR,
  oxcarbazepine: STABILISER_NOT_FOR,
  lamotrigine: STABILISER_NOT_FOR,
  lithium: SGA,
  // Partial 5-HT1A action.
  buspirone: ["quetiapine", "clozapine", "trazodone"],
  // Less release of excitatory messengers, calmer glutamate.
  pregabalin: ["valproate", "carbamazepine", "oxcarbazepine", "lamotrigine"],
  gabapentin: ["valproate", "carbamazepine", "oxcarbazepine", "lamotrigine", "acamprosate"],
  acamprosate: ["gabapentin", "lithium", "valproate", "carbamazepine", "oxcarbazepine", "lamotrigine", "pregabalin"],
  // Alpha-2 block.
  mirtazapine: ["risperidone", "paliperidone", "clozapine", "quetiapine"],
  // Histamine block.
  hydroxyzine: HISTAMINE_BLOCK,
  promethazine: HISTAMINE_BLOCK,
  // Some acetylcholine block.
  trihexyphenidyl: ["quetiapine", "mirtazapine"],
};
