/**
 * Work-up rules for the Daily case. Pure (no I/O, no clock, no randomness),
 * so the server replays the stored move log and scores it the same way every
 * time. The browser and the app only send moves; they never score.
 *
 * Stages, in order: 0 referral, 1 history, 2 mental state, 3 risk, 4 tests,
 * 5 differentials, 6 formulation, 7 plan, 8 debrief. A move only counts in
 * its own stage; submitting a stage locks it and opens the next.
 *
 * Points (100 in all, then minus the hints used, as in the clue game):
 * history 20, mental state 10, risk 15, tests 5, differentials 20,
 * formulation 15, plan 15. Unsafe risk actions and plan items cost points.
 */

import { cleanLog, HINT_COST, hintPoints, MAX_HINTS } from "../engine";
import type { Snap, SnapAt } from "./ddx-track";
import { budgetOn, collateralSource, collateralUsed, reasoningOf, REASONING_MAX, spentOn, testBudget } from "./investigate";
import type { DailyCase } from "../types";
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
  type HistoryAreaId,
  type MseDomainId,
  type RiskAreaId,
  type RiskLevel,
  type Workup,
} from "./types";

export { HINT_COST, MAX_HINTS };

export const STAGES = ["referral", "history", "mse", "risk", "tests", "ddx", "formulation", "plan", "debrief"] as const;
export type StageId = (typeof STAGES)[number];
export const DEBRIEF = 8;
export const MAX_WLOG = 160;

export type WAction =
  /** `inv` on the first "next" (the referral) starts the case as an investigation in one move. */
  | { t: "w"; k: "next"; inv?: true }
  | { t: "w"; k: "ask"; id: string }
  | { t: "w"; k: "exam"; id: string }
  | { t: "w"; k: "mse"; ids: string[] }
  | { t: "w"; k: "rq"; id: string }
  | { t: "w"; k: "risk"; lv: string; i: number }
  | { t: "w"; k: "test"; id: string }
  | { t: "w"; k: "ddx"; ids: string[]; c?: number[] }
  /** Investigation (newer web screens): turn on the running differential, test costs and collateral. Only at the referral. */
  | { t: "w"; k: "inv" }
  /** A committed differential after the history (h, before any examining) or after the mental state (m, before any risk question). */
  | { t: "w"; k: "ddx-snap"; at: "h" | "m"; ids: string[]; c: number[] }
  /** Ask an informant or read a document, during the history. */
  | { t: "w"; k: "coll"; id: string }
  | { t: "w"; k: "form"; m: Record<string, string> }
  | { t: "w"; k: "plan"; ids: string[] }
  | { t: "hint" }
  | { t: "giveup" };

export type WStatus = "playing" | "solved" | "lost";

export type WProgress = {
  stage: number;
  /** History areas and follow-ups asked, in order. */
  asked: string[];
  examined: MseDomainId[];
  marked: MseDomainId[] | null;
  rq: RiskAreaId[];
  risk: { level: RiskLevel; act: number } | null;
  tests: string[];
  ddx: string[] | null;
  form: Record<string, FiveP> | null;
  plan: string[] | null;
  hints: number;
  status: WStatus;
  /** Played as an investigation (running differential, costs, collateral, Reasoning score). */
  inv: boolean;
  /** The committed differentials; t is the final ranking. */
  snaps: Partial<Record<SnapAt, Snap>>;
  /** Collateral sources opened, in order. */
  coll: string[];
};

export type WorkupCase = DailyCase & { workup: Workup };

export function hasWorkup(c: DailyCase): c is WorkupCase {
  return !!c.workup;
}

export function startW(): WProgress {
  return { stage: 0, asked: [], examined: [], marked: null, rq: [], risk: null, tests: [], ddx: null, form: null, plan: null, hints: 0, status: "playing", inv: false, snaps: {}, coll: [] };
}

