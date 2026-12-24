/**
 * Which key points can be seen in a student's own answer.
 *
 * It is a helper, never a judge: it reads words, not meaning. So it only ever
 * says "seen", "partly", "not seen" or "you judge", never "wrong", and the student can
 * always tick "I did say this". To be fair it accepts other forms of a word
 * (depressed, depression), British and American spelling, short forms (SSRI),
 * common synonyms, number words and small typing slips. It never treats
 * look-alike opposites (hypertension, hypotension) as the same word.
 *
 * Pure. apps/mobile/src/practise/prep/key-words.ts is a copy (key-words.test.ts
 * checks they match). Change both together.
 */

/** "judge": the point names a part of the answer ("Definition", "Balanced conclusion"), not its words, so only a person can tell. */
export type PointCheck = { state: "seen" | "partly" | "not-seen" | "judge"; found: string[]; missing: string[] };

/** Words and phrases that mean the same in an exam answer. Only true synonyms and forms: a wrong pair here would praise a wrong answer. */
const SAME: readonly (readonly string[])[] = [
  ["ssri", "ssris", "selective serotonin reuptake inhibitor", "selective serotonin reuptake inhibitors"],
  ["snri", "snris", "serotonin noradrenaline reuptake inhibitor", "serotonin noradrenaline reuptake inhibitors", "serotonin norepinephrine reuptake inhibitor", "serotonin norepinephrine reuptake inhibitors"],
  ["tca", "tcas", "tricyclic", "tricyclics", "tricyclic antidepressant", "tricyclic antidepressants"],
  ["maoi", "maois", "monoamine oxidase inhibitor", "monoamine oxidase inhibitors"],
  ["ect", "electroconvulsive therapy"],
  ["cbt", "cognitive behaviour therapy", "cognitive behavioural therapy"],
  ["dbt", "dialectical behaviour therapy", "dialectical behavioural therapy"],
  ["erp", "exposure and response prevention"],
  ["act", "acceptance and commitment therapy"],
  ["rebt", "rational emotive behaviour therapy", "rational emotive behavioural therapy"],
  ["emdr", "eye movement desensitisation and reprocessing"],
  ["ipt", "interpersonal therapy", "interpersonal psychotherapy"],
  ["ocd", "obsessive compulsive disorder"],
  ["ptsd", "post traumatic stress disorder", "posttraumatic stress disorder"],
  ["adhd", "attention deficit hyperactivity disorder"],
  ["gad", "generalised anxiety disorder", "generalized anxiety disorder"],
  ["mdd", "major depressive disorder", "major depression"],
  ["bpd", "borderline personality disorder", "emotionally unstable personality disorder"],
  ["eps", "extrapyramidal side effects", "extrapyramidal effects", "extrapyramidal symptoms"],
  ["nms", "neuroleptic malignant syndrome"],
  ["mse", "mental state examination", "mental status examination", "mental state exam", "mental status exam"],
  ["hpa", "hpa axis", "hypothalamic pituitary adrenal axis", "hypothalamic pituitary adrenal"],
  ["cns", "central nervous system"],
  ["ans", "autonomic nervous system"],
  ["eeg", "electroencephalogram", "electroencephalography"],
  ["iq", "intelligence quotient"],
  ["rct", "rcts", "randomised controlled trial", "randomised controlled trials", "randomized controlled trial", "randomized controlled trials"],
  ["sd", "standard deviation"],
  ["sem", "standard error of measurement"],
  ["anova", "analysis of variance"],
  ["mhca", "mental healthcare act", "mental health care act"],
  ["who", "world health organisation", "world health organization"],
  ["ltp", "long term potentiation"],
  ["stm", "short term memory"],
  ["ltm", "long term memory"],
  ["ucs", "us", "unconditioned stimulus"],
  ["ucr", "ur", "unconditioned response"],
  ["cs", "conditioned stimulus"],
  ["cr", "conditioned response"],
  ["zpd", "zone of proximal development"],
  ["bdnf", "brain derived neurotrophic factor"],
  ["gaba", "gamma aminobutyric acid"],
  ["noradrenaline", "norepinephrine", "noradrenergic"],
  ["adrenaline", "epinephrine"],
  ["serotonin", "5ht", "5 ht", "serotonergic", "serotoninergic", "5 hydroxytryptamine"],
  ["dopamine", "dopaminergic"],
  ["acetylcholine", "cholinergic", "ach"],
  ["glutamate", "glutamatergic"],
  ["low mood", "depressed mood", "sad mood", "sadness", "feeling sad", "feeling low", "pervasive sadness"],
  ["anhedonia", "loss of interest", "loss of pleasure", "loss of interest or pleasure", "loss of interest and pleasure", "lack of pleasure", "no pleasure"],
  ["insomnia", "sleeplessness", "poor sleep", "difficulty sleeping", "trouble sleeping"],
  ["fatigue", "tiredness", "tired", "loss of energy", "low energy"],
  ["relapse", "relapses", "relapsing"],
  ["medicine", "medication", "drug", "drug treatment", "pharmacotherapy", "pharmacological treatment", "pharmacological"],
  ["side effect", "adverse effect", "adverse reaction", "unwanted effect"],
  ["avolition", "lack of motivation", "loss of motivation"],
  ["alogia", "poverty of speech"],
  ["neuron", "neurone", "nerve cell"],
  ["heritability", "heritable"],
  ["genetic", "genetics", "gene", "hereditary", "heredity", "inherited"],
  ["psychosis", "psychotic", "psychoses"],
  ["anxiety", "anxious"],
  ["neurosis", "neurotic", "neuroses"],
  ["mania", "manic"],
  ["diagnosis", "diagnoses", "diagnose", "diagnosed", "diagnostic", "diagnosing"],
  ["hypothesis", "hypotheses", "hypothesise"],
  ["criterion", "criteria"],
  ["stimulus", "stimuli"],
  ["phenomenon", "phenomena"],
  ["schema", "schemas", "schemata"],
  ["analysis", "analyses", "analyse", "analysing", "analytic", "analytical"],
  ["synthesis", "synthesise"],
  ["emphasis", "emphasise", "emphasised"],
  ["efficacy", "effective", "effectiveness"],
  ["perceive", "perception", "perceived", "perceptual"],
  ["behave", "behaviour", "behavioural"],
  ["suicide", "suicidal", "suicidality"],
  ["autonomy", "autonomous"],
  ["empathy", "empathic", "empathetic"],
  ["reinforcement", "reinforcer", "reinforce", "reinforced"],
  ["culture", "cultural"],
  ["child", "children", "childhood"],
  ["man", "men", "male"],
  ["woman", "women", "female"],
  ["family", "families", "familial"],
  ["increase", "increases", "increased", "rise", "rises", "raised", "higher"],
  ["decrease", "decreases", "decreased", "reduce", "reduces", "reduced", "reduction", "fall", "falls", "lower", "lowered"],
  ["cause", "causes", "aetiology", "etiology", "causal"],
  ["treatment", "treat", "treated", "management", "manage"],
  ["prevention", "prevent", "prevents", "preventive"],
  ["remember", "memory", "memories"],
  ["confidentiality", "confidential"],
];

