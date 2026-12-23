/**
 * Every quick question, from the content the games already hold: fast facts,
 * clinical words, look-alike patients, medicines, criteria tiles, mental
 * state words, law and ethics, famous cases. Nothing is copied: a card points
 * at the item and builds its question from it.
 *
 * `tool` and `item` are the answer history's own ids, so what a student got
 * right or wrong in the old games counts here from the first day. New ids are
 * only added beside them.
 *
 * Server only: the answers are here. Pure, so it is unit-tested.
 */
import { BLITZ_QUESTIONS, type BlitzQuestion } from "@/lib/games/blitz/questions";
import { DIAGNOSES, diagnosisById } from "@/lib/games/diagnoses";
import { DUEL_ITEMS } from "@/lib/games/duel/items";
import { BOARDS } from "@/lib/games/sort/boards";
import { optionOrder } from "@/lib/study/option-order";
import { hash32, mulberry32, permutation } from "@/lib/games/rng";
import { CHAIN_DRUGS, DRUGS, effectById, MYSTERIES, outcomeById, PUZZLES, REVIEWS } from "@/lib/games-sims/rx/content";
import { chainOptions, STEPS } from "@/lib/games-sims/rx/game";
import { learnFor } from "@/lib/games-sims/rx/deal";
import type { Drug } from "@/lib/games-sims/rx/drugs";
import { whoseLine } from "@/lib/games-sims/rx/chain-wrong";
import { LANDMARK_CASES } from "@/lib/landmark/cases";
import { ALL_ITEMS, ALL_LESSONS, findItem } from "@/lib/learn/content";
import { similarConcepts } from "@/lib/learn/adaptive";
import { ALL_CONCEPTS, conceptById } from "@/lib/learn/concepts";
import { checkPick, optionsFor, questionOf, TERM_CARDS, termPhrase } from "@/lib/learn/terms-round";
import type { Attempt } from "@/lib/learn/model/student";
import { CONFUSABLE_PAIRS, MULTI_TERM_DRILLS } from "@/lib/mse/confusable";
import { ETHICS_QUIZ } from "@/lib/practice/ethics-quiz";
import { GLOSSARY } from "@/lib/study/glossary";
import { referenceHref } from "@/lib/reference/href";
import type { HistoryTool } from "@/lib/history/order";
import type { PrepQView } from "@/lib/prep/view";
import { wrongWordLine } from "@/lib/decode/say-it-wrong";
import { topicOfDomain, type CardTopic } from "./types";
import { wrongPickLine } from "./wrong-picks";

export type Card = {
  tool: HistoryTool;
  item: string;
  /** An older id that stands for a set of cards (a whole medicine chain). Missed there means missed here. */
  parent?: string;
  /** Cards about the same patient, medicine or board: never two in one round. */
  group: string;
  /** Only once this item has been answered (the second question about a patient gives the first one away). */
  after?: string;
  /** The right option gives itself away: never dealt as new (its id still opens, for Revise and old records). */
  givesAway?: true;
  topic: CardTopic;
  /** 1 recognise to 5 full case. */
  level: number;
  case?: string;
  lines?: string[];
  prompt: string;
  /** The right answer first, then the wrong ones. Called with a seeded source, so it is the same every time for a round. */
  make: (rng: () => number) => string[];
  /** The options in the order they were written, for a question with a fixed list: "None of the above" and number scales depend on it. */
  written?: readonly string[];
  /** True or false: the options stay in that order, and this one is right. */
  tf?: 0 | 1;
  why: string;
  whyNot?: (picked: string) => string | null | undefined;
  learn?: { label: string; href: string };
  /** For the student model, where the old game graded one. */
  attempt?: (picked: string, ok: boolean) => Attempt;
  exam?: PrepQView;
};

export const cardKey = (c: Pick<Card, "tool" | "item">) => `${c.tool}|${c.item}`;

/* ------------------------------------------------------------- topics */

