import { describe, expect, it } from "vitest";
import { CASES } from "../cases";
import { CHAPTERS } from "../../diagnoses";
import { applyW, cleanWLog, isAnswer, replayW, scoreW, startW, type WAction, type WorkupCase, type WProgress } from "./engine";
import { buildWorkupView } from "./view";
import { budgetOn, costOf, keyQuestions, reasoningOf, spentOn, testBudget } from "./investigate";
import { fitOf, FULL_FIT, SNAP_POINTS } from "./ddx-track";
import { AREA_COST, FIVE_PS, FOLLOW_COST, HISTORY_AREAS, HISTORY_BUDGET, MSE_DOMAINS, RISK_AREAS, TEST_PICKS, type HistoryAreaId } from "./types";

const ALL = CASES.filter((c): c is WorkupCase => !!c.workup);
const IDEAL = ALL.filter((c) => !!c.workup.ideal);
const byId = (id: string) => ALL.find((c) => c.id === id)!;

let watch: ((p: WProgress) => void) | null = null;

function go(c: WorkupCase, p: WProgress, a: WAction): WProgress {
  const next = applyW(c, p, a);
  expect(next, `${c.id}: ${JSON.stringify(a)} at stage ${p.stage}`).not.toBe(p);
  watch?.(next);
  return next;
}

