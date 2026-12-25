/**
 * What the browser and the app may see of a work-up. Built on the server from
 * the case and the replayed progress: text the student has not opened yet,
 * and the marking of a stage not yet submitted, never leave the server.
 */

import type { StageAhead } from "./local";
import { CHAPTERS, diagnosisById } from "../../diagnoses";
import { guideOf } from "../view";
import type { Opening } from "../types";
import {
  AREA_LABEL,
  DEBRIEF,
  HINT_COST,
  isAnswer,
  MAX_HINTS,
  minutesUsed,
  MSE_LABEL,
  P_LABEL,
  RISK_LABEL,
  scoreW,
  STAGE_LABEL,
  STAGES,
  type WorkupCase,
  type WProgress,
  type WScore,
  type WStatus,
} from "./engine";
import { hintUsesAllowance } from "../engine";
import { MOVE_LABEL, SNAP_LABEL, SNAP_POINTS, type Move, type SnapAt } from "./ddx-track";
import { budgetOn, collateralUsed, costOf, reasoningOf, spentOn, testBudget, yieldOf } from "./investigate";
import {
  AREA_COST,
  FIVE_PS,
  FOLLOW_COST,
  HISTORY_AREAS,
  HISTORY_BUDGET,
  MSE_DOMAINS,
  MSE_PICKS,
  RISK_AREAS,
  RISK_LEVELS,
  TEST_PICKS,
  type FiveP,
  type GenoLink,
  type GenoPerson,
  type Graded,
  type RiskLevel,
} from "./types";

export type WorkupView = {
  caseId: string;
  stage: number;
  stages: { id: string; label: string; done: boolean }[];
  status: WStatus;
  setting: string;
  difficulty: 1 | 2 | 3;
  opening: Opening | null;
  referral: WorkupCase["workup"]["referral"];
  history: {
    budget: number;
    used: number;
    areas: { id: string; label: string; cost: number; asked: boolean; text: string | null; follow: { id: string; ask: string; cost: number; asked: boolean; text: string | null; flag: boolean | null }[] }[];
  } | null;
  mse: {
    max: number;
    domains: { id: string; label: string; examined: boolean; finding: string | null; abnormal: boolean | null; marked: boolean | null }[];
    submitted: boolean;
  } | null;
  risk: {
    questions: { id: string; label: string; asked: boolean; answer: string | null }[];
    levels: RiskLevel[];
    actions: { i: number; text: string; grade: Graded["grade"] | null; why: string | null }[];
    picked: { level: RiskLevel; act: number } | null;
    truth: { level: RiskLevel; why: string } | null;
  } | null;
  tests: {
    max: number;
    items: {
      id: string;
      kind: string;
      label: string;
      ordered: boolean;
      result: string | null;
      need: 0 | 1 | 2 | null;
      why: string | null;
      /** Rupees and days until the result (shown from the start). */
      cost: { rs: number; days: number };
      /** How much it added, and why skipping it was unsafe: only once tests are sent. */
      yield: 0 | 1 | 2 | null;
      unsafe: string | null;
    }[];
    /** The family's budget for tests, in an investigation; null otherwise. */
    budget: number | null;
    spent: { rs: number; days: number };
  } | null;
  ddx: {
    pool: { id: string; name: string }[];
    ranked: string[] | null;
    answer: { id: string; name: string; chapter: string } | null;
    why: { id: string; name: string; text: string; correct: boolean; key: boolean }[] | null;
  } | null;
  formulation: {
    ps: { id: FiveP; label: string }[];
    factors: { id: string; text: string; placed: FiveP | null; truth: FiveP | null }[];
  } | null;
  plan: {
    items: { id: string; text: string; picked: boolean; grade: "core" | "ok" | "avoid" | null; why: string | null }[];
    submitted: boolean;
  } | null;
  debrief: {
    overview: string;
    walk: string[];
    errors: string[];
    learn: string[];
    missed: string[];
    timeline: { when: string; what: string }[];
    genogram: { people: GenoPerson[]; links: GenoLink[] };
    /** The whole case file, for reading back what was not asked. */
    file: { area: string; text: string; asked: boolean }[];
    module: string;
    lookAlikes: { name: string; whyNot: string }[];
  } | null;
  /** The investigation layer; null when the case is played without it (older screens, or started before it). */
  investigation: InvestigationView | null;
  score: WScore;
  hints: { used: number; steps: string[]; max: number; next: { n: number; points: number; usesHint: boolean } | null };
};

export type SnapView = { at: SnapAt; label: string; items: { id: string; name: string; c: number }[] };

export type PathRow = { label: string; why: string; done: boolean };

