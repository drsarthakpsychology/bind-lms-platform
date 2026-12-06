/**
 * The investigation layer of the work-up: what tests cost in rupees and days,
 * the family's budget, collateral on its own time budget, and the Reasoning
 * score (question order, differential updates, investigation choices and
 * safety, weighted above the final label). Pure.
 *
 * Every number here is a practice figure for a private OPD in an Indian city,
 * rounded, and listed for the clinical reviewer.
 */

import type { WProgress } from "./engine";
import { DDX_TRACK_MAX, trackDdx, type Expected, type SnapAt, type Track } from "./ddx-track";
import { HISTORY_AREAS, MSE_DOMAINS, type CollateralSource, type TestItem, type Workup } from "./types";

/** Lab parts, matched in the test's name and added up (one name can hold several tests). */
const LAB: [RegExp, number, number][] = [
  [/thyroid|tsh|t4/, 600, 1],
  [/blood count|haemoglobin|hemoglobin/, 300, 1],
  [/hba1c/, 500, 1],
  [/sugar|glucose/, 150, 1],
  [/electrolyte|sodium|potassium|salts|magnesium|phosphate|calcium/, 500, 1],
  [/kidney/, 500, 1],
  [/liver/, 700, 1],
  [/b12/, 900, 1],
  [/vitamin d/, 1300, 2],
  [/iron/, 600, 1],
  [/lipid/, 600, 1],
  [/drug screen/, 2000, 2],
  [/hiv/, 600, 1],
  [/hepatitis/, 1200, 2],
  [/cd4/, 1500, 2],
  [/viral load/, 4000, 5],
  [/csf|cryptococcal/, 3000, 3],
  [/syphilis/, 300, 1],
  [/prolactin/, 700, 1],
  [/testosterone/, 900, 1],
  [/hormone/, 2500, 3],
  [/culture/, 1200, 3],
  [/urine (test|microscopy)/, 200, 1],
  [/infection marker/, 800, 1],
  [/coeliac/, 1500, 3],
  [/thiamine/, 2500, 5],
  [/drug level/, 1000, 1],
  [/alcohol level/, 800, 1],
  [/pregnancy/, 150, 0],
  [/swab|antibod/, 1500, 3],
  [/tumour marker/, 4000, 3],
  [/\becg\b/, 300, 0],
  [/\beeg\b/, 2000, 2],
  [/echo\b/, 2500, 1],
  [/heart test/, 2500, 1],
];

/** Whole tests, first match wins. */
const WHOLE: [RegExp, number, number][] = [
  [/dat scan|dopamine transporter/, 30000, 14],
  [/whole-body scan/, 20000, 3],
  [/video eeg/, 12000, 7],
  [/sleep study|nap test/, 15000, 14],
  [/genetic/, 15000, 30],
  [/\bmri\b/, 7000, 3],
  [/\bct\b/, 3000, 1],
  [/barium/, 2500, 2],
  [/doppler/, 3000, 2],
  [/ultrasound|abdominal scan/, 1500, 1],
  [/x-ray/, 500, 0],
  [/smell test/, 1000, 1],
  [/hearing/, 2500, 3],
  [/vision|eye check/, 500, 1],
  [/dental/, 500, 1],
  [/ados|autism assessment/, 6000, 7],
  [/scid|structured|intelligence|battery|learning assessment|developmental assessment|psychopathy checklist|executive tests|memory tests|cognitive testing/, 2500, 7],
];

function weeksIn(label: string): number | null {
  const m = label.match(/\b(one|two|three|four|five|six|eight|\d+)[ -]weeks?\b/);
  if (!m) return null;
  const n: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8 };
  return n[m[1]] ?? Number(m[1]);
}