const SMALL = new Set(
  "a an the and or of in on at to for from by with without as is are was were be been being it its this that these those their his her they them he she we you i not no nor but if then than so such can may might must should would could will shall do does did done has have had having into onto over under up down out about between within through during before after via per vs versus eg ie etc any all each every some many much more most less least other another both either neither same own very too also only just when where which who whom whose what why how while because".split(" "),
);
/** Words about the answer, not in it ("Defines ...", "Gives an example of ..."). Left out when the point has other words. */
const ABOUT = new Set(
  "define defines defined definition explain explains explained explanation describe describes description give gives given name names named naming state states stated mention mentions mentioned list lists listed outline outlines discuss discusses discussion compare compares comparison distinguish distinguishes note notes identify identifies include includes including show shows cite cites use uses used using example examples clear clearly brief briefly correct correctly point points key main idea ideas term terms least one two three four five six link links linked relevant answer conclusion introduction".split(" "),
);

/** Names for a part of an answer. A point made only of these ("Comparison table", "Balanced conclusion") is judged by a person, never searched for. */
const PART_NAMES = new Set(
  "table diagram conclusions evaluation evaluate critique criticism criticisms critical critically synthesis integration integrated balanced balance comparative model narrative entry angle research evidence lesson wider caveat caveats legacy application applications implication implications limit limits limitation limitations strength strengths weakness weaknesses reasoning reasons reason decision consequence consequences summary overview context principle principles component components type types feature features cause causes effect effects finding findings procedure formula mechanism mechanisms rule rules step steps theory theories analysis assumption assumptions difference differences practical clinical definitions examples explanation interpretation worked exam tip question questions students note correct role purpose significance both core criteria factors seven eight nine ten".split(" "),
);
/** True when nothing in the point can be looked for in the text. */
export function isJudged(point: string): boolean {
  const w = wordsOf(point).filter((x) => !SMALL.has(x));
  return w.length > 0 && w.every((x) => ABOUT.has(x) || PART_NAMES.has(x));
}