/** The ids to ask for the ideal path: each follow-up's area first. */
function idealAsks(c: WorkupCase): string[] {
  const out: string[] = [];
  for (const id of keyQuestions(c.workup)) {
    const area = id.split(".")[0];
    if (id.includes(".") && !out.includes(area)) out.push(area);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** Play the ideal path start to finish, as an investigation. */
function playIdeal(c: WorkupCase): WProgress {
  const w = c.workup;
  const ideal = w.ideal!;
  let p = go(c, startW(), { t: "w", k: "inv" });
  p = go(c, p, { t: "w", k: "next" });
  for (const id of idealAsks(c)) p = go(c, p, { t: "w", k: "ask", id });
  for (const s of w.collateral?.sources.filter((x) => x.yield === 2) ?? []) p = go(c, p, { t: "w", k: "coll", id: s.id });
  p = go(c, p, { t: "w", k: "next" });
  p = go(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ideal.ddx.h.ids, c: ideal.ddx.h.conf });
  for (const x of ideal.mse) p = go(c, p, { t: "w", k: "exam", id: x.id });
  p = go(c, p, { t: "w", k: "mse", ids: p.examined.filter((d) => w.mse[d].abnormal) });
  p = go(c, p, { t: "w", k: "ddx-snap", at: "m", ids: ideal.ddx.m.ids, c: ideal.ddx.m.conf });
  for (const r of RISK_AREAS) p = go(c, p, { t: "w", k: "rq", id: r });
  p = go(c, p, { t: "w", k: "risk", lv: w.risk.level, i: w.risk.actions.findIndex((a) => a.grade === "best") });
  for (const x of ideal.tests) p = go(c, p, { t: "w", k: "test", id: x.id });
  p = go(c, p, { t: "w", k: "next" });
  p = go(c, p, { t: "w", k: "ddx", ids: ideal.ddx.t.ids, c: ideal.ddx.t.conf });
  p = go(c, p, { t: "w", k: "form", m: Object.fromEntries(w.factors.map((f) => [f.id, f.p])) });
  return go(c, p, { t: "w", k: "plan", ids: w.plan.filter((x) => x.grade === "core").map((x) => x.id) });
}

const NO_DASH = /[\u2013\u2014]/;

describe("ideal paths", () => {
  it("are written for at least 20 work-ups across many chapters", () => {
    expect(IDEAL.length).toBeGreaterThanOrEqual(20);
    expect(new Set(IDEAL.map((c) => c.chapter)).size).toBeGreaterThanOrEqual(10);
    for (const c of IDEAL) expect(CHAPTERS[c.chapter], c.id).toBeTruthy();
  });

  it.each(IDEAL.map((c) => [c.id, c] as const))("%s: every id is real and the path is playable", (_, c) => {
    const w = c.workup;
    const ideal = w.ideal!;
    for (const x of ideal.ask) {
      const [area] = x.id.split(".");
      expect(HISTORY_AREAS as readonly string[], `${c.id} ask ${x.id}`).toContain(area);
      if (x.id.includes(".")) expect(w.history[area as HistoryAreaId].follow?.some((f) => f.id === x.id), `${c.id} follow ${x.id}`).toBe(true);
    }
    for (const x of ideal.mse) expect(MSE_DOMAINS as readonly string[]).toContain(x.id);
    expect(ideal.tests.length).toBeLessThanOrEqual(TEST_PICKS);
    for (const x of ideal.tests) expect(w.tests.some((t) => t.id === x.id), `${c.id} test ${x.id}`).toBe(true);
    for (const at of ["h", "m", "t"] as const) {
      const s = ideal.ddx[at];
      expect(new Set(s.ids).size, `${c.id} ${at}`).toBe(3);
      for (const id of s.ids) expect(w.ddx.pool, `${c.id} ${at} ${id}`).toContain(id);
      expect(s.conf.every((n) => Number.isInteger(n) && n >= 1 && n <= 9)).toBe(true);
    }
    // The final differential leads with the diagnosis.
    expect(isAnswer(c, ideal.ddx.t.ids[0]), c.id).toBe(true);
    // The history fits the interview time.
    const mins = idealAsks(c).reduce((a, id) => a + (id.includes(".") ? FOLLOW_COST : AREA_COST[id as HistoryAreaId]), 0);
    expect(mins, c.id).toBeLessThanOrEqual(HISTORY_BUDGET);
    // The ideal tests fit the family's budget.
    expect(spentOn(w, ideal.tests.map((x) => x.id)).rs, c.id).toBeLessThanOrEqual(testBudget(w));
    for (const t of w.tests) if (t.unsafeSkip) expect(ideal.tests.some((x) => x.id === t.id), `${c.id} unsafe ${t.id} is on the ideal path`).toBe(true);
    if (w.collateral) {
      const hi = w.collateral.sources.filter((s) => s.yield === 2).reduce((a, s) => a + s.cost, 0);
      expect(hi, c.id).toBeLessThanOrEqual(w.collateral.budget);
    }
    const text = JSON.stringify({ ideal, coll: w.collateral, unsafe: w.tests.map((t) => t.unsafeSkip ?? "") });
    expect(NO_DASH.test(text), `${c.id} has a long dash`).toBe(false);
  });

  it.each(IDEAL.map((c) => [c.id, c] as const))("%s: the ideal path earns nearly all the Reasoning points", (_, c) => {
    const p = playIdeal(c);
    expect(p.status).toBe("solved");
    const r = reasoningOf(c.workup, c.answer, c.synonyms, p);
    expect(r.got, `${c.id}: ${r.notes.join(" | ")}`).toBeGreaterThanOrEqual(27);
    expect(r.track.steps.every((s) => s.move === "toward" || s.move === "held")).toBe(true);
    const s = scoreW(c, p);
    expect(s.reasoning?.got).toBe(r.got);
    expect(s.parts.map((x) => x.id)).not.toContain("reasoning");
    expect(s.total).toBeGreaterThanOrEqual(85);
    expect(s.total).toBeLessThanOrEqual(100);
  });

  it.each(IDEAL.map((c) => [c.id, c] as const))("%s: the consultant's lists, given with the three confidence words, earn full points", (_, c) => {
    const word = (v: number) => (v >= 5 ? 6 : v >= 2 ? 3 : 1);
    for (const at of SNAP_POINTS) {
      const e = c.workup.ideal!.ddx[at];
      expect(fitOf({ ids: e.ids, c: e.conf.map(word) }, e), `${c.id} ${at}`).toBeGreaterThanOrEqual(FULL_FIT);
    }
  });

  it("collateral is a real choice: no case lets every source be opened", () => {
    for (const c of ALL.filter((x) => x.workup.collateral)) {
      const all = c.workup.collateral!.sources.reduce((a, s) => a + s.cost, 0);
      expect(all, c.id).toBeGreaterThan(c.workup.collateral!.budget);
    }
  });

  it("results already in hand cost nothing and are labelled as results to read", () => {
    for (const [id, t] of [["dc-001", "t2"], ["dc-009", "t3"], ["dc-010", "t3"], ["dc-051", "t1"]] as const) {
      const x = byId(id).workup.tests.find((y) => y.id === t)!;
      expect(costOf(x), id).toEqual({ rs: 0, days: 0 });
      expect(x.label, id).toMatch(/result/i);
    }
    expect(byId("dc-001").workup.tests.find((y) => y.id === "t2")!.unsafeSkip).toBeTruthy();
    expect(byId("dc-046").workup.tests.find((y) => y.id === "t2")!.unsafeSkip).toBeUndefined();
    expect(byId("dc-047").workup.tests.find((y) => y.id === "t2")!.unsafeSkip).toBeUndefined();
  });

  it("a case set outside India has no rupee budget", () => {
    const k = byId("dc-010");
    expect(budgetOn(k.workup)).toBe(false);
    const p = { ...applyW(k, startW(), { t: "w", k: "next", inv: true }), stage: 4 };
    expect(buildWorkupView(k, p).tests!.budget).toBeNull();
  });
});

describe("answer protection", () => {
  it.each(IDEAL.map((c) => [c.id, c] as const))("%s: no marking text reaches the browser before the debrief", (_, c) => {
    const w = c.workup;
    const secret = [
      ...(w.collateral?.sources.map((s) => s.why) ?? []),
      ...w.tests.flatMap((t) => (t.unsafeSkip ? [t.unsafeSkip] : [])),
      ...w.ideal!.ask.map((x) => x.why),
      ...w.ideal!.mse.map((x) => x.why),
      ...w.ideal!.tests.map((x) => x.why),
      w.ideal!.ddx.h.why,
      w.ideal!.ddx.m.why,
      w.ideal!.ddx.t.why,
    ];
    const states: WProgress[] = [startW()];
    watch = (p) => states.push(p);
    try {
      playIdeal(c);
    } finally {
      watch = null;
    }
    for (const p of states.filter((x) => x.stage < 8)) {
      const v = buildWorkupView(c, p);
      const json = JSON.stringify(v);
      for (const t of secret) expect(json.includes(t), `${c.id} stage ${p.stage} leaks: ${t}`).toBe(false);
      for (const s of v.investigation?.collateral?.sources ?? []) expect(s.yield === null && s.why === null, `${c.id} stage ${p.stage}`).toBe(true);
      for (const t of v.tests?.items ?? []) expect(t.unsafe, `${c.id} stage ${p.stage}`).toBeNull();
      expect(v.investigation?.debrief ?? null).toBeNull();
    }
  });
});

describe("test costs and budget", () => {
  it("every test in every work-up has a cost, and the needed tests fit the budget", () => {
    for (const c of ALL) {
      for (const t of c.workup.tests) {
        const k = costOf(t);
        expect(Number.isFinite(k.rs) && k.rs >= 0 && Number.isFinite(k.days) && k.days >= 0, `${c.id} ${t.label}`).toBe(true);
      }
      const needed = c.workup.tests.filter((t) => t.need === 2).map((t) => t.id);
      expect(spentOn(c.workup, needed).rs, c.id).toBeLessThanOrEqual(testBudget(c.workup));
    }
  });

  it("prices common tests sensibly", () => {
    expect(costOf({ kind: "imaging", label: "MRI brain" }).rs).toBeGreaterThan(costOf({ kind: "lab", label: "Thyroid function" }).rs);
    expect(costOf({ kind: "other", label: "Panic diary for two weeks" })).toEqual({ rs: 0, days: 14 });
    expect(costOf({ kind: "lab", label: "x", cost: { rs: 5, days: 9 } })).toEqual({ rs: 5, days: 9 });
  });

  it("an investigation cannot spend past the budget; older screens keep three picks and no budget", () => {
    const c = ALL.find((x) => x.workup.tests.some((t) => costOf(t).rs > testBudget(x.workup)))!;
    expect(c).toBeTruthy();
    const dear = c.workup.tests.find((t) => costOf(t).rs > testBudget(c.workup))!;
    const toTests = (inv: boolean) => {
      let p = inv ? applyW(c, startW(), { t: "w", k: "inv" }) : startW();
      p = { ...p, stage: 4 };
      return p;
    };
    expect(applyW(c, toTests(true), { t: "w", k: "test", id: dear.id }).tests).toEqual([]);
    expect(applyW(c, toTests(false), { t: "w", k: "test", id: dear.id }).tests).toEqual([dear.id]);
  });
});

describe("investigation moves", () => {
  const c = byId("dc-009");

  it("are ignored unless the case was started as an investigation", () => {
    let p = applyW(c, startW(), { t: "w", k: "next" });
    expect(applyW(c, p, { t: "w", k: "inv" })).toBe(p);
    expect(applyW(c, p, { t: "w", k: "coll", id: "c1" })).toBe(p);
    p = applyW(c, p, { t: "w", k: "next" });
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] })).toBe(p);
  });

  it("take the history snapshot only before examining, and the mental state one only before risk", () => {
    let p = applyW(c, applyW(c, startW(), { t: "w", k: "inv" }), { t: "w", k: "next" });
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] })).toBe(p);
    p = applyW(c, p, { t: "w", k: "next" });
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "m", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] })).toBe(p);
    // Not three distinct pool ids: refused.
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "panic", "gad"], c: [5, 3, 2] })).toBe(p);
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "nope"], c: [5, 3, 2] })).toBe(p);
    const exam = applyW(c, p, { t: "w", k: "exam", id: "mood" });
    expect(applyW(c, exam, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] })).toBe(exam);
    p = applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 99] });
    expect(p.snaps.h).toEqual({ ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] });
    expect(applyW(c, p, { t: "w", k: "ddx-snap", at: "h", ids: ["gad", "panic", "agoraphobia"], c: [5, 3, 2] })).toBe(p);
  });

  it("collateral keeps to its own time budget", () => {
    let p = applyW(c, applyW(c, startW(), { t: "w", k: "inv" }), { t: "w", k: "next" });
    for (const s of c.workup.collateral!.sources) p = applyW(c, p, { t: "w", k: "coll", id: s.id });
    const used = p.coll.reduce((a, id) => a + c.workup.collateral!.sources.find((s) => s.id === id)!.cost, 0);
    expect(used).toBeLessThanOrEqual(c.workup.collateral!.budget);
    expect(p.coll.length).toBeLessThan(c.workup.collateral!.sources.length + 1);
  });

  it("the first next can start the investigation in one move", () => {
    const p = applyW(c, startW(), cleanWLog([{ t: "w", k: "next", inv: true }])[0]);
    expect(p.inv).toBe(true);
    expect(p.stage).toBe(1);
    const later = applyW(c, { ...startW(), stage: 4 }, { t: "w", k: "next", inv: true });
    expect(later.inv).toBe(false);
  });

  it("survive cleaning and replay", () => {
    const log = cleanWLog([
      { t: "w", k: "inv" },
      { t: "w", k: "next" },
      { t: "w", k: "coll", id: "c1" },
      { t: "w", k: "next" },
      { t: "w", k: "ddx-snap", at: "h", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] },
      { t: "w", k: "ddx-snap", at: "x", ids: ["panic", "gad", "agoraphobia"], c: [5, 3, 2] },
      { t: "w", k: "ddx", ids: ["a", "b", "c"], c: ["x"] },
    ]);
    expect(log.map((a) => (a.t === "w" ? a.k : a.t))).toEqual(["inv", "next", "coll", "next", "ddx-snap", "ddx"]);
    const { progress } = replayW(c, log);
    expect(progress.inv).toBe(true);
    expect(progress.coll).toEqual(["c1"]);
    expect(progress.snaps.h?.ids).toEqual(["panic", "gad", "agoraphobia"]);
  });

  it("an older screen's run scores out of the same 100 as before, with no Reasoning", () => {
    const p = { ...playIdeal(c), inv: false, snaps: {}, coll: [] };
    const s = scoreW(c, p);
    expect(s.reasoning).toBeUndefined();
    expect(s.total).toBe(s.parts.reduce((a, x) => a + x.got, 0) - s.hintLoss);
  });

  it.each(IDEAL.map((k) => [k.id, k] as const))("%s: the saved score is the same for the same moves with or without the investigation", (_, k) => {
    const inv = playIdeal(k);
    const old = { ...inv, inv: false, snaps: {}, coll: [] };
    expect(scoreW(k, inv).total).toBe(scoreW(k, old).total);
    expect(scoreW(k, inv).parts).toEqual(scoreW(k, old).parts);
  });

  it("skipping an unsafe-to-skip test costs safety points", () => {
    const k = byId("dc-007");
    const good = playIdeal(k);
    const skipped = { ...good, tests: good.tests.filter((id) => id !== "t1") };
    const a = reasoningOf(k.workup, k.answer, k.synonyms, good);
    const b = reasoningOf(k.workup, k.answer, k.synonyms, skipped);
    expect(a.safety - b.safety).toBe(4);
    expect(b.notes.join(" ")).toMatch(/Unsafe to skip/);
  });

  it("a differential stuck on the wrong idea scores lower than the ideal path", () => {
    const good = playIdeal(c);
    const stuck: WProgress = { ...good, snaps: { h: { ids: ["gad", "illness-anxiety", "somatic-symptom"], c: [3, 3, 3] }, m: { ids: ["gad", "illness-anxiety", "somatic-symptom"], c: [3, 3, 3] }, t: good.snaps.t } };
    expect(reasoningOf(c.workup, c.answer, c.synonyms, stuck).got).toBeLessThan(reasoningOf(c.workup, c.answer, c.synonyms, good).got);
  });
});