/** A test's cost in rupees and days until the result: its own, or a default from its kind and name. */
export function costOf(t: Pick<TestItem, "kind" | "label" | "cost">): { rs: number; days: number } {
  if (t.cost) return t.cost;
  const l = t.label.toLowerCase();
  for (const [re, rs, days] of WHOLE) if (re.test(l)) return { rs, days };
  if (t.kind === "lab") {
    let rs = 0;
    let days = 0;
    for (const [re, r, d] of LAB)
      if (re.test(l)) {
        rs += r;
        days = Math.max(days, d);
      }
    return rs ? { rs, days } : { rs: 800, days: 1 };
  }
  if (t.kind === "imaging") {
    for (const [re, rs, days] of LAB) if (re.test(l)) return { rs, days };
    return { rs: 3000, days: 1 };
  }
  if (t.kind === "scale") return { rs: 200, days: 0 };
  // Diaries, charts, records, reviews: free, but they take time.
  const w = weeksIn(l);
  if (w) return { rs: 0, days: w * 7 };
  for (const [re, rs, days] of LAB) if (re.test(l)) return { rs, days };
  if (/record|report|notes|chart|review|timeline|history|interview|photograph|video/.test(l)) return { rs: 0, days: /review/.test(l) ? 5 : 3 };
  if (/check|examination|findings/.test(l)) return { rs: 500, days: 0 };
  return { rs: 0, days: 1 };
}

/** How much a test adds here: its own yield, or how much it is needed. */
export function yieldOf(t: Pick<TestItem, "need" | "yield">): 0 | 1 | 2 {
  return t.yield ?? t.need;
}

/** What the family can spend on tests: the case's own, or enough for the tests that are needed and a little more. */
export function testBudget(w: Pick<Workup, "tests" | "testBudget">): number {
  if (w.testBudget) return w.testBudget;
  const needed = w.tests.filter((t) => t.need === 2).reduce((a, t) => a + costOf(t).rs, 0);
  return Math.max(2000, Math.ceil((needed * 1.25 + 1500) / 500) * 500);
}

/** Whether this case plays with a rupee budget for tests. */
export function budgetOn(w: Pick<Workup, "noBudget">): boolean {
  return !w.noBudget;
}

export function spentOn(w: Pick<Workup, "tests">, ids: string[]): { rs: number; days: number } {
  let rs = 0;
  let days = 0;
  for (const id of ids) {
    const t = w.tests.find((x) => x.id === id);
    if (!t) continue;
    const c = costOf(t);
    rs += c.rs;
    days = Math.max(days, c.days);
  }
  return { rs, days };
}

export function collateralSource(w: Pick<Workup, "collateral">, id: string): CollateralSource | null {
  return w.collateral?.sources.find((s) => s.id === id) ?? null;
}

export function collateralUsed(w: Pick<Workup, "collateral">, ids: string[]): number {
  return ids.reduce((a, id) => a + (collateralSource(w, id)?.cost ?? 0), 0);
}

/** The pool id that is the diagnosis (the answer or a synonym of it). */
function answerIn(pool: string[], answer: string, synonyms: string[]): string {
  return pool.find((d) => d === answer || synonyms.includes(d)) ?? answer;
}

/** What a clinician would hold at each point: the ideal path's, or the final picture when there is none. */
export function expectedAt(w: Workup, answer: string, synonyms: string[]): Record<SnapAt, Expected> {
  if (w.ideal) return { h: w.ideal.ddx.h, m: w.ideal.ddx.m, t: w.ideal.ddx.t };
  const ans = answerIn(w.ddx.pool, answer, synonyms);
  const fin: Expected = { ids: [ans, ...w.ddx.key.filter((k) => k !== ans).slice(0, 2)], conf: [6, 3, 1] };
  return { h: fin, m: fin, t: fin };
}

export function trackOf(w: Workup, answer: string, synonyms: string[], p: WProgress): Track {
  const learnedM = MSE_DOMAINS.filter((d) => w.mse[d].abnormal && p.examined.includes(d)).length;
  const learnedT = p.tests.filter((id) => {
    const t = w.tests.find((x) => x.id === id);
    return t && yieldOf(t) >= 1;
  }).length;
  return trackDdx(p.snaps, expectedAt(w, answer, synonyms), { m: learnedM, t: learnedT });
}

export const REASONING_MAX = 30;
const ORDER_MAX = 6;
const INVEST_MAX = 4;
const SAFETY_MAX = 8;

export type Reasoning = { got: number; order: number; ddx: number; invest: number; safety: number; track: Track; notes: string[] };

