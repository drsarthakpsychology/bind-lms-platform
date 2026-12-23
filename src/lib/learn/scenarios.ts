/**
 * "What would you do?": tricky, branching clinic moments. Each option has a
 * consequence, so students learn what their words and choices lead to.
 * best = what a good clinician does; ok = acceptable but misses something;
 * harm = a common mistake with a real cost.
 */
import type { PrepExam } from "@/lib/prep/types";
import { SCENARIO_BANK } from "./scenario-bank";
import { SCENARIOS_CORE } from "./scenario-core";
import { fromRows, mergeHistory, type History, type HistoryRow } from "@/lib/history/order";
import { withGuides } from "./scenario-guides";
import { MERGED_INTO, NEW_SCENARIOS, RICH_SCENARIOS } from "./scenario-rich";
/** Scoring stays on these three (older app builds read only this): best full marks, ok a near miss, harm wrong. */
export type Outcome = "best" | "ok" | "harm";
/** The finer grade a deep case shows: poor scores as harm (wrong) but is named as a weak, not a dangerous, choice. */
export type Grade = "best" | "acceptable" | "poor" | "harmful";
/**
 * `consequence` is what happens and why in one line (every player reads it).
 * Deep cases also carry `result` (what happens next) and `why` (the reason
 * this choice is right or wrong here) apart, and the finer `grade`.
 */
export type Choice = { text: string; outcome: Outcome; consequence: string; grade?: Grade; result?: string; why?: string };
/** `hints`: 1 the area to think in, 2 the key detail and why, 3 narrow the choice. Every beat has them once guides are added. */
export type Beat = { says: string; context?: string; choices: Choice[]; hints?: [string, string, string] };
/** The free starting picture: where you are and your role, then the story so far. */
export type Opening = { setting: string; lines: string[] };
/** What to take away (rich cases): the principle by name, the clinical point, common errors, and a short debrief of the reasoning. */
export type Learn = { concept: string; point: string; errors: string[]; debrief?: string };
/** One labelled part of the case file (deep cases): where you are, who is here, the story so far, what the family says, what you notice, culture and beliefs. */
export type FactKind = "setting" | "present" | "history" | "collateral" | "observed" | "culture";
export type Fact = { kind: FactKind; text: string };
/** Where the decision sits in clinical work. */
export type Area = "assessment" | "risk" | "emergency" | "crisis" | "treatment" | "liaison" | "child-family" | "boundaries";
/** Difficulty ladder: 1 recognise, 2 recall, 3 apply, 4 tell look-alikes apart, 5 full case. */
export type ScenarioDifficulty = 1 | 2 | 3 | 4 | 5;
export type Scenario = {
  id: string;
  topic: string;
  /** Study note this scenario hangs off (for the note's "What would you do?" link). */
  noteId: string;
  who: string;
  beats: Beat[];
  area: Area;
  difficulty: ScenarioDifficulty;
  /** One-line learning objective. */
  objective: string;
  exams: PrepExam[];
  /** Study module for "Learn this". */
  moduleId: string;
  opening?: Opening;
  /** The case file in labelled parts (deep cases). `opening` carries the same text for older players. */
  facts?: Fact[];
  learn?: Learn;
};

/** Core scenarios plus the authored bank; ids are stable. */
export const SCENARIOS: Scenario[] = [...SCENARIOS_CORE, ...SCENARIO_BANK, ...NEW_SCENARIOS]
  // The most used cases, rebuilt in the rich shape (same id, so answer history carries on).
  .map((x) => RICH_SCENARIOS.get(x.id) ?? x)
  // Near-duplicates folded into a rich case are no longer dealt.
  .filter((x) => !MERGED_INTO.has(x.id))
  .map(withGuides);

/** The id a case is dealt under now: a merged-away id maps to the case that kept its lesson. */
export function scenarioId(id: string): string {
  return MERGED_INTO.get(id) ?? id;
}

/** Every id the answer history may hold for these cases: the dealt ones and the merged-away ones. */
export const SCENARIO_HISTORY_IDS: readonly string[] = [...SCENARIOS.map((x) => x.id), ...MERGED_INTO.keys()];

type ItemRow = { item: string; seen: number; ok: boolean | null; at: number; due: number | null };
/**
 * History rows with merged-away ids folded into the case that kept the
 * lesson: a student who played a removed case has played its survivor.
 * Where both exist, the latest answer wins and the plays add up.
 */
export function foldMergedHistory<R extends ItemRow>(rows: readonly R[]): R[] {
  const out = new Map<string, R>();
  for (const r of rows) {
    const item = scenarioId(r.item);
    const had = out.get(item);
    if (!had) {
      out.set(item, { ...r, item });
      continue;
    }
    const late = r.at >= had.at ? r : had;
    out.set(item, { ...late, item, seen: had.seen + r.seen });
  }
  return [...out.values()];
}

/** The answer history a round is dealt from: the server's rows and this browser's, both folded through merges. */
export function scenarioHistory(server: readonly HistoryRow[], local: History): Map<string, HistoryRow> {
  return mergeHistory(fromRows(foldMergedHistory(server)), fromRows(foldMergedHistory([...local.values()])));
}

/**
 * A saved round's patients now: ids follow merges, and a kept case that
 * appears twice (a round held both the removed id and the kept one) shows
 * once. `at` is where the saved place lands in the new list. Null when any
 * id no longer resolves.
 */
export function savedRound(ids: unknown, at: number, byId: (id: string) => Scenario | undefined = scenarioById): { deck: Scenario[]; at: number } | null {
  if (!Array.isArray(ids) || !ids.length) return null;
  const deck: Scenario[] = [];
  let place = -1;
  for (const [i, id] of ids.entries()) {
    const sc = typeof id === "string" ? byId(id) : undefined;
    if (!sc) return null;
    let k = deck.indexOf(sc);
    if (k < 0) k = deck.push(sc) - 1;
    if (i === at) place = k;
  }
  return place < 0 ? null : { deck, at: place };
}

/** A case by id, following merges (a saved round or old answer history may hold a removed id). */
export function scenarioById(id: string): Scenario | undefined {
  const want = scenarioId(id);
  return SCENARIOS.find((x) => x.id === want);
}

/** "Words matter": pick the better way to say it. */
export const WORDS: { worse: string; better: string; why: string }[] = [
  { worse: "committed suicide", better: "died by suicide", why: "'Committed' suggests a crime. Suicide is a health outcome." },
  { worse: "a schizophrenic", better: "a person with schizophrenia", why: "Person-first: the illness isn't their identity." },
  { worse: "the patient is lying", better: "the account is inconsistent with collateral", why: "Describe facts; don't assume intent." },
  { worse: "attention-seeking", better: "seeking connection / help in a risky way", why: "The behaviour is a signal of need; labels shut down curiosity." },
  { worse: "non-compliant", better: "not taking the medicine as prescribed (reasons explored)", why: "Invites the 'why': side effects, cost, beliefs." },
  { worse: "patient claims to hear voices", better: "patient reports hearing voices", why: "'Claims' implies disbelief. 'Reports' is neutral." },
  { worse: "drug addict", better: "person with a substance use disorder", why: "Reduces stigma and treats it as a health condition." },
  { worse: "failed suicide attempt", better: "survived a suicide attempt", why: "'Failed' implies death was a goal to succeed at." },
  { worse: "manipulative", better: "describes what happened and its effect", why: "Write the behaviour, not a judgement." },
  { worse: "OCD (meaning tidy)", better: "very organised", why: "Using diagnoses as adjectives trivialises real illness." },
];