describe("what the browser sees", () => {
  const c = byId("dc-009");

  it("no investigation layer for older screens", () => {
    expect(buildWorkupView(c, startW()).investigation).toBeNull();
  });

  it("never sends yields, the ideal path or unopened collateral before they are earned", () => {
    let p = applyW(c, applyW(c, startW(), { t: "w", k: "inv" }), { t: "w", k: "next" });
    let v = buildWorkupView(c, p);
    const coll = v.investigation!.collateral!;
    expect(coll.sources.every((s) => s.text === null && s.yield === null && s.why === null)).toBe(true);
    p = applyW(c, p, { t: "w", k: "coll", id: "c1" });
    v = buildWorkupView(c, p);
    expect(v.investigation!.collateral!.sources.find((s) => s.id === "c1")!.text).toBeTruthy();
    expect(v.investigation!.collateral!.sources.find((s) => s.id === "c2")!.text).toBeNull();
    const json = JSON.stringify(v);
    for (const x of c.workup.ideal!.ask) expect(json).not.toContain(x.why);
    expect(json).not.toContain(c.workup.ideal!.ddx.h.why);
    expect(v.investigation!.debrief).toBeNull();

    // At tests: costs show, yields and unsafe marks do not until tests are sent.
    p = { ...p, stage: 4 };
    v = buildWorkupView(c, p);
    expect(v.tests!.budget).toBe(testBudget(c.workup));
    expect(v.tests!.items.every((t) => t.cost.rs >= 0 && t.yield === null && t.unsafe === null && t.need === null)).toBe(true);
  });

  it("the debrief sets the student's trail beside the ideal path", () => {
    const v = buildWorkupView(c, playIdeal(c));
    const d = v.investigation!.debrief!;
    expect(d.path!.ask.ideal.length).toBe(c.workup.ideal!.ask.length);
    expect(d.path!.ask.ideal.every((r) => r.done)).toBe(true);
    expect(d.path!.ddx.map((x) => x.at)).toEqual(["h", "m", "t"]);
    expect(d.path!.ddx.every((x) => x.yours !== null)).toBe(true);
    expect(v.investigation!.snaps).toHaveLength(3);
    expect(v.score.reasoning?.done).toBe(true);
  });

  it("a case without an ideal path still shows the trail, with no path", () => {
    // Every written case now has an ideal path, so test one with the path taken away.
    const base = ALL.find((x) => !x.workup.ideal) ?? ALL[0];
    const k: WorkupCase = { ...base, workup: { ...base.workup, ideal: undefined } };
    let p = applyW(k, applyW(k, startW(), { t: "w", k: "inv" }), { t: "w", k: "next" });
    p = applyW(k, p, { t: "w", k: "next" });
    const ids = k.workup.ddx.pool.slice(0, 3);
    p = applyW(k, p, { t: "w", k: "ddx-snap", at: "h", ids, c: [5, 3, 2] });
    p = applyW(k, p, { t: "giveup" });
    const v = buildWorkupView(k, p);
    expect(v.investigation!.debrief!.path).toBeNull();
    expect(v.investigation!.snaps[0].items.map((x) => x.id)).toEqual(ids);
    expect(FIVE_PS.length).toBe(5);
  });
});