/** The key questions: the ideal path's, or the must-ask areas and the deciding follow-ups. */
export function keyQuestions(w: Workup): string[] {
  if (w.ideal) return w.ideal.ask.map((x) => x.id);
  return [...HISTORY_AREAS.filter((a) => w.history[a].yield === 2), ...HISTORY_AREAS.flatMap((a) => (w.history[a].follow ?? []).filter((f) => f.flag).map((f) => f.id))];
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Reasoning: question order, differential updates, investigation choices and safety. */
export function reasoningOf(w: Workup, answer: string, synonyms: string[], p: WProgress): Reasoning {
  const notes: string[] = [];

  // Question order: the key questions asked, and asked early (within the first few).
  const key = keyQuestions(w);
  // A follow-up needs its area asked first, so those areas get room in the window too.
  const parents = new Set(key.filter((id) => id.includes(".")).map((id) => id.split(".")[0]).filter((a) => !key.includes(a)));
  const window = key.length + parents.size + 2;
  let o = 0;
  const late: string[] = [];
  for (const id of key) {
    const at = p.asked.indexOf(id);
    if (at < 0) continue;
    if (at < window) o += 1;
    else {
      o += 0.5;
      late.push(id);
    }
  }
  const order = key.length ? (ORDER_MAX * o) / key.length : ORDER_MAX;
  const first = p.asked[0];
  if (first && (HISTORY_AREAS as readonly string[]).includes(first) && w.history[first as (typeof HISTORY_AREAS)[number]].yield === 0) notes.push("Your first question was one that adds little here. Open with the complaint and what the referral asks.");
  if (late.length) notes.push("Some key questions came late, after time went on less useful ones.");

  const track = trackOf(w, answer, synonyms, p);
  notes.push(...track.notes);

  // Investigations: the high-yield tests and sources, not the low-yield ones.
  const high = w.tests.filter((t) => yieldOf(t) === 2);
  const lowPicked = w.tests.filter((t) => yieldOf(t) === 0 && p.tests.includes(t.id));
  let testPts = 2 * (high.length ? high.filter((t) => p.tests.includes(t.id)).length / high.length : 1) - lowPicked.length;
  testPts = Math.max(0, testPts);
  if (lowPicked.length) notes.push(`Money and time went on a low-yield test: ${lowPicked.map((t) => t.label).join(", ")}.`);
  let invest: number;
  if (w.collateral) {
    const src = w.collateral.sources;
    const hi = src.filter((s) => s.yield === 2);
    const lo = src.filter((s) => s.yield === 0 && p.coll.includes(s.id)).length;
    const cPts = Math.max(0, 2 * (hi.length ? hi.filter((s) => p.coll.includes(s.id)).length / hi.length : 1) - 0.5 * lo);
    const missed = hi.filter((s) => !p.coll.includes(s.id));
    if (missed.length) notes.push(`Collateral that would have changed the picture: ${missed.map((s) => s.who).join(", ")}.`);
    invest = Math.min(2, testPts) + Math.min(2, cPts);
  } else invest = Math.min(INVEST_MAX, 2 * testPts);

  // Safety: nothing unsafe skipped or chosen.
  let safety = SAFETY_MAX;
  for (const t of w.tests)
    if (t.unsafeSkip && !p.tests.includes(t.id)) {
      safety -= 4;
      notes.push(`Unsafe to skip: ${t.label}. ${t.unsafeSkip}`);
    }
  if (p.risk) {
    if (!p.rq.includes("suicide")) safety -= 2;
    const order3 = ["low", "moderate", "high"];
    if (order3.indexOf(p.risk.level) < order3.indexOf(w.risk.level)) safety -= 2;
    if (w.risk.actions[p.risk.act]?.grade === "unsafe") safety -= 2;
  }
  if (p.plan && w.plan.some((x) => x.grade === "avoid" && p.plan!.includes(x.id))) safety -= 2;
  safety = Math.max(0, safety);

  const got = Math.round(Math.min(REASONING_MAX, order + track.points + invest + safety));
  return { got, order: r1(order), ddx: r1(track.points), invest: r1(invest), safety, track, notes };
}

export { DDX_TRACK_MAX };