const MODULES: Record<Exclude<CardTopic, "apart" | "words" | "famous">, string[]> = {
  medicines: ["antidepressants", "antipsychotics", "stabilisers", "medicine-profiles", "pharmacokinetics"],
  disorders: ["anxiety", "bipolar", "child", "depression", "more-disorders", "neurocognitive", "ocd", "personality", "psychosis", "substance", "trauma"],
  clinic: ["interview-mse", "mse-deep", "case-sheet", "assessment", "suicide"],
  therapy: ["therapies", "psychodynamics", "defences"],
  law: ["ethics-law"],
  mind: ["brain", "learning-memory", "lifespan", "thinking-language", "sensation-perception", "motivation-emotion", "social", "personality-theories", "foundations", "frontiers"],
  applied: ["applied"],
  research: ["research-methods", "statistics", "net-paper1", "exam-prep"],
};
const TOPIC_OF_MODULE = new Map(Object.entries(MODULES).flatMap(([t, ms]) => ms.map((m) => [m, t as CardTopic])));
/** The topic a Study module belongs to. */
export const topicOfModule = (m: string | undefined): CardTopic => TOPIC_OF_MODULE.get(m ?? "") ?? "disorders";

const UNIT_TOPIC: Record<string, CardTopic> = { signs: "clinic", mse: "clinic", antidepressants: "medicines", antipsychotics: "medicines", stabilisers: "medicines", defences: "therapy", risk: "law", core: "mind" };
const TOPIC_OF_LESSON_ITEM = new Map(ALL_LESSONS.flatMap((l) => l.items.map((it) => [it.id, UNIT_TOPIC[l.unitId] ?? "disorders"] as const)));
/** The topic a lesson question belongs to. */
export const topicOfLessonItem = (id: string): CardTopic => TOPIC_OF_LESSON_ITEM.get(id) ?? "disorders";

/** Sort boards name their own subject; anything not listed is a set of look-alike disorders. */
const BOARD_TOPIC: Record<string, CardTopic> = {
  medication: "medicines", pharmacology: "medicines",
  research: "research", statistics: "research", assessment: "clinic",
  neuroscience: "mind", memory: "mind", perception: "mind", thinking: "mind", lifespan: "mind", social: "mind", personality_theory: "mind", motivation: "mind", history: "mind", indian: "mind", ageing: "mind",
  health: "applied", forensic: "applied", "school-psych": "applied", "sport-psych": "applied", "work-psych": "applied", "community-psych": "applied", "positive-psych": "applied", "health-psych": "applied",
  counselling: "therapy",
};

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const stop = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);
const study = (id: string | undefined) => (id ? { label: "Read about this", href: `/study/${id}` } : undefined);
const fixed = (options: readonly string[], answer: number) => ({ make: () => [options[answer]!, ...options.filter((_, i) => i !== answer)], written: options });

/** What a diagnosis needs, for a wrong pick ("Panic disorder needs sudden attacks ..."). */
const DX_BY_NAME = new Map(DIAGNOSES.map((d) => [d.name, d]));
function dxNeeds(picked: string): string | null {
  const d = DX_BY_NAME.get(picked);
  return d ? stop(`${d.name} needs ${d.needs}`) : null;
}

/* ------------------------------------------------------------- sources */

function factCard(q: BlitzQuestion): Card {
  const lesson = q.id.startsWith("l:") ? q.id.slice(2) : null;
  return {
    tool: "blitz",
    item: q.id,
    group: `blitz:${q.id}`,
    topic: q.id.startsWith("d:") ? "disorders" : lesson ? topicOfLessonItem(lesson) : topicOfModule(q.module),
    level: q.level ?? 2,
    ...(q.case ? { case: q.case } : {}),
    prompt: q.prompt,
    ...(q.kind === "tf" ? { make: () => [...q.options] } : fixed(q.options, q.answer)),
    ...(q.kind === "tf" ? { tf: q.answer as 0 | 1 } : {}),
    why: q.why,
    whyNot: dxNeeds,
    learn: { label: "Read about this", href: referenceHref(q.learn) },
  };
}
function wordCards(): Card[] {
  return TERM_CARDS.flatMap(({ id, level }) => {
    const q = questionOf({ id, options: [] });
    if (!q) return [];
    // The right answer is asked of the same check the old game used.
    const split = (options: string[]) => {
      const right = options.find((o) => checkPick({ id, options }, o)?.correct);
      return right ? [right, ...options.filter((o) => o !== right)] : options;
    };
    const known = split(optionsFor(id, 1));
    const r = known.length ? checkPick({ id, options: known }, known[0]!) : null;
    if (!r) return [];
    return [
      {
        tool: "say-it" as const,
        item: id,
        group: `say-it:${r.answer}`,
        topic: "words" as const,
        level,
        ...(q.kind === "term" ? { case: termPhrase(id) ?? undefined, prompt: "What do you write in the case sheet?" } : { prompt: q.prompt }),
        make: (rng: () => number) => split(optionsFor(id, Math.floor(rng() * 2 ** 31))),
        why: [r.why, r.meaning, r.note].filter(Boolean).map((x) => stop(x!)).join(" "),
        whyNot: (picked: string) => {
          const phrase = PHRASE_OF_TERM.get(picked.toLowerCase());
          return phrase && q.kind === "term" ? `${cap(picked)} is what you write for: “${phrase}”` : (wrongWordLine(picked) ?? null);
        },
      },
    ];
  });
}
/** A phrase each clinical word stands for, to explain a wrong pick. */
const PHRASE_OF_TERM = new Map(TERM_CARDS.flatMap(({ id, term }) => (term ? [[term.toLowerCase(), termPhrase(id) ?? ""] as const] : [])).filter(([, p]) => p));