/** Minutes used so far in history taking. */
export function minutesUsed(w: Workup, asked: string[]): number {
  let t = 0;
  for (const id of asked) t += (HISTORY_AREAS as readonly string[]).includes(id) ? AREA_COST[id as HistoryAreaId] : followOf(w, id) ? FOLLOW_COST : 0;
  return t;
}

/** The follow-up with this id ("area.n") and its area. */
export function followOf(w: Workup, id: string): { area: HistoryAreaId; ask: string; text: string; flag: boolean } | null {
  const [area] = id.split(".");
  if (!(HISTORY_AREAS as readonly string[]).includes(area)) return null;
  const f = w.history[area as HistoryAreaId].follow?.find((x) => x.id === id);
  return f ? { area: area as HistoryAreaId, ask: f.ask, text: f.text, flag: f.flag === true } : null;
}

function finish(c: WorkupCase, p: WProgress, lost = false): WProgress {
  const solved = !lost && (p.ddx ?? []).some((d) => isAnswer(c, d));
  return { ...p, stage: DEBRIEF, status: solved ? "solved" : "lost" };
}

export function isAnswer(c: DailyCase, dx: string): boolean {
  return dx === c.answer || c.synonyms.includes(dx);
}

/** Apply one move. A move that changes nothing returns the same object. */
export function applyW(c: WorkupCase, p: WProgress, a: WAction): WProgress {
  if (p.status !== "playing") return p;
  const w = c.workup;
  if (a.t === "hint") return p.hints >= MAX_HINTS || p.stage > 5 ? p : { ...p, hints: p.hints + 1 };
  if (a.t === "giveup") return finish(c, p, true);
  switch (a.k) {
    case "inv":
      return p.stage !== 0 || p.inv ? p : { ...p, inv: true };
    case "ddx-snap": {
      if (!p.inv || p.snaps[a.at]) return p;
      if (a.at === "h" ? p.stage !== 2 || p.examined.length > 0 : p.stage !== 3 || p.rq.length > 0 || p.risk !== null) return p;
      const snap = snapOf(w, a.ids, a.c);
      return snap ? { ...p, snaps: { ...p.snaps, [a.at]: snap } } : p;
    }
    case "coll": {
      if (!p.inv || p.stage !== 1 || p.coll.includes(a.id)) return p;
      const src = collateralSource(w, a.id);
      if (!src || collateralUsed(w, p.coll) + src.cost > w.collateral!.budget) return p;
      return { ...p, coll: [...p.coll, a.id] };
    }
    case "next":
      // Stages with a written answer move on by submitting it.
      if (![0, 1, 4].includes(p.stage)) return p;
      return { ...p, stage: p.stage + 1, ...(p.stage === 0 && a.inv ? { inv: true } : {}) };
    case "ask": {
      if (p.stage !== 1 || p.asked.includes(a.id)) return p;
      const isArea = (HISTORY_AREAS as readonly string[]).includes(a.id);
      const f = isArea ? null : followOf(w, a.id);
      if (!isArea && (!f || !p.asked.includes(f.area))) return p;
      const cost = isArea ? AREA_COST[a.id as HistoryAreaId] : FOLLOW_COST;
      if (minutesUsed(w, p.asked) + cost > HISTORY_BUDGET) return p;
      return { ...p, asked: [...p.asked, a.id] };
    }
    case "exam": {
      if (p.stage !== 2 || !(MSE_DOMAINS as readonly string[]).includes(a.id)) return p;
      const id = a.id as MseDomainId;
      if (p.examined.includes(id) || p.examined.length >= MSE_PICKS) return p;
      return { ...p, examined: [...p.examined, id] };
    }
    case "mse": {
      if (p.stage !== 2) return p;
      const marked = [...new Set(a.ids)].filter((x): x is MseDomainId => p.examined.includes(x as MseDomainId));
      return { ...p, marked, stage: 3 };
    }
    case "rq": {
      if (p.stage !== 3 || !(RISK_AREAS as readonly string[]).includes(a.id) || p.rq.includes(a.id as RiskAreaId)) return p;
      return { ...p, rq: [...p.rq, a.id as RiskAreaId] };
    }
    case "risk": {
      if (p.stage !== 3 || !(RISK_LEVELS as readonly string[]).includes(a.lv)) return p;
      if (!Number.isInteger(a.i) || a.i < 0 || a.i >= w.risk.actions.length) return p;
      return { ...p, risk: { level: a.lv as RiskLevel, act: a.i }, stage: 4 };
    }
    case "test": {
      if (p.stage !== 4 || p.tests.includes(a.id) || p.tests.length >= TEST_PICKS || !w.tests.some((x) => x.id === a.id)) return p;
      // In an investigation the family's money runs out too (older screens never had a budget).
      if (p.inv && budgetOn(w) && spentOn(w, [...p.tests, a.id]).rs > testBudget(w)) return p;
      return { ...p, tests: [...p.tests, a.id] };
    }
    case "ddx": {
      if (p.stage !== 5) return p;
      const ids = [...new Set(a.ids)].filter((x) => w.ddx.pool.includes(x));
      if (ids.length !== 3) return p;
      const t = p.inv ? snapOf(w, ids, a.c) : null;
      const snaps = t ? { ...p.snaps, t } : p.snaps;
      return { ...p, ddx: ids, snaps, stage: 6 };
    }
    case "form": {
      if (p.stage !== 6) return p;
      const form: Record<string, FiveP> = {};
      for (const f of w.factors) {
        const v = a.m[f.id];
        if (!(FIVE_PS as readonly string[]).includes(v)) return p;
        form[f.id] = v as FiveP;
      }
      return { ...p, form, stage: 7 };
    }
    case "plan": {
      if (p.stage !== 7) return p;
      const plan = [...new Set(a.ids)].filter((x) => w.plan.some((y) => y.id === x));
      return finish(c, { ...p, plan });
    }
  }
  return p;
}