const NUMBERS: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12", fifteen: "15", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", seventy: "70", eighty: "80", ninety: "90", hundred: "100", half: "50%" };

/** Lower case words: marks, accents, hyphens and possessives gone. */
export function wordsOf(text: string): string[] {
  const t = text
    .normalize("NFKD")
    .replace(/\p{M}/gu, (m) => (/[\u0300-\u036f]/.test(m) ? "" : m))
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/'s\b/g, "")
    .replace(/'/g, "")
    .replace(/(\d),(?=\d{3}\b)/g, "$1");
  return t.match(/\d+(?:\.\d+)?%?|[\p{L}\p{M}]+\d*/gu) ?? [];
}

/** British and American spelling as one. */
const spell = (w: string) =>
  w
    .replace(/isation/, "ization")
    .replace(/is(e|es|ed|ing|er)$/, "iz$1")
    .replace(/ys(e|es|ed|ing)$/, "yz$1")
    .replace(/our/, "or")
    .replace(/ae|oe/g, "e")
    .replace(/ll(ed|ing)$/, "l$1")
    .replace(/programme/, "program");

const ENDINGS = ["ization", "ational", "ations", "ation", "itions", "ition", "ments", "ment", "ness", "ities", "ity", "atives", "ative", "ively", "ives", "ive", "ingly", "ings", "ing", "edly", "ed", "ally", "als", "al", "ically", "ics", "ical", "ic", "ions", "ion", "ors", "or", "ers", "er", "ists", "ist", "ism", "ently", "ent", "ence", "ences", "ant", "ance", "ances", "ize", "izes", "ized", "ably", "able", "ly", "es", "s", "e", "y"].sort((a, b) => b.length - a.length);

/** The start of a word that its forms share: depression, depressed and depressive are "depress". */
export function stemOf(word: string): string {
  if (/\d/.test(word)) return word;
  const w = spell(word);
  if (w.length <= 4) return w.replace(/([^s])s$/, "$1");
  if (w.endsWith("ies")) return w.slice(0, -3);
  for (const e of ENDINGS) if (w.endsWith(e) && w.length - e.length >= 4 && !(e === "s" && /(ss|us|is)$/.test(w))) return w.slice(0, -e.length);
  return w;
}

/* -------------------------------------------------------- same meaning */

const PHRASES: { words: string[]; id: number }[] = SAME.flatMap((list, id) => list.map((p) => ({ words: wordsOf(p).map(stemOf), id }))).sort((a, b) => b.words.length - a.words.length);
const BY_FIRST = new Map<string, { words: string[]; id: number }[]>();
for (const p of PHRASES) BY_FIRST.set(p.words[0]!, [...(BY_FIRST.get(p.words[0]!) ?? []), p]);
/** Phrases like "US" and "act" are short forms only in capitals. */
const CAPS_ONLY = new Set(["us", "ur", "cs", "cr", "act", "who", "ans", "sem", "sd"]);

const phraseAt = (stems: readonly string[], raw: readonly string[], i: number) =>
  BY_FIRST.get(stems[i]!)?.find((p) => p.words.every((w, k) => stems[i + k] === w) && !(p.words.length === 1 && CAPS_ONLY.has(raw[i]!)));

/** Short forms written in capitals become a word of their own, so "US" is not "us". */
const capitals = (text: string) => text.replace(/\b(US|UR|CS|CR|ACT|WHO|ANS|SEM|SD)\b/g, (m) => LONG_FORM[m]!);
const LONG_FORM: Record<string, string> = { US: "unconditioned stimulus", UR: "unconditioned response", CS: "conditioned stimulus", CR: "conditioned response", ACT: "acceptance and commitment therapy", WHO: "world health organisation", ANS: "autonomic nervous system", SEM: "standard error of measurement", SD: "standard deviation" };

/* -------------------------------------------------------- typing slips */

const TWINS: readonly (readonly [string, string])[] = [["hyper", "hypo"], ["inter", "intra"], ["macro", "micro"], ["over", "under"], ["triad", "trial"], ["trait", "trial"], ["trait", "triad"]];
const twins = (a: string, b: string) => TWINS.some(([x, y]) => (a.startsWith(x) && b.startsWith(y)) || (a.startsWith(y) && b.startsWith(x)));

/** Edits between two words (a swap of neighbours is one), giving up past `max`. */
function edits(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j]!, before[j - 2]! + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev;
    prev = row;
  }
  return prev[b.length]!;
}

