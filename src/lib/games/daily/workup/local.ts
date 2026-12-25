/**
 * The taps inside one stage of the work-up (ask, examine, order, open), shown
 * at once from answers that came with the stage, and sent together at its end.
 * One slow or lost connection then costs one try, not one for each question.
 * The server still replays and scores every tap in order: nothing here decides
 * a point. Import free: the app has an exact copy
 * (apps/mobile/src/practise/cases/workup-local.ts; a test keeps the two equal).
 */

/** What this stage's taps will show, by id. `follow`: the questions that open under a history area. */
export type StageAhead = { stage: number; answers: Record<string, string>; follow?: Record<string, { id: string; ask: string; cost: number }[]> };

type Tap = { t: "w"; k: "ask" | "exam" | "rq" | "test" | "coll"; id: string };
type Follow = { id: string; ask: string; cost: number; asked: boolean; text: string | null; flag: boolean | null };

/** The parts of the work-up view a tap can change. */
export type TapView = {
  stage: number;
  history: { budget: number; used: number; areas: { id: string; cost: number; asked: boolean; text: string | null; follow: Follow[] }[] } | null;
  mse: { max: number; domains: { id: string; examined: boolean; finding: string | null }[] } | null;
  risk: { questions: { id: string; asked: boolean; answer: string | null }[] } | null;
  tests: { max: number; items: { id: string; ordered: boolean; result: string | null; cost?: { rs: number; days: number } }[]; budget?: number | null; spent?: { rs: number; days: number } } | null;
  investigation?: { collateral: { budget: number; used: number; sources: { id: string; cost: number; opened: boolean; text: string | null }[] } | null } | null;
};

const TAPS = ["ask", "exam", "rq", "test", "coll"];
export const isTap = (a: { t: string; k?: string }): a is Tap => a.t === "w" && TAPS.includes(a.k ?? "");

/** The view after one tap, or null when this tap has to go to the server (no answer here, or not allowed as far as this screen knows). */
export function applyTap<V extends TapView>(v: V, ahead: StageAhead | null | undefined, a: Tap): V | null {
  if (!ahead || ahead.stage !== v.stage) return null;
  const text = ahead.answers[a.id];
  if (text === undefined) return null;
  if (a.k === "ask" && v.history) {
    const h = v.history;
    const pay = (cost: number) => (h.used + cost <= h.budget ? h.used + cost : null);
    const area = h.areas.find((x) => x.id === a.id);
    if (area) {
      const used = area.asked ? null : pay(area.cost);
      if (used === null) return null;
      const follow = (ahead.follow?.[a.id] ?? []).map((f): Follow => ({ ...f, asked: false, text: null, flag: null }));
      return { ...v, history: { ...h, used, areas: h.areas.map((x) => (x === area ? { ...x, asked: true, text, follow } : x)) } };
    }
    const f = h.areas.flatMap((x) => x.follow).find((x) => x.id === a.id);
    const used = !f || f.asked ? null : pay(f.cost);
    if (used === null) return null;
    return { ...v, history: { ...h, used, areas: h.areas.map((x) => ({ ...x, follow: x.follow.map((y) => (y === f ? { ...y, asked: true, text } : y)) })) } };
  }
  if (a.k === "coll" && v.investigation?.collateral) {
    const c = v.investigation.collateral;
    const s = c.sources.find((x) => x.id === a.id);
    if (!s || s.opened || c.used + s.cost > c.budget) return null;
    return { ...v, investigation: { ...v.investigation, collateral: { ...c, used: c.used + s.cost, sources: c.sources.map((x) => (x === s ? { ...x, opened: true, text } : x)) } } };
  }
  if (a.k === "exam" && v.mse) {
    const d = v.mse.domains.find((x) => x.id === a.id);
    if (!d || d.examined || v.mse.domains.filter((x) => x.examined).length >= v.mse.max) return null;
    return { ...v, mse: { ...v.mse, domains: v.mse.domains.map((x) => (x === d ? { ...x, examined: true, finding: text } : x)) } };
  }
  if (a.k === "rq" && v.risk) {
    const q = v.risk.questions.find((x) => x.id === a.id);
    if (!q || q.asked) return null;
    return { ...v, risk: { ...v.risk, questions: v.risk.questions.map((x) => (x === q ? { ...x, asked: true, answer: text } : x)) } };
  }
  if (a.k === "test" && v.tests) {
    const t = v.tests;
    const x = t.items.find((y) => y.id === a.id);
    if (!x || x.ordered || t.items.filter((y) => y.ordered).length >= t.max) return null;
    const cost = x.cost ?? { rs: 0, days: 0 };
    const spent = { rs: (t.spent?.rs ?? 0) + cost.rs, days: Math.max(t.spent?.days ?? 0, cost.days) };
    if (typeof t.budget === "number" && spent.rs > t.budget) return null;
    return { ...v, tests: { ...t, spent, items: t.items.map((y) => (y === x ? { ...y, ordered: true, result: text } : y)) } };
  }
  return null;
}

/** Taps kept from before (the page was closed inside a stage), put back one by one; the first that no longer fits ends it. */
export function applyTaps<V extends TapView, A extends { t: string; k?: string }>(v: V, ahead: StageAhead | null | undefined, taps: readonly A[]): { view: V; kept: A[] } {
  let view = v;
  const kept: A[] = [];
  for (const a of taps) {
    const next = isTap(a) ? applyTap(view, ahead, a) : null;
    if (!next) break;
    view = next;
    kept.push(a);
  }
  return { view, kept };
}