/** Three distinct pool ids and three confidences (1 to 9; missing ones fall back to rank order). */
function snapOf(w: Workup, raw: string[], c?: number[]): Snap | null {
  const ids = [...new Set(raw)].filter((x) => w.ddx.pool.includes(x));
  if (ids.length !== 3 || raw.length !== 3) return null;
  const conf = ids.map((_, i) => {
    const v = c?.[i];
    return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 9 ? v : [5, 3, 2][i];
  });
  return { ids, c: conf };
}

const nums = (x: unknown): number[] | null => (Array.isArray(x) && x.length <= 3 && x.every((n) => typeof n === "number" && Number.isFinite(n)) ? (x as number[]) : null);

/** Keep only well-formed work-up moves (the log may come from the browser). Classic moves are dropped, except hints. */
export function cleanWLog(raw: unknown): WAction[] {
  if (!Array.isArray(raw)) return [];
  const out: WAction[] = [];
  const str = (x: unknown) => (typeof x === "string" && x.length > 0 && x.length < 60 ? x : null);
  const strs = (x: unknown) => (Array.isArray(x) ? x.slice(0, 20).map(str).filter((s): s is string => !!s) : null);
  for (const x of raw.slice(0, MAX_WLOG)) {
    if (!x || typeof x !== "object") continue;
    const r = x as Record<string, unknown>;
    if (r.t === "hint" || r.t === "giveup") {
      out.push({ t: r.t });
      continue;
    }
    if (r.t !== "w") continue;
    const id = str(r.id);
    const ids = strs(r.ids);
    switch (r.k) {
      case "next":
        out.push(r.inv === true ? { t: "w", k: "next", inv: true } : { t: "w", k: "next" });
        break;
      case "inv":
        out.push({ t: "w", k: "inv" });
        break;
      case "ddx-snap": {
        const c = nums(r.c);
        if (ids && c && (r.at === "h" || r.at === "m")) out.push({ t: "w", k: "ddx-snap", at: r.at, ids, c });
        break;
      }
      case "ask":
      case "coll":
      case "exam":
      case "rq":
      case "test":
        if (id) out.push({ t: "w", k: r.k, id });
        break;
      case "ddx": {
        const c = nums(r.c);
        if (ids) out.push(c ? { t: "w", k: "ddx", ids, c } : { t: "w", k: "ddx", ids });
        break;
      }
      case "mse":
      case "plan":
        if (ids) out.push({ t: "w", k: r.k, ids });
        break;
      case "risk":
        if (str(r.lv) && typeof r.i === "number") out.push({ t: "w", k: "risk", lv: r.lv as string, i: r.i });
        break;
      case "form":
        if (r.m && typeof r.m === "object" && !Array.isArray(r.m)) {
          const m: Record<string, string> = {};
          for (const [key, v] of Object.entries(r.m as Record<string, unknown>).slice(0, 30)) if (str(key) && str(v)) m[key] = v as string;
          out.push({ t: "w", k: "form", m });
        }
        break;
    }
  }
  return out;
}

