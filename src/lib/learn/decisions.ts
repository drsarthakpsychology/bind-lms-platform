/**
 * Patient decisions: every "what do you do now" case in one library. The
 * patients of "What would you do?" (./scenarios), the law and ethics
 * dilemmas and the "know when to refer" clients, all in the same shape, so
 * one player deals, marks and saves them. Nothing is copied: the dilemmas and
 * clients are read from their own files and turned into cases here.
 *
 * Their ids carry a prefix ("ethics:", "refer:"), so their answers sit in the
 * same answer history without ever meeting an older id. Older app builds,
 * which are sent the whole list with its grades, still get SCENARIOS only.
 *
 * Server only (it holds the grades). Pure.
 */
import { ETHICS_DILEMMAS, type EthicDilemma } from "@/lib/practice/ethics";
import { OUT_OF_DEPTH_SCENARIOS, scoreReferralDecision, type OutOfDepthScenario } from "@/lib/out-of-depth/scenarios";
import { orderByHistory, type History } from "@/lib/history/order";
import { freshRound } from "@/lib/cases/fresh";
import { SCENARIO_HISTORY_IDS, SCENARIOS, scenarioById, type Scenario } from "./scenarios";
import type { DecisionTopic } from "./decision-topics";

/** The question a vignette ends on ("Which action comes first?") is what the student answers; the rest is the picture. */
export function splitAsk(text: string): { picture: string; ask: string } {
  const m = /^([\s\S]*[.!?'"”’)])\s+([^.!?]+\?)$/.exec(text.trim());
  return m ? { picture: m[1]!, ask: m[2]! } : { picture: text.trim(), ask: "What do you do?" };
}

const LAW_NAME: Partial<Record<EthicDilemma["tag"], string>> = { "MHCA 2017": "Mental health law", POCSO: "Child protection law", "RCI scope": "Your scope", Minor: "Working with minors", Forensic: "Court work" };
const right = (s: string) => s.replace(/^Correct[.:]\s*/, "");

function lawCase(d: EthicDilemma): Scenario {
  const { picture, ask } = splitAsk(d.vignette);
  const topic = LAW_NAME[d.tag] ?? d.tag;
  return {
    id: `ethics:${d.id}`,
    topic,
    noteId: "ethics-law",
    who: d.setting,
    area: "boundaries",
    difficulty: 3,
    objective: `Act within the law: ${topic.toLowerCase()}`,
    exams: [],
    moduleId: "ethics-law",
    beats: [{ says: ask, context: picture, choices: d.options.map((o) => ({ text: o.label, outcome: o.correct ? "best" : "harm", grade: o.correct ? "best" : "poor", consequence: right(o.consequence) })) }],
    learn: { concept: "The law", point: d.law, errors: [] },
  };
}

function referCase(s: OutOfDepthScenario): Scenario {
  const { picture, ask } = splitAsk(s.vignette);
  return {
    id: `refer:${s.id}`,
    topic: "When to refer",
    noteId: "refer",
    who: "Your client",
    area: "liaison",
    difficulty: 2,
    objective: "Know when to continue, refer or stop",
    exams: [],
    moduleId: "ethics-law",
    beats: [
      {
        says: ask,
        context: picture,
        choices: s.options.map((o) => {
          const { correct, overReferral } = scoreReferralDecision(s, o.option);
          if (correct) return { text: o.label, outcome: "best" as const, grade: "best" as const, consequence: "Your client gets the right help at the right time." };
          return { text: o.label, outcome: "harm" as const, grade: "poor" as const, consequence: overReferral ? "You pass on someone you could have helped yourself. That is a harm too." : "Your client does not get what is needed here." };
        }),
      },
    ],
    learn: { concept: "Why", point: s.reasoning, errors: [] },
  };
}

export const LAW_CASES: Scenario[] = ETHICS_DILEMMAS.map(lawCase);
export const REFER_CASES: Scenario[] = OUT_OF_DEPTH_SCENARIOS.map(referCase);
const EXTRA = new Map([...LAW_CASES, ...REFER_CASES].map((x) => [x.id, x]));

export function decisionById(id: string): Scenario | undefined {
  return EXTRA.get(id) ?? scenarioById(id);
}
/** Every id the answer history may hold for these cases. */
export const DECISION_HISTORY_IDS: readonly string[] = [...SCENARIO_HISTORY_IDS, ...EXTRA.keys()];

/** The cases a round may be dealt from. `law`: the ethics switch is on for this student. */
export function decisionPool(opts: { topic?: DecisionTopic; noteId?: string; law?: boolean; history?: History } = {}): Scenario[] {
  const { topic = "all", noteId, law = false, history } = opts;
  if (noteId) return SCENARIOS.filter((x) => x.noteId === noteId);
  const all = law ? [...SCENARIOS, ...EXTRA.values()] : SCENARIOS;
  switch (topic) {
    case "risk":
      return all.filter((x) => x.area === "risk" || x.area === "emergency" || x.area === "crisis");
    case "assess":
      return all.filter((x) => x.area === "assessment");
    case "treat":
      return SCENARIOS.filter((x) => x.area === "treatment" || x.area === "liaison");
    case "family":
      return all.filter((x) => x.area === "child-family");
    case "bounds":
      return SCENARIOS.filter((x) => x.area === "boundaries");
    case "law":
      return law ? LAW_CASES : [];
    case "refer":
      return law ? REFER_CASES : [];
    case "again":
      return all.filter((x) => history?.get(x.id)?.ok === false);
    default:
      return all;
  }
}

/** How hard a new case may be: easy ones until ten are done, everything once most of them went well. */
export function hardest(pool: readonly Scenario[], history: History): number {
  const done = pool.flatMap((x) => history.get(x.id) ?? []).filter((r) => r.ok !== null);
  const ok = done.filter((r) => r.ok).length;
  return done.length < 10 ? 3 : ok / done.length >= 0.7 ? 5 : 4;
}

/**
 * One round: new cases at the student's level (this week's set first), with
 * one they got wrong that is due again, and in the mix at least one law or
 * refer case. Never opens on the old one.
 */
export function decisionRound(pool: readonly Scenario[], opts: { topic: DecisionTopic; history: History; now: number; student: string; rng: () => number; size: number }): { round: Scenario[]; recycled: boolean } {
  const { topic, history, now, student, rng, size } = opts;
  const id = (x: Scenario) => x.id;
  if (topic === "again") return { round: orderByHistory(pool, id, history, now, rng).slice(0, size), recycled: false };
  const top = hardest(pool, history);
  const at = pool.filter((x) => x.difficulty <= top);
  const deal = (from: readonly Scenario[], n: number) => freshRound(from, id, n, { history, now, student, rng, level: (x) => x.difficulty });
  let r = deal(at, size);
  if (r.recycled || r.round.length < size) r = deal(pool, size);
  if (r.recycled) return r;
  const round = [...r.round];
  const extra = (x: Scenario) => EXTRA.has(x.id);
  if (topic === "all" && round.length > 1 && pool.some(extra) && !round.some(extra)) {
    const one = deal(pool.filter(extra), 1);
    if (!one.recycled && one.round[0]) round[1] = one.round[0];
  }
  const due = pool.filter((x) => {
    const h = history.get(x.id);
    return h?.ok === false && (h.due ?? 0) <= now;
  });
  const again = orderByHistory(due, id, history, now, rng)[0];
  if (again && round.length > 2) round[2] = again;
  return { round, recycled: false };
}