const COMMON = new Set(["disord", "major", "due", "with", "type", "other", "induce", "specif", "relate"]);
const stems = (s: string) => new Set((s.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((w) => w.slice(0, 6)).filter((w) => !COMMON.has(w)));
/** Only the right option repeats a word of the diagnosis just named, so matching words is enough to pick it. */
export function namesItself(diagnosis: string, [right, ...wrong]: readonly string[]): boolean {
  const dx = stems(diagnosis);
  const says = (o: string) => [...stems(o)].some((w) => dx.has(w));
  return says(right ?? "") && !wrong.some(says);
}

function lookAlikeCards(): Card[] {
  const name = (id: string) => diagnosisById(id)?.name ?? id;
  return DUEL_ITEMS.flatMap((d): Card[] => {
    const topic: CardTopic = d.topic === "medication" ? "medicines" : "apart";
    const options = d.options.map(name);
    const shared = { tool: "duel" as const, group: `duel:${d.id}`, topic, level: d.level ?? 3, case: d.vignette, learn: study(d.module) };
    return [
      { ...shared, item: d.id, prompt: "What is the most likely diagnosis?", make: () => [...options], why: `${stop(d.why)} What tells it apart: ${stop(d.features[0])}`, whyNot: dxNeeds },
      { ...shared, item: `${d.id}:tell`, after: d.id, ...(namesItself(options[0]!, d.features) ? { givesAway: true as const } : {}), prompt: `This is ${options[0]}. What tells it apart from its look-alikes?`, make: () => [...d.features], why: d.why, whyNot: () => `That points to a look-alike, not to ${options[0]}.` },
    ];
  });
}

/** The medicine a class or mechanism line belongs to, to explain a wrong pick. */
const DRUG_OF = new Map<string, Drug>(CHAIN_DRUGS.flatMap((d) => [[`cls|${d.cls}`, d] as const, [`mech|${d.mech}`, d] as const]));

function medicineCards(): Card[] {
  const learn = (kind: "chain" | "mystery" | "puzzle" | "review", id: string) => {
    const l = learnFor({ kind, id }).find((x) => x.href);
    return l ? { label: `Read about ${l.name}`, href: l.href! } : undefined;
  };
  const attempt = (skill: string, item: string, correct: string) => (picked: string, ok: boolean): Attempt => ({ skill: `${skill}:pharm`, item, outcome: ok ? 1 : 0, chosen: picked, correct, options: 4 });
  const chain = (d: Drug): Card[] =>
    STEPS.map((s) => ({
      tool: "rx" as const,
      item: `chain:${d.id}:${s.key}`,
      parent: `chain:${d.id}`,
      group: `rx:${d.id}`,
      topic: "medicines" as const,
      level: s.key === "cls" ? 1 : 2,
      case: d.brands.length ? `${d.name} (${d.brands.slice(0, 2).join(", ")})` : d.name,
      prompt: s.ask,
      make: (rng: () => number) => {
        const options = chainOptions(d, s.key, rng);
        return [d[s.key], ...options.filter((o) => o !== d[s.key])];
      },
      why: stop(`${d.name}: ${s.key === "cls" ? `${d.cls}. ${cap(d.mech)}` : d[s.key]}`),
      whyNot: (picked: string) => {
        const other = DRUG_OF.get(`${s.key}|${picked}`);
        return other ? `That one fits ${other.name}, not ${d.name}.` : s.key === "ae" || s.key === "mon" ? (whoseLine(picked) ?? `That belongs to a different medicine, not to ${d.name}.`) : null;
      },
      learn: learn("chain", d.id),
      attempt: attempt(d.topic, `rx:chain:${d.id}:${s.key}`, d[s.key]),
    }));
  const drug = new Map(DRUGS.map((d) => [d.id, d]));
  return [
    // Only medicines whose wrong options are checked; a new medicine page joins when its options are.
    ...CHAIN_DRUGS.flatMap(chain),
    ...MYSTERIES.flatMap((m): Card[] => {
      const right = effectById(m.answer)?.label;
      const d = drug.get(m.drug);
      if (!right || !d) return [];
      const options = [m.answer, ...m.options.filter((o) => o !== m.answer)].map((o) => effectById(o)?.label ?? o);
      return [{ tool: "rx", item: `mystery:${m.id}`, group: `rx:${m.drug}`, topic: "medicines", level: m.tags?.level ?? 3, case: `${m.who}. ${m.story}`, prompt: `Why does ${d.name} do this?`, make: () => [...options], why: m.why, whyNot: () => m.not, learn: learn("mystery", m.id), attempt: attempt(m.topic, `rx:mys:${m.id}`, right) }];
    }),
    ...PUZZLES.flatMap((p): Card[] => {
      const right = outcomeById(p.answer)?.label;
      // Only mixes whose wrong answers were written and checked for this pair.
      if (!right || !p.options?.length) return [];
      const options = [p.answer, ...p.options].map((o) => outcomeById(o)?.label ?? o);
      return [{ tool: "rx", item: `puzzle:${p.id}`, group: `rx:${p.id}`, topic: "medicines", level: p.tags?.level ?? 3, case: p.story, prompt: `${p.a} with ${p.b}: what is happening?`, make: () => [...options], why: p.why, whyNot: () => p.not, learn: learn("puzzle", p.id), attempt: attempt(p.topic, `rx:int:${p.id}`, right) }];
    }),
    ...REVIEWS.map((r): Card => ({ tool: "rx", item: `review:${r.id}`, group: `rx:${r.id}`, topic: "medicines", level: r.tags?.level ?? 3, case: `${r.who}. ${r.story}`, lines: [...r.rx], prompt: "What is the problem with this prescription?", make: () => [r.answer, ...r.wrong], why: r.why, whyNot: () => r.not, learn: learn("review", r.id), attempt: attempt(r.topic, `rx:rev:${r.id}`, r.answer) })),
  ];
}

/** Difficulty 1 to 3 of a sort board, on the ladder: telling look-alikes apart starts at recall. */
const boardLevel = (d: number) => d + 1;

function tileCards(): Card[] {
  return BOARDS.flatMap((b) => {
    const topic = BOARD_TOPIC[b.topic] ?? "apart";
    const name = (g: (typeof b.groups)[number]) => g.label ?? diagnosisById(g.dx)?.name ?? g.dx;
    const names = b.groups.map(name);
    const disorders = b.groups.every((g) => !g.label);
    const tiles = b.groups.flatMap((g, gi) =>
      g.items.map((it): Card => ({
        tool: "sort",
        item: `${b.id}/${it.id}`,
        group: `sort:${b.id}`,
        topic,
        level: boardLevel(b.difficulty),
        case: it.text,
        prompt: disorders ? "Which disorder does this fit best?" : b.title,
        make: () => [names[gi]!, ...names.filter((_, k) => k !== gi)],
        why: stop(it.why),
        whyNot: (picked) => {
          const need = disorders ? dxNeeds(picked) : null;
          // On a board of ideas there is no rule to quote: show what does belong there.
          const own = need ? undefined : b.groups[names.indexOf(picked)]?.items[0]?.text;
          return need ?? (own ? `This would fit there instead: “${own}”` : null);
        },
      })),
    );
    // The time rules (the old Advanced level): one question for each group that has its own rule.
    const rules = b.thresholds
      ? b.groups.flatMap((g): Card[] => {
          const wrong = b.thresholds!.filter((t) => t !== g.threshold);
          if (!g.threshold || wrong.length < 2) return [];
          return [{ tool: "sort", item: `${b.id}/rule:${g.dx}`, group: `sort:${b.id}`, topic, level: 4, prompt: `Which rule on time or number fits ${name(g)}?`, make: (rng) => [g.threshold!, ...shuffled(wrong, rng).slice(0, 3)], why: stop(`${name(g)}: ${g.threshold}`), whyNot: (picked) => { const other = b.groups.find((x) => x.threshold === picked); return other ? `That is the rule for ${name(other)}.` : b.groups.every((x) => x.threshold) ? "That rule fits none of the ones in this set." : null; } }];
        })
      : [];
    return [...tiles, ...rules];
  });
}

function mseWordCards(): Card[] {
  const example = (prompt: string | undefined) => (prompt ? `That word is for this: “${prompt}”` : null);
  const pairs = CONFUSABLE_PAIRS.flatMap((p) =>
    p.items.map((it, i): Card => {
      const [right, wrong] = it.correct === "a" ? [p.a, p.b] : [p.b, p.a];
      return { tool: "mse-trainer", item: `pair:${p.id}:${i}`, group: `mse:${p.id}`, topic: "words", level: 2, case: it.prompt, prompt: "Which word fits?", make: () => [right, wrong], why: p.rule, whyNot: () => example(p.items.find((x) => x.correct !== it.correct)?.prompt) };
    }),
  );
  const sets = MULTI_TERM_DRILLS.flatMap((d) =>
    d.items.map((it, i): Card => ({ tool: "mse-trainer", item: `set:${d.id}:${i}`, group: `mse:${d.id}`, topic: "words", level: 3, case: it.prompt, prompt: "Which word fits?", make: () => [it.correct, ...d.terms.filter((t) => t !== it.correct)], why: d.rule, whyNot: (picked) => example(d.items.find((x) => x.correct === picked)?.prompt) })),
  );
  return [...pairs, ...sets];
}

function lawCards(): Card[] {
  return ETHICS_QUIZ.map((q) => ({ tool: "quick", item: `law:${q.id}`, group: `law:${q.id}`, topic: "law", level: 2, ...(q.excerpt ? { case: q.excerpt } : {}), prompt: q.prompt, ...fixed(q.options, q.correct), why: q.rationale, whyNot: (picked) => q.whyNot?.[q.options.indexOf(picked)] || null, learn: study("ethics-law") }));
}

/** A lesson question (true or false, and single choice): from the review boxes, or one too long for the fast facts. */
export function lessonCard(id: string): Card | undefined {
  const it = findItem(id);
  if (it?.kind === "tf") return { tool: "learn", item: id, group: `learn:${id}`, topic: topicOfLessonItem(id), level: 1, prompt: it.statement, make: () => ["True", "False"], tf: it.answer ? 0 : 1, why: it.student };
  if (it?.kind === "mcq") return { tool: "learn", item: id, group: `learn:${id}`, topic: topicOfLessonItem(id), level: 2, ...(it.vignette ? { case: it.vignette } : {}), prompt: it.prompt, ...fixed(it.options, it.answer), why: it.student };
  return undefined;
}

/** The lesson questions the fast facts leave out: those about a patient, and the longer ones. */
function lessonCards(): Card[] {
  const facts = new Set(BLITZ_QUESTIONS.map((q) => q.id));
  return ALL_ITEMS.flatMap((it) => (facts.has(`l:${it.id}`) ? [] : (lessonCard(it.id) ?? [])));
}

function famousCards(): Card[] {
  return LANDMARK_CASES.flatMap((c) =>
    c.quiz.map((q, i): Card => ({ tool: "landmark", item: `${c.id}:q${i + 1}`, group: `landmark:${c.id}`, topic: "famous", level: c.tags?.difficulty ?? 2, case: c.story, prompt: q.question, ...fixed(q.options, q.correct), why: q.rationale })),
  );
}

/** The Coach's words: the meaning is shown, and the wrong answers are the words most like it (the same three every time). */
function conceptCard(id: string): Card | undefined {
  const c = conceptById(id);
  if (!c) return undefined;
  // Words like it first; where the list has too few, others from its own area.
  const wrong = [...similarConcepts(c, 8), ...ALL_CONCEPTS.filter((x) => x.domain === c.domain)].filter((x, i, a) => x.term !== c.term && a.findIndex((y) => y.term === x.term) === i).slice(0, 3);
  if (wrong.length < 2) return undefined;
  return {
    tool: "coach",
    item: id,
    group: `coach:${id}`,
    topic: topicOfDomain(c.domain) as CardTopic,
    level: 1,
    case: c.student,
    prompt: "Which one is this?",
    make: () => [c.term, ...wrong.map((x) => x.term)],
    why: `${c.term}. ${stop(c.clinician)}`,
    whyNot: (picked) => {
      const x = wrong.find((w) => w.term === picked);
      return x ? `${x.term}: ${stop(x.student[0]!.toLowerCase() + x.student.slice(1))}` : null;
    },
  };
}

function shuffled<T>(a: readonly T[], rng: () => number): T[] {
  return permutation(Math.floor(rng() * 2 ** 31), a.length).map((i) => a[i]!);
}

/** What a word or a medicine is, for a wrong pick with no line of its own. */
let meanings: Map<string, string> | null = null;
function meaningOf(picked: string): string | undefined {
  // The notes' own word list first; the lesson words are written for lessons and win where both have one.
  meanings ??= new Map([...Object.values(GLOSSARY).map((g) => [g.term.toLowerCase(), `${g.term}: ${stop(g.means.replace(/\*/g, ""))}`] as const), ...DRUGS.map((d) => [d.name.toLowerCase(), `${d.name}: ${stop(d.cls)}`] as const), ...ALL_CONCEPTS.map((c) => [c.term.toLowerCase(), `${c.term}: ${stop(c.student)}`] as const)]);
  const word = picked.toLowerCase().trim();
  // "Pressured speech (fast, hard to stop)" is the same word as "Pressured speech".
  return meanings.get(word) ?? meanings.get(word.replace(/\s*\(.*\)$/, ""));
}
/** Why the option they picked is not the one, when there is something true to say. */
export function whyNotOf(c: Card, picked: string): string | null {
  return wrongPickLine(cardKey(c), picked) ?? c.whyNot?.(picked) ?? (c.tf === undefined ? meaningOf(picked) : null) ?? null;
}

let all: Card[] | null = null;
let byKey: Map<string, Card> | null = null;
/** Every quick question (built once per server). */
export function allCards(): Card[] {
  all ??= [...BLITZ_QUESTIONS.map(factCard), ...wordCards(), ...lookAlikeCards(), ...medicineCards(), ...tileCards(), ...mseWordCards(), ...lawCards(), ...lessonCards(), ...famousCards(), ...ALL_CONCEPTS.flatMap((c) => conceptCard(c.id) ?? [])];
  return all;
}
export function cardByKey(key: string): Card | undefined {
  byKey ??= new Map(allCards().map((c) => [cardKey(c), c]));
  return byKey.get(key);
}
/** The cards an old whole-set id stands for ("chain:lithium"). */
export function cardsUnder(tool: string, parent: string): Card[] {
  return allCards().filter((c) => c.tool === tool && c.parent === parent);
}
/** The options as shown, and where the right one is: the same every time for one round's seed. */
export function shownOptions(c: Card, seed: number): { options: string[]; answer: number } {
  const s = (seed ^ hash32(cardKey(c))) >>> 0;
  const made = c.make(mulberry32(s));
  if (c.tf !== undefined) return { options: made, answer: c.tf };
  // Two options that read the same would make one of them wrongly wrong.
  const unique = made.filter((o, i) => made.indexOf(o) === i);
  // The shared rules work on the order as written. A list made for this round has none, so it is sorted: the right answer never leads by its place.
  const base = c.written ? c.written.filter((o, i, a) => a.indexOf(o) === i) : [...unique].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const options = optionOrder(base, String(s), cardKey(c)).map((k) => base[k]!);
  return { options, answer: options.indexOf(made[0]!) };
}