/** Is this stored log a work-up (any work-up move in it)? */
export function isWorkupLog(raw: unknown): boolean {
  return Array.isArray(raw) && raw.some((x) => !!x && typeof x === "object" && (x as { t?: unknown }).t === "w");
}

/**
 * Whether a row is played as the staged work-up. A work-up row stays one. A
 * row with any clue-game move (a clue, a test, a guess or giving up) stays a
 * clue game until it is finished and after, so a case started on an older
 * screen is never switched half way. Hints alone don't count: both games log
 * them the same way, and a work-up whose first move was a hint must stay a
 * work-up. Otherwise the client's ask decides (`format: "workup"`). Pure.
 */
export function playsAsWorkup(c: DailyCase, raw: unknown, wantsWorkup: boolean): boolean {
  if (!hasWorkup(c)) return false;
  if (isWorkupLog(raw)) return true;
  const clueStarted = cleanLog(raw).some((a) => a.t !== "hint");
  return wantsWorkup && !clueStarted;
}

export function replayW(c: WorkupCase, log: WAction[]): { progress: WProgress; log: WAction[] } {
  let p = startW();
  const kept: WAction[] = [];
  for (const a of log) {
    const next = applyW(c, p, a);
    if (next !== p) {
      kept.push(a);
      p = next;
    }
  }
  return { progress: p, log: kept };
}

export type PartId = "history" | "mse" | "risk" | "tests" | "ddx" | "formulation" | "plan";
export type Part = { id: PartId; label: string; got: number; max: number; done: boolean; notes: string[] };
/**
 * `total` (out of 100) is the seven parts minus hints, the same for the same
 * moves on every screen: it is what is saved, paid and compared. Reasoning
 * (investigations only) is a separate score beside it, never added in.
 */
