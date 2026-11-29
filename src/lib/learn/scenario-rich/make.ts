import { exams } from "@/lib/library/exams";
import { SCENARIO_BANK } from "../scenario-bank";
import type { Area, Beat, Choice, Fact, FactKind, Grade, Outcome, Scenario, ScenarioDifficulty } from "../scenarios";

/**
 * Authoring for the deep "What would you do?" cases: a case file in labelled
 * parts, then one or more decisions with 4 to 6 graded choices. A choice is
 * [mark, text, what happens next, why]. Marks: b best, a acceptable but
 * weaker, p poor (a real mistake, scored as wrong), h harmful.
 */
const GRADE: Record<string, Grade> = { b: "best", a: "acceptable", p: "poor", h: "harmful" };
/** Scoring is unchanged: acceptable is a near miss, poor and harmful are wrong. */
const OUTCOME: Record<Grade, Outcome> = { best: "best", acceptable: "ok", poor: "harm", harmful: "harm" };

export type RawChoice = [string, string, string, string];
export type RawBeat = { says: string; context?: string; hints: [string, string, string]; choices: RawChoice[] };
export type CaseFile = {
  /** Where you are and your role. */
  setting: string;
  /** Who is in the room, and who brought them. */
  present: string;
  /** The story so far, with its timeline. */
  history: string;
  /** What the family or others say, often not quite the same story. */
  collateral?: string;
  /** What you see and hear yourself. */
  observed: string;
  /** Beliefs, family system, language and community that shape the case. */
  culture?: string;
};
export type DeepBody = CaseFile & {
  who?: string;
  objective?: string;
  beats: RawBeat[];
  concept: string;
  point: string;
  errors: string[];
  /** A few sentences on the reasoning: what the case turned on and why the best choice wins. */
  debrief: string;
};

const ORDER: FactKind[] = ["setting", "present", "history", "collateral", "observed", "culture"];

function beatsOf(id: string, raw: RawBeat[]): Beat[] {
  return raw.map((b) => ({
    says: b.says,
    ...(b.context ? { context: b.context } : {}),
    hints: b.hints,
    choices: b.choices.map(([m, text, result, why]): Choice => {
      const grade = GRADE[m];
      if (!grade) throw new Error(`case ${id}: unknown mark ${m}`);
      return { text, outcome: OUTCOME[grade], grade, result, why, consequence: `${result} ${why}` };
    }),
  }));
}

function body(id: string, o: DeepBody): Pick<Scenario, "opening" | "facts" | "beats" | "learn"> {
  const facts: Fact[] = ORDER.flatMap((kind) => (o[kind] ? [{ kind, text: o[kind]! }] : []));
  return {
    // Older players read only the opening: the same case file, as plain lines.
    opening: { setting: o.setting, lines: facts.filter((f) => f.kind !== "setting").map((f) => f.text) },
    facts,
    beats: beatsOf(id, o.beats),
    learn: { concept: o.concept, point: o.point, errors: o.errors, debrief: o.debrief },
  };
}

/**
 * A deep case built on an existing bank case: it keeps that case's id, area,
 * topic, links and exam tags (so answer history and study links carry on)
 * and replaces what the student reads.
 */
export function rich(id: string, o: DeepBody): Scenario {
  const base = SCENARIO_BANK.find((x) => x.id === id);
  if (!base) throw new Error(`rich: unknown case ${id}`);
  return { ...base, who: o.who ?? base.who, objective: o.objective ?? base.objective, ...body(id, o) };
}

type Meta = { area: Area; topic: string; noteId: string; moduleId: string; difficulty: ScenarioDifficulty; exams: string; objective: string; who: string };

/** A new deep case with its own id. */
export function fresh(id: string, m: Meta, o: Omit<DeepBody, "who" | "objective">): Scenario {
  return { id, area: m.area, topic: m.topic, noteId: m.noteId, moduleId: m.moduleId, difficulty: m.difficulty, exams: exams(m.exams), objective: m.objective, who: m.who, ...body(id, o) };
}

/** TEMP: the earlier rich shape, until every batch is rewritten. */
export function legacyRich(id: string, o: { who?: string; objective?: string; setting: string; lines: string[]; beats: { says: string; context?: string; hints: [string, string, string]; choices: [string, string, string][] }[]; concept: string; point: string; errors: string[] }): Scenario {
  const base = SCENARIO_BANK.find((x) => x.id === id);
  if (!base) throw new Error(`rich: unknown case ${id}`);
  const M: Record<string, Outcome> = { b: "best", o: "ok", h: "harm" };
  return { ...base, who: o.who ?? base.who, objective: o.objective ?? base.objective, opening: { setting: o.setting, lines: o.lines }, beats: o.beats.map((b) => ({ says: b.says, ...(b.context ? { context: b.context } : {}), hints: b.hints, choices: b.choices.map(([m, text, consequence]) => ({ text, outcome: M[m]!, consequence })) })), learn: { concept: o.concept, point: o.point, errors: o.errors } };
}