function slip(want: string, wrote: string): boolean {
  const n = Math.min(want.length, wrote.length);
  if (n < 5 || /\d/.test(want + wrote) || want.slice(0, 2) !== wrote.slice(0, 2) || twins(want, wrote)) return false;
  const max = n >= 11 ? 2 : 1;
  return edits(want, wrote, max) <= max;
}

/* ------------------------------------------------------ "not" and "no" */

const NOT = /^(not|no|(is|are|was|were|do|does|did|has|have|had|can|could|would|should|wo)nt)$/;
const ARTICLE = new Set(["a", "an", "the", "any"]);

/** The words of a text, and which of them have "not" or "no" just before them in the same clause ("no mania", "not a psychosis"). */
function read(text: string): { raw: string[]; stems: string[]; neg: boolean[] } {
  const raw: string[] = [];
  const neg: boolean[] = [];
  // No lookbehind here: some phones cannot read it and the app would not open.
  for (const clause of text.replace(/([.?!;:,])\s+/g, "$1\n").split(/\n+/)) {
    const w = wordsOf(clause);
    w.forEach((x, i) => {
      raw.push(x);
      neg.push(i > 0 && (NOT.test(w[i - 1]!) || (i > 1 && ARTICLE.has(w[i - 1]!) && NOT.test(w[i - 2]!))));
    });
  }
  return { raw, stems: raw.map(stemOf), neg };
}

/* ------------------------------------------------------------ checking */

/** One thing to look for: a word, or a phrase with its synonyms. */
type Unit = { label: string; stems: string[]; id?: number; /** The point itself says "no" or "not" about it. */ neg?: boolean };

const clean = (s: string) => capitals(s.replace(/[*`_]/g, ""));

function unitsOf(point: string): Unit[] {
  const { raw, stems, neg } = read(clean(point));
  const all: (Unit & { about: boolean })[] = [];
  for (let i = 0; i < raw.length; ) {
    const p = phraseAt(stems, raw, i);
    const len = p ? p.words.length : 1;
    const words = raw.slice(i, i + len);
    if (p || !SMALL.has(raw[i]!)) all.push({ label: words.join(" "), stems: stems.slice(i, i + len), ...(p ? { id: p.id } : {}), ...(neg[i] ? { neg: true } : {}), about: !p && ABOUT.has(raw[i]!) });
    i += len;
  }
  const real = all.filter((u) => !u.about);
  const seen = new Set<string>();
  return (real.length ? real : all).flatMap(({ label, stems: s, id, neg: no }) => {
    const k = id !== undefined ? `#${id}` : s.join(" ");
    if (seen.has(k)) return [];
    seen.add(k);
    return [{ label, stems: s, ...(id !== undefined ? { id } : {}), ...(no ? { neg: true } : {}) }];
  });
}

/**
 * Look for every key point in the answer. One result per point, in order.
 * A word only written after "not" or "no" is neither found nor missing: we
 * cannot tell what the student meant, so the student decides. (A point that
 * says "no" itself, such as "No insight", takes the word either way.)
 */