export type WScore = { parts: Part[]; hintLoss: number; total: number; reasoning?: { got: number; max: number; done: boolean; notes: string[] } | null };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** The score so far, part by part. Parts not yet submitted count 0 and say so. */
export function scoreW(c: WorkupCase, p: WProgress): WScore {
  const w = c.workup;
  const over = p.stage >= DEBRIEF;
  const parts: Part[] = [];

  // History: the must-ask areas and the deciding follow-ups (weight 2 each), useful areas a little.
  {
    const must = HISTORY_AREAS.filter((a) => w.history[a].yield === 2);
    const useful = HISTORY_AREAS.filter((a) => w.history[a].yield === 1);
    const flags = HISTORY_AREAS.flatMap((a) => (w.history[a].follow ?? []).filter((f) => f.flag).map((f) => f.id));
    const max = 2 * (must.length + flags.length) || 1;
    const got = 2 * must.filter((a) => p.asked.includes(a)).length + 2 * flags.filter((f) => p.asked.includes(f)).length + 0.5 * useful.filter((a) => p.asked.includes(a)).length;
    const done = p.stage > 1;
    const notes: string[] = [];
    const missed = must.filter((a) => !p.asked.includes(a));
    if (done && missed.length) notes.push(`Not asked: ${missed.map((a) => AREA_LABEL[a].toLowerCase()).join(", ")}.`);
    const missedFlags = flags.filter((f) => !p.asked.includes(f));
    if (done && missedFlags.length) notes.push(`Follow-up questions that mattered and were not asked: ${missedFlags.length}.`);
    parts.push({ id: "history", label: "History", got: done ? clamp(Math.round((20 * got) / max), 0, 20) : 0, max: 20, done, notes });
  }

  // Mental state: examine the domains with findings, mark them correctly.
  {
    const abn = MSE_DOMAINS.filter((d) => w.mse[d].abnormal);
    const done = p.marked !== null;
    let got = 0;
    const notes: string[] = [];
    if (done) {
      const seen = abn.filter((d) => p.examined.includes(d)).length;
      const right = p.examined.filter((d) => p.marked!.includes(d) === w.mse[d].abnormal).length;
      got = Math.round(5 * (abn.length ? seen / abn.length : 1) + 5 * (p.examined.length ? right / p.examined.length : 0));
      const skipped = abn.filter((d) => !p.examined.includes(d));
      if (skipped.length) notes.push(`Findings you did not examine: ${skipped.map((d) => MSE_LABEL[d].toLowerCase()).join(", ")}.`);
    }
    parts.push({ id: "mse", label: "Mental state", got: clamp(got, 0, 10), max: 10, done, notes });
  }

  // Risk: ask about suicide, cover all four areas, rate it right, act safely.
  {
    const done = p.risk !== null;
    let got = 0;
    const notes: string[] = [];
    if (done) {
      if (p.rq.includes("suicide")) got += 3;
      else notes.push("Suicide was not asked about.");
      got += Math.round((2 * p.rq.length) / RISK_AREAS.length);
      // Over-calling by one level is a cautious error; under-calling risk never earns points.
      const diff = RISK_LEVELS.indexOf(p.risk!.level) - RISK_LEVELS.indexOf(w.risk.level);
      got += diff === 0 ? 5 : diff === 1 ? 2 : 0;
      if (diff < 0) notes.push("You rated the risk lower than it is.");
      const act = w.risk.actions[p.risk!.act];
      if (act.grade === "best") got += 5;
      else if (act.grade === "ok") got += 2;
      else {
        got -= 5;
        notes.push("The action you chose was unsafe here.");
      }
    }
    parts.push({ id: "risk", label: "Risk", got: clamp(got, 0, 15), max: 15, done, notes });
  }

  // Tests: order what is needed, not everything.
  {
    const done = p.stage > 4;
    const needed = w.tests.filter((t) => t.need === 2);
    const got = needed.length ? (5 * needed.filter((t) => p.tests.includes(t.id)).length) / needed.length : 5;
    const waste = w.tests.filter((t) => t.need === 0 && p.tests.includes(t.id)).length;
    const notes = done && waste ? ["A test you ordered was not needed now."] : [];
    parts.push({ id: "tests", label: "Tests", got: done ? clamp(Math.round(got) - waste, 0, 5) : 0, max: 5, done, notes });
  }

  // Differentials: the answer first, with the right look-alikes beside it.
  {
    const done = p.ddx !== null;
    let got = 0;
    const notes: string[] = [];
    if (done) {
      const at = p.ddx!.findIndex((d) => isAnswer(c, d));
      got += at === 0 ? 14 : at === 1 ? 8 : at === 2 ? 4 : 0;
      if (at < 0) notes.push("The diagnosis was not in your three.");
      got += Math.min(6, 3 * w.ddx.key.filter((k) => p.ddx!.includes(k)).length);
    }
    parts.push({ id: "ddx", label: "Differentials", got: clamp(got, 0, 20), max: 20, done, notes });
  }

  // Formulation: each factor in the right P.
  {
    const done = p.form !== null;
    const right = done ? w.factors.filter((f) => p.form![f.id] === f.p).length : 0;
    parts.push({ id: "formulation", label: "Formulation", got: done ? Math.round((15 * right) / (w.factors.length || 1)) : 0, max: 15, done, notes: done ? [`${right} of ${w.factors.length} factors placed well.`] : [] });
  }

  // Plan: the core steps, nothing outside the psychologist's role or unsafe.
  {
    const done = p.plan !== null;
    const core = w.plan.filter((x) => x.grade === "core");
    const avoid = done ? w.plan.filter((x) => x.grade === "avoid" && p.plan!.includes(x.id)).length : 0;
    const got = done ? Math.round((15 * core.filter((x) => p.plan!.includes(x.id)).length) / (core.length || 1)) - 4 * avoid : 0;
    parts.push({ id: "plan", label: "Plan", got: clamp(got, 0, 15), max: 15, done, notes: avoid ? ["A step you chose should be left out."] : [] });
  }

  // Reasoning (investigations only): how the student got there, scored on its own.
  let reasoning: WScore["reasoning"] = null;
  if (p.inv) {
    const r = over ? reasoningOf(w, c.answer, c.synonyms, p) : null;
    reasoning = { got: r?.got ?? 0, max: REASONING_MAX, done: over, notes: r?.notes ?? [] };
  }

  const hintLoss = hintPoints(p.hints);
  const sum = parts.reduce((a, x) => a + x.got, 0);
  return { parts, hintLoss, total: over || sum ? Math.max(0, sum - hintLoss) : 0, ...(reasoning ? { reasoning } : {}) };
}