export type InvestigationView = {
  /** A differential is due now, before the stage goes on. */
  snapNow: "h" | "m" | null;
  /** The diagnoses to choose from for the running differential (no marking). */
  pool: { id: string; name: string }[] | null;
  /** The student's own committed differentials. */
  snaps: SnapView[];
  collateral: {
    budget: number;
    used: number;
    sources: { id: string; kind: "person" | "doc"; who: string; label: string; cost: number; opened: boolean; text: string | null; yield: 0 | 1 | 2 | null; why: string | null }[];
  } | null;
  /** Once the case is over. */
  debrief: {
    /** How each update moved. */
    steps: { from: string; to: string; move: Move; label: string; before: number; after: number }[];
    fit: { at: SnapAt; label: string; fit: number | null }[];
    parts: { order: number; ddx: number; invest: number; safety: number };
    /** The ideal path beside the student's, step by step; null for cases without one. */
    path: {
      ask: { ideal: PathRow[]; yours: string[] };
      mse: { ideal: PathRow[]; yours: string[] };
      tests: { ideal: PathRow[]; yours: string[] };
      ddx: { at: SnapAt; label: string; ideal: { name: string; c: number }[]; why: string; yours: { name: string; c: number }[] | null }[];
    } | null;
  } | null;
};

/** A fixed shuffle per case and list, so the right answer is never always first. */
export function seeded<T>(items: T[], key: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const dxName = (id: string) => diagnosisById(id)?.name ?? id;

export function buildWorkupView(c: WorkupCase, p: WProgress): WorkupView {
  const w = c.workup;
  const over = p.stage >= DEBRIEF;
  const at = (s: number) => p.stage >= s;
  const passed = (s: number) => p.stage > s;

  const history: WorkupView["history"] = at(1)
    ? {
        budget: HISTORY_BUDGET,
        used: minutesUsed(w, p.asked),
        areas: HISTORY_AREAS.map((id) => {
          const a = w.history[id];
          const asked = p.asked.includes(id);
          return {
            id,
            label: AREA_LABEL[id],
            cost: AREA_COST[id],
            asked,
            text: asked || over ? a.text : null,
            follow: asked || over ? (a.follow ?? []).map((f) => ({ id: f.id, ask: f.ask, cost: FOLLOW_COST, asked: p.asked.includes(f.id), text: p.asked.includes(f.id) || over ? f.text : null, flag: passed(1) ? f.flag === true : null })) : [],
          };
        }),
      }
    : null;

  const mse: WorkupView["mse"] = at(2)
    ? {
        max: MSE_PICKS,
        submitted: p.marked !== null,
        domains: MSE_DOMAINS.map((id) => {
          const examined = p.examined.includes(id);
          const shown = examined || over;
          return { id, label: MSE_LABEL[id], examined, finding: shown ? w.mse[id].text : null, abnormal: p.marked !== null && shown ? w.mse[id].abnormal : null, marked: p.marked ? p.marked.includes(id) : null };
        }),
      }
    : null;

  const riskDone = p.risk !== null;
  const risk: WorkupView["risk"] = at(3)
    ? {
        questions: RISK_AREAS.map((id) => ({ id, label: RISK_LABEL[id], asked: p.rq.includes(id), answer: p.rq.includes(id) || over ? w.risk.ask[id] : null })),
        levels: [...RISK_LEVELS],
        actions: seeded(
          w.risk.actions.map((x, i) => ({ i, text: x.text, grade: riskDone ? x.grade : null, why: riskDone ? x.why : null })),
          `${c.id}:risk`,
        ),
        picked: p.risk,
        truth: riskDone ? { level: w.risk.level, why: w.risk.levelWhy } : null,
      }
    : null;

  const tests: WorkupView["tests"] = at(4)
    ? {
        max: TEST_PICKS,
        items: w.tests.map((t) => {
          const ordered = p.tests.includes(t.id);
          return {
            id: t.id,
            kind: t.kind,
            label: t.label,
            ordered,
            result: ordered || over ? t.result : null,
            need: passed(4) ? t.need : null,
            why: passed(4) ? t.why : null,
            cost: costOf(t),
            yield: passed(4) ? yieldOf(t) : null,
            unsafe: over ? (t.unsafeSkip ?? null) : null,
          };
        }),
        budget: p.inv && budgetOn(w) ? testBudget(w) : null,
        spent: spentOn(w, p.tests),
      }
    : null;

  const ddxDone = p.ddx !== null;
  const own = new Map(c.differentials.map((d) => [d.dx, d.whyNot]));
  const ddx: WorkupView["ddx"] = at(5)
    ? {
        pool: seeded(w.ddx.pool, `${c.id}:ddx`).map((id) => ({ id, name: dxName(id) })),
        ranked: p.ddx,
        answer: ddxDone ? { id: c.answer, name: dxName(c.answer), chapter: CHAPTERS[c.chapter].name } : null,
        why: ddxDone
          ? w.ddx.pool.map((id) => ({ id, name: dxName(id), text: w.ddx.why[id] ?? own.get(id) ?? (isAnswer(c, id) ? c.overview : ""), correct: isAnswer(c, id), key: w.ddx.key.includes(id) }))
          : null,
      }
    : null;

  const formDone = p.form !== null;
  const formulation: WorkupView["formulation"] = at(6)
    ? {
        ps: FIVE_PS.map((id) => ({ id, label: P_LABEL[id] })),
        factors: seeded(w.factors, `${c.id}:form`).map((f) => ({ id: f.id, text: f.text, placed: p.form?.[f.id] ?? null, truth: formDone ? f.p : null })),
      }
    : null;

  const planDone = p.plan !== null;
  const plan: WorkupView["plan"] = at(7)
    ? {
        submitted: planDone,
        items: seeded(w.plan, `${c.id}:plan`).map((x) => ({ id: x.id, text: x.text, picked: p.plan?.includes(x.id) ?? false, grade: planDone ? x.grade : null, why: planDone ? x.why : null })),
      }
    : null;

  const score = scoreW(c, p);
  const debrief: WorkupView["debrief"] = over
    ? {
        overview: c.overview,
        walk: w.debrief.walk,
        errors: w.debrief.errors,
        learn: w.debrief.learn,
        missed: missedFrom(c, p, score),
        timeline: w.debrief.timeline,
        genogram: w.debrief.genogram,
        file: [
          ...HISTORY_AREAS.map((id) => ({ area: AREA_LABEL[id], text: w.history[id].text, asked: p.asked.includes(id) })),
          ...HISTORY_AREAS.flatMap((id) => (w.history[id].follow ?? []).map((f) => ({ area: `${AREA_LABEL[id]}: ${f.ask}`, text: f.text, asked: p.asked.includes(f.id) }))),
        ],
        module: c.module,
        lookAlikes: c.differentials.map((x) => ({ name: dxName(x.dx), whyNot: x.whyNot })),
      }
    : null;

  const guide = guideOf(c);
  const hintsOpen = !over && p.stage <= 5 && p.hints < MAX_HINTS;
  return {
    caseId: c.id,
    stage: p.stage,
    stages: STAGES.map((id, i) => ({ id, label: STAGE_LABEL[id], done: p.stage > i })),
    status: p.status,
    setting: c.setting,
    difficulty: c.difficulty,
    opening: c.opening ?? null,
    referral: w.referral,
    history,
    mse,
    risk,
    tests,
    ddx,
    formulation,
    plan,
    debrief,
    investigation: investigationOf(c, p),
    score,
    hints: { used: p.hints, steps: guide.slice(0, over ? MAX_HINTS : p.hints), max: MAX_HINTS, next: hintsOpen ? { n: p.hints + 1, points: HINT_COST[p.hints], usesHint: hintUsesAllowance(p.hints + 1) } : null },
  };
}

function askLabel(w: WorkupCase["workup"], id: string): string {
  if ((HISTORY_AREAS as readonly string[]).includes(id)) return AREA_LABEL[id as (typeof HISTORY_AREAS)[number]];
  for (const a of HISTORY_AREAS) {
    const f = w.history[a].follow?.find((x) => x.id === id);
    if (f) return f.ask;
  }
  return id;
}

function investigationOf(c: WorkupCase, p: WProgress): InvestigationView | null {
  if (!p.inv) return null;
  const w = c.workup;
  const over = p.stage >= DEBRIEF;
  const snapNow = p.stage === 2 && p.examined.length === 0 && !p.snaps.h ? "h" : p.stage === 3 && p.rq.length === 0 && p.risk === null && !p.snaps.m ? "m" : null;
  const snaps: SnapView[] = SNAP_POINTS.flatMap((at) => {
    const s = p.snaps[at];
    return s ? [{ at, label: SNAP_LABEL[at], items: s.ids.map((id, i) => ({ id, name: dxName(id), c: s.c[i] })) }] : [];
  });
  const coll = w.collateral;
  const collateral: InvestigationView["collateral"] =
    coll && p.stage >= 1
      ? {
          budget: coll.budget,
          used: collateralUsed(w, p.coll),
          sources: coll.sources.map((s) => {
            const opened = p.coll.includes(s.id);
            return { id: s.id, kind: s.kind, who: s.who, label: s.label, cost: s.cost, opened, text: opened || over ? s.text : null, yield: over ? s.yield : null, why: over ? s.why : null };
          }),
        }
      : null;

  let debrief: InvestigationView["debrief"] = null;
  if (over) {
    const r = reasoningOf(w, c.answer, c.synonyms, p);
    const ideal = w.ideal;
    const testLabel = (id: string) => w.tests.find((t) => t.id === id)?.label ?? id;
    debrief = {
      steps: r.track.steps.map((x) => ({ from: SNAP_LABEL[x.from], to: SNAP_LABEL[x.to], move: x.move, label: MOVE_LABEL[x.move], before: x.before, after: x.after })),
      fit: SNAP_POINTS.map((at) => ({ at, label: SNAP_LABEL[at], fit: r.track.fit[at] })),
      parts: { order: r.order, ddx: r.ddx, invest: r.invest, safety: r.safety },
      path: ideal
        ? {
            ask: { ideal: ideal.ask.map((x) => ({ label: askLabel(w, x.id), why: x.why, done: p.asked.includes(x.id) })), yours: p.asked.map((id) => askLabel(w, id)) },
            mse: { ideal: ideal.mse.map((x) => ({ label: MSE_LABEL[x.id], why: x.why, done: p.examined.includes(x.id) })), yours: p.examined.map((d) => MSE_LABEL[d]) },
            tests: { ideal: ideal.tests.map((x) => ({ label: testLabel(x.id), why: x.why, done: p.tests.includes(x.id) })), yours: p.tests.map(testLabel) },
            ddx: SNAP_POINTS.map((at) => {
              const e = ideal.ddx[at];
              const s = p.snaps[at];
              return { at, label: SNAP_LABEL[at], ideal: e.ids.map((id, i) => ({ name: dxName(id), c: e.conf[i] ?? 0 })), why: e.why, yours: s ? s.ids.map((id, i) => ({ name: dxName(id), c: s.c[i] })) : null };
            }),
          }
        : null,
    };
  }
  return { snapNow, pool: p.stage >= 2 ? seeded(w.ddx.pool, `${c.id}:ddx`).map((id) => ({ id, name: dxName(id) })) : null, snaps, collateral, debrief };
}

/** What the student missed, in plain words, from their own choices. */
function missedFrom(c: WorkupCase, p: WProgress, s: WScore): string[] {
  const w = c.workup;
  const out: string[] = [];
  for (const part of s.parts) out.push(...part.notes.filter((n) => !/placed well|^Follow-up questions/.test(n)));
  for (const a of HISTORY_AREAS)
    for (const f of w.history[a].follow ?? []) if (f.flag && !p.asked.includes(f.id)) out.push(`You did not ask: "${f.ask}" ${f.text}`);
  if (p.risk && p.risk.level !== w.risk.level) out.push(`Risk was ${w.risk.level}, and you rated it ${p.risk.level}. ${w.risk.levelWhy}`);
  for (const t of w.tests) if (t.need === 2 && !p.tests.includes(t.id)) out.push(`${t.label} was worth ordering. ${t.why}`);
  for (const x of w.plan) if (x.grade === "core" && p.plan && !p.plan.includes(x.id)) out.push(`Left out of your plan: ${x.text}`);
  return out;
}

/** The answers of the open stage, sent with it so its taps show at once (local.ts). Null where a stage has no taps. */
export function stageAhead(c: WorkupCase, p: WProgress): StageAhead | null {
  const w = c.workup;
  if (p.status !== "playing") return null;
  if (p.stage === 1) {
    const answers: Record<string, string> = {};
    const follow: NonNullable<StageAhead["follow"]> = {};
    for (const id of HISTORY_AREAS) {
      const a = w.history[id];
      answers[id] = a.text;
      follow[id] = (a.follow ?? []).map((f) => ({ id: f.id, ask: f.ask, cost: FOLLOW_COST }));
      for (const f of a.follow ?? []) answers[f.id] = f.text;
    }
    if (p.inv) for (const s of w.collateral?.sources ?? []) answers[s.id] = s.text;
    return { stage: 1, answers, follow };
  }
  if (p.stage === 2) return { stage: 2, answers: Object.fromEntries(MSE_DOMAINS.map((id) => [id, w.mse[id].text])) };
  if (p.stage === 3) return { stage: 3, answers: Object.fromEntries(RISK_AREAS.map((id) => [id, w.risk.ask[id]])) };
  if (p.stage === 4) return { stage: 4, answers: Object.fromEntries(w.tests.map((t) => [t.id, t.result])) };
  return null;
}