export function checkPoints(points: readonly string[], answer: string): PointCheck[] {
  const { raw, stems, neg } = read(clean(answer));
  const seenIn = (use: (i: number) => boolean) => {
    const has = new Set<string>();
    const ids = new Set<number>();
    stems.forEach((s, i) => {
      if (!use(i)) return;
      has.add(s);
      if (NUMBERS[raw[i]!]) has.add(NUMBERS[raw[i]!]!);
      for (const p of BY_FIRST.get(s) ?? []) if (p.words.every((w, k) => stems[i + k] === w) && !(p.words.length === 1 && CAPS_ONLY.has(raw[i]!))) ids.add(p.id);
    });
    return { has, ids };
  };
  const plain = seenIn((i) => !neg[i]);
  const any = neg.includes(true) ? seenIn(() => true) : plain;
  const units = points.map(unitsOf);
  // A word the question itself uses is spelt as meant: never read it as a slip of another.
  const known = new Set(units.flatMap((u) => u.flatMap((x) => x.stems)));
  const oddIn = (has: Set<string>) => [...has].filter((w) => !known.has(w) && w.length >= 5);
  const odd = { plain: oddIn(plain.has), any: any === plain ? [] : oddIn(any.has) };
  const seen = (u: Unit, where: typeof plain, slips: string[]): boolean =>
    (u.id !== undefined && where.ids.has(u.id)) ||
    u.stems.every((s, k) => {
      const w = u.label.split(" ")[k]!;
      return SMALL.has(w) || where.has.has(s) || (NUMBERS[w] !== undefined && where.has.has(NUMBERS[w]!)) || slips.some((o) => slip(s, o));
    });
  return units.map((list, i) => {
    if (isJudged(points[i]!)) return { state: "judge", found: [], missing: [] };
    const found: string[] = [];
    const missing: string[] = [];
    for (const u of list) {
      if (seen(u, plain, odd.plain)) found.push(u.label);
      else if (any === plain || !seen(u, any, odd.any)) missing.push(u.label);
      else if (u.neg) found.push(u.label);
    }
    const need = list.length <= 2 ? list.length : Math.ceil(list.length * 0.6);
    return { state: list.length && found.length >= need ? "seen" : found.length ? "partly" : "not-seen", found, missing };
  });
}

/* --------------------------------------------- marking the words found */

export type TextPart = { text: string; on: boolean };

/** The student's own text in pieces, with the words we found marked (`on`). Joined together the pieces are the text, unchanged. */
export function markWords(text: string, found: readonly string[]): TextPart[] {
  const units = found.flatMap(unitsOf);
  if (!units.length || !text) return text ? [{ text, on: false }] : [];
  const ids = new Set(units.flatMap((u) => (u.id === undefined ? [] : [u.id])));
  const want = new Set(units.flatMap((u) => u.stems.filter((_, k) => !SMALL.has(u.label.split(" ")[k]!))));
  for (const u of units) for (const w of u.label.split(" ")) if (NUMBERS[w]) want.add(NUMBERS[w]);
  const pieces = text.split(/(\s+)/);
  const raw: string[] = [];
  const from: number[] = [];
  pieces.forEach((p, i) => {
    for (const w of wordsOf(clean(p))) {
      raw.push(w);
      from.push(i);
    }
  });
  const stems = raw.map(stemOf);
  // The words that count: the same ones checkPoints counted.
  const { neg } = read(clean(text));
  const ownNo = new Set(units.filter((u) => u.neg).flatMap((u) => u.stems));
  // A slip is only looked for when the word itself is nowhere in the text.
  const long = [...want].filter((w) => w.length >= 5 && !stems.includes(w));
  const lit = new Set<number>();
  stems.forEach((s, i) => {
    if (neg.length === raw.length && neg[i] && !ownNo.has(s)) return;
    if (!SMALL.has(raw[i]!) && (want.has(s) || want.has(NUMBERS[raw[i]!] ?? "") || long.some((w) => slip(w, s)))) lit.add(from[i]!);
    for (const p of BY_FIRST.get(s) ?? []) if (ids.has(p.id) && p.words.every((w, k) => stems[i + k] === w) && !(p.words.length === 1 && CAPS_ONLY.has(raw[i]!))) p.words.forEach((_, k) => lit.add(from[i + k]!));
  });

  const out: TextPart[] = [];
  const add = (t: string, on: boolean) => {
    const last = out[out.length - 1];
    if (!t) return;
    if (last && last.on === on) last.text += t;
    else out.push({ text: t, on });
  };
  pieces.forEach((p, i) => {
    const m = lit.has(i) ? p.match(/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}%]*)$/u) : null;
    if (!m) return add(p, false);
    add(m[1]!, false);
    add(m[2]!, true);
    add(m[3]!, false);
  });
  return out;
}