export const AREA_LABEL: Record<HistoryAreaId, string> = {
  complaint: "Presenting complaint and timeline",
  past: "Past psychiatric history",
  medical: "Medical history",
  family: "Family history",
  personal: "Personal and developmental history",
  substance: "Substance use",
  premorbid: "Premorbid personality",
  social: "Social and cultural context",
  collateral: "Collateral from family",
};

export const MSE_LABEL: Record<MseDomainId, string> = {
  appearance: "Appearance",
  behaviour: "Behaviour and rapport",
  speech: "Speech",
  mood: "Mood (in their words)",
  affect: "Affect",
  form: "Thought form",
  content: "Thought content",
  perception: "Perception",
  cognition: "Cognition",
  insight: "Insight and judgement",
};

export const RISK_LABEL: Record<RiskAreaId, string> = {
  suicide: "Thoughts of suicide or self-harm",
  others: "Harm to others",
  neglect: "Self-neglect",
  vulnerability: "Vulnerability and safeguarding",
};

export const P_LABEL: Record<FiveP, string> = {
  presenting: "Presenting",
  predisposing: "Predisposing",
  precipitating: "Precipitating",
  perpetuating: "Perpetuating",
  protective: "Protective",
};

export const STAGE_LABEL: Record<StageId, string> = {
  referral: "Referral",
  history: "History",
  mse: "Mental state",
  risk: "Risk",
  tests: "Tests",
  ddx: "Differentials",
  formulation: "Formulation",
  plan: "Plan",
  debrief: "Debrief",
};

/** The value the classic table columns get for a work-up row. */
export function classicColumns(c: WorkupCase, p: WProgress): { status: WStatus; clues: number; points: number; score: number; hints: number } {
  const at = (p.ddx ?? []).findIndex((d) => isAnswer(c, d));
  return { status: p.status, clues: at >= 0 ? at + 1 : 6, points: p.hints, score: scoreW(c, p).total, hints: p.hints };
}
