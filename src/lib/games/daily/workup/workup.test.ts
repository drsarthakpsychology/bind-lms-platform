import { describe, expect, it } from "vitest";
import { diagnosisById } from "../../diagnoses";
import { CASES } from "../cases";
import { applyW, cleanWLog, hasWorkup, isWorkupLog, playsAsWorkup, replayW, scoreW, startW, type WAction, type WorkupCase, type WProgress } from "./engine";
import { buildWorkupView } from "./view";
import { genogram } from "./build";
import { genoLayout } from "./geno-layout";
import { AREA_COST, FIVE_PS, FOLLOW_COST, HISTORY_AREAS, HISTORY_BUDGET, MSE_DOMAINS, RISK_AREAS, type Workup } from "./types";

const DASH = /[\u2013\u2014]/;
const EXAM = /\b(CUET|UGC|NET exam|NEET|MCP entrance|semester exam)\b/i;
const CITE = /DSM-5-TR p\.|ICD-11 [0-9A-Z]{2,}|\bp\.\s?\d/;

const WC = CASES.filter(hasWorkup) as WorkupCase[];

function texts(w: Workup): string[] {
  const out: string[] = [w.referral.from, w.referral.reason, w.referral.whyNow, ...w.referral.arrive];
  for (const a of HISTORY_AREAS) {
    out.push(w.history[a].text);
    for (const f of w.history[a].follow ?? []) out.push(f.ask, f.text);
  }
  for (const d of MSE_DOMAINS) out.push(w.mse[d].text);
  for (const r of RISK_AREAS) out.push(w.risk.ask[r]);
  out.push(w.risk.levelWhy, ...w.risk.actions.flatMap((x) => [x.text, x.why]));
  out.push(...w.tests.flatMap((t) => [t.label, t.result, t.why]));
  out.push(...Object.values(w.ddx.why));
  out.push(...w.factors.map((f) => f.text), ...w.plan.flatMap((p) => [p.text, p.why]));
  out.push(...w.debrief.walk, ...w.debrief.errors, ...w.debrief.learn, ...w.debrief.timeline.flatMap((t) => [t.when, t.what]), ...w.debrief.genogram.people.map((p) => p.label));
  return out;
}

const words = (w: Workup) => texts(w).join(" ").split(/\s+/).filter(Boolean).length;

describe("every work-up is complete", () => {
  it("has work-ups written", () => {
    expect(WC.length).toBeGreaterThan(0);
  });

  it.each(WC.map((c) => [c.id, c] as const))("%s is a full case", (_id, c) => {
    const w = c.workup;
    expect(w.referral.arrive.length).toBeGreaterThanOrEqual(1);
    for (const a of HISTORY_AREAS) expect(w.history[a].text.length, a).toBeGreaterThan(20);
    expect(HISTORY_AREAS.some((a) => (w.history[a].follow ?? []).some((f) => f.flag)), "a deciding follow-up").toBe(true);
    // The must-ask areas and the deciding follow-ups fit in the time budget, so full marks are reachable.
    const must = HISTORY_AREAS.filter((a) => w.history[a].yield === 2);
    const flags = HISTORY_AREAS.flatMap((a) => (w.history[a].follow ?? []).filter((f) => f.flag));
    const needed = HISTORY_AREAS.filter((a) => w.history[a].yield === 2 || (w.history[a].follow ?? []).some((f) => f.flag));
    expect(needed.reduce((t, a) => t + AREA_COST[a], 0) + FOLLOW_COST * flags.length, c.id).toBeLessThanOrEqual(HISTORY_BUDGET);
    expect(must.length).toBeGreaterThanOrEqual(2);
    for (const d of MSE_DOMAINS) expect(w.mse[d].text.length, d).toBeGreaterThan(5);
    expect(MSE_DOMAINS.some((d) => w.mse[d].abnormal)).toBe(true);
    for (const r of RISK_AREAS) expect(w.risk.ask[r].length, r).toBeGreaterThan(10);
    expect(w.risk.actions.length).toBeGreaterThanOrEqual(4);
    expect(w.risk.actions.length).toBeLessThanOrEqual(6);
    expect(w.risk.actions.filter((x) => x.grade === "best")).toHaveLength(1);
    for (const x of w.risk.actions) expect(x.why.length, x.text).toBeGreaterThan(20);
    expect(w.tests.length).toBeGreaterThanOrEqual(4);
    expect(w.tests.some((t) => t.need === 2)).toBe(true);
    for (const t of w.tests) expect(t.why.length, t.label).toBeGreaterThan(15);
    // Differentials: the answer and its key look-alikes are offered, and every option gets a reason.
    expect(w.ddx.pool).toContain(c.answer);
    expect(w.ddx.pool.length).toBeGreaterThanOrEqual(6);
    expect(new Set(w.ddx.pool).size).toBe(w.ddx.pool.length);
    for (const id of w.ddx.pool) expect(diagnosisById(id), id).toBeTruthy();
    for (const k of w.ddx.key) expect(w.ddx.pool, k).toContain(k);
    const own = new Set(c.differentials.map((d) => d.dx));
    for (const id of w.ddx.pool) expect(id === c.answer || !!w.ddx.why[id] || own.has(id), `${c.id}: no reason for ${id}`).toBe(true);
    // Formulation: every P is used.
    expect(w.factors.length).toBeGreaterThanOrEqual(8);
    for (const p of FIVE_PS) expect(w.factors.some((f) => f.p === p), p).toBe(true);
    // Plan: core steps, things to leave out, and a reason for each.
    expect(w.plan.filter((p) => p.grade === "core").length).toBeGreaterThanOrEqual(3);
    expect(w.plan.filter((p) => p.grade === "avoid").length).toBeGreaterThanOrEqual(2);
    for (const p of w.plan) expect(p.why.length, p.text).toBeGreaterThan(15);
    expect(w.debrief.walk.length).toBeGreaterThanOrEqual(3);
    expect(w.debrief.errors.length).toBeGreaterThanOrEqual(3);
    expect(w.debrief.learn.length).toBeGreaterThanOrEqual(3);
    expect(w.debrief.timeline.length).toBeGreaterThanOrEqual(4);
    // Genogram: one patient, every link names people who are drawn.
    const ids = new Set(w.debrief.genogram.people.map((p) => p.id));
    expect(w.debrief.genogram.people.filter((p) => p.patient)).toHaveLength(1);
    for (const l of w.debrief.genogram.links) for (const id of [...l.couple.filter(Boolean), ...l.kids]) expect(ids.has(id), `${c.id}: ${id}`).toBe(true);
    // Real depth.
    const n = words(w);
    expect(n, `${c.id} has ${n} words`).toBeGreaterThanOrEqual(1500);
    expect(n, `${c.id} has ${n} words`).toBeLessThanOrEqual(3400);
  });

  it("options are balanced in length, so the best one does not stand out", () => {
    const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    for (const c of WC) {
      const acts = c.workup.risk.actions;
      const best = acts.find((x) => x.grade === "best")!.text.length;
      const others = acts.filter((x) => x.grade !== "best").map((x) => x.text.length);
      expect(best, `${c.id}: best risk action is the longest`).toBeLessThanOrEqual(Math.max(...others));
      for (const o of others) expect(o, `${c.id}: a risk action is much shorter than the best`).toBeGreaterThanOrEqual(0.6 * best);
      const core = c.workup.plan.filter((x) => x.grade === "core").map((x) => x.text.length);
      const rest = c.workup.plan.filter((x) => x.grade !== "core").map((x) => x.text.length);
      expect(med(core), `${c.id}: core plan steps are much longer than the rest`).toBeLessThanOrEqual(1.5 * med(rest));
      for (const x of c.workup.plan) expect(x.text.length, `${c.id}: ${x.text}`).toBeGreaterThanOrEqual(30);
    }
  });

  it("at moderate or high risk, an option that does too little is never acceptable", () => {
    const tooLittle = /\b(review|next visit|next month|helpline|number|leaflet|reminder)\b/i;
    for (const c of WC)
      if (c.workup.risk.level !== "low")
        for (const a of c.workup.risk.actions) if (a.grade === "ok" && tooLittle.test(a.text) && !/safety plan/i.test(a.text)) throw new Error(`${c.id}: "${a.text}" does too little to be acceptable`);
  });

  it("student text has no dashes, exam names or citations", () => {
    for (const c of WC)
      for (const t of texts(c.workup)) {
        expect(DASH.test(t), `${c.id}: ${t}`).toBe(false);
        expect(EXAM.test(t), `${c.id}: ${t}`).toBe(false);
        expect(CITE.test(t), `${c.id}: ${t}`).toBe(false);
      }
  });

  it("the first look never names the diagnosis", () => {
    for (const c of WC) {
      const dx = diagnosisById(c.answer)!;
      const t = [c.workup.referral.reason, c.workup.referral.whyNow, ...c.workup.referral.arrive].join(" ").toLowerCase();
      expect(t.includes(dx.name.toLowerCase()), c.id).toBe(false);
    }
  });
});

/** A strong run: every must-ask area and red flag, abnormal domains, the right risk call, needed tests, answer first, true Ps, core plan. */
function bestLog(c: WorkupCase): WAction[] {
  const w = c.workup;
  const log: WAction[] = [{ t: "w", k: "next" }];
  for (const a of HISTORY_AREAS.filter((x) => w.history[x].yield === 2)) {
    log.push({ t: "w", k: "ask", id: a });
    for (const f of w.history[a].follow ?? []) if (f.flag) log.push({ t: "w", k: "ask", id: f.id });
  }
  for (const a of HISTORY_AREAS.filter((x) => w.history[x].yield !== 2)) for (const f of w.history[a].follow ?? []) if (f.flag) log.push({ t: "w", k: "ask", id: a }, { t: "w", k: "ask", id: f.id });
  log.push({ t: "w", k: "next" });
  const abn = MSE_DOMAINS.filter((d) => w.mse[d].abnormal).slice(0, 6);
  for (const d of abn) log.push({ t: "w", k: "exam", id: d });
  log.push({ t: "w", k: "mse", ids: abn });
  for (const r of RISK_AREAS) log.push({ t: "w", k: "rq", id: r });
  log.push({ t: "w", k: "risk", lv: w.risk.level, i: w.risk.actions.findIndex((x) => x.grade === "best") });
  for (const t of w.tests.filter((x) => x.need === 2).slice(0, 3)) log.push({ t: "w", k: "test", id: t.id });
  log.push({ t: "w", k: "next" });
  const others = w.ddx.key.filter((k) => k !== c.answer).slice(0, 2);
  const fill = w.ddx.pool.filter((x) => x !== c.answer && !others.includes(x));
  log.push({ t: "w", k: "ddx", ids: [c.answer, ...others, ...fill].slice(0, 3) });
  log.push({ t: "w", k: "form", m: Object.fromEntries(w.factors.map((f) => [f.id, f.p])) });
  log.push({ t: "w", k: "plan", ids: w.plan.filter((p) => p.grade === "core").map((p) => p.id) });
  return log;
}

describe("work-up scoring on the server", () => {
  const c = WC[0];
  const w = c.workup;

  it("a careful work-up scores high and is solved", () => {
    for (const x of WC) {
      const { progress } = replayW(x, bestLog(x));
      expect(progress.stage, x.id).toBe(8);
      expect(progress.status, x.id).toBe("solved");
      expect(scoreW(x, progress).total, x.id).toBeGreaterThanOrEqual(85);
    }
  });

  it("moves only count in their own stage", () => {
    let p = startW();
    expect(applyW(c, p, { t: "w", k: "ask", id: "complaint" })).toBe(p);
    p = applyW(c, p, { t: "w", k: "next" });
    expect(applyW(c, p, { t: "w", k: "exam", id: "mood" })).toBe(p);
    // A follow-up needs its area first.
    expect(applyW(c, p, { t: "w", k: "ask", id: "complaint.1" })).toBe(p);
    p = applyW(c, p, { t: "w", k: "ask", id: "complaint" });
    expect(applyW(c, p, { t: "w", k: "ask", id: "complaint.1" }).asked).toContain("complaint.1");
  });

  it("history stops at the time budget", () => {
    let p = applyW(c, startW(), { t: "w", k: "next" });
    for (const a of HISTORY_AREAS) p = applyW(c, p, { t: "w", k: "ask", id: a });
    const used = p.asked.reduce((t, a) => t + AREA_COST[a as keyof typeof AREA_COST], 0);
    expect(used).toBeLessThanOrEqual(HISTORY_BUDGET);
    expect(p.asked.length).toBeLessThan(HISTORY_AREAS.length);
  });

  it("an unsafe risk action and unsafe plan items cost points", () => {
    const good = replayW(c, bestLog(c)).progress;
    const unsafe = w.risk.actions.findIndex((x) => x.grade === "unsafe");
    const bad: WProgress = { ...good, risk: { level: good.risk!.level, act: unsafe } };
    expect(scoreW(c, bad).parts.find((x) => x.id === "risk")!.got).toBeLessThan(scoreW(c, good).parts.find((x) => x.id === "risk")!.got);
    const withAvoid: WProgress = { ...good, plan: w.plan.map((x) => x.id) };
    expect(scoreW(c, withAvoid).parts.find((x) => x.id === "plan")!.got).toBeLessThan(15);
  });

  it("under-calling risk earns no points for the level and says so; over-calling by one earns a little", () => {
    const good = replayW(c, bestLog(c)).progress;
    const levels = ["low", "moderate", "high"] as const;
    const at = levels.indexOf(w.risk.level);
    const part = (p: WProgress) => scoreW(c, p).parts.find((x) => x.id === "risk")!;
    if (at > 0) {
      const under = part({ ...good, risk: { ...good.risk!, level: levels[at - 1] } });
      expect(under.got).toBe(part(good).got - 5);
      expect(under.notes).toContain("You rated the risk lower than it is.");
    }
    if (at < 2) expect(part({ ...good, risk: { ...good.risk!, level: levels[at + 1] } }).got).toBe(part(good).got - 3);
  });

  it("no case grades an action acceptable when the case's own risk is high and the action sends the person away", () => {
    for (const x of WC) if (x.workup.risk.level === "high") for (const a of x.workup.risk.actions) if (/\b(tomorrow|next week|routine|go home)\b/i.test(a.text)) expect(a.grade, `${x.id}: ${a.text}`).toBe("unsafe");
  });

  it("missing the diagnosis in the three is not solved", () => {
    const log = bestLog(c).map((a) => (a.t === "w" && a.k === "ddx" ? { ...a, ids: w.ddx.pool.filter((x) => x !== c.answer).slice(0, 3) } : a));
    const { progress } = replayW(c, log);
    expect(progress.status).toBe("lost");
    expect(scoreW(c, progress).parts.find((x) => x.id === "ddx")!.got).toBeLessThanOrEqual(6);
  });

  it("hints cost the same as the clue game: first free, then 5 each, only before the ranking", () => {
    const base = replayW(c, bestLog(c)).progress;
    const log = [{ t: "hint" } as WAction, { t: "hint" } as WAction, ...bestLog(c)];
    const hinted = replayW(c, log).progress;
    expect(hinted.hints).toBe(2);
    expect(scoreW(c, base).total - scoreW(c, hinted).total).toBe(5);
    const after = applyW(c, { ...base, status: "playing", stage: 6 }, { t: "hint" });
    expect(after.hints).toBe(base.hints);
  });

  it("cleans a hostile log and replays it the same way", () => {
    const raw = [{ t: "w", k: "next" }, { t: "w", k: "ask", id: "x".repeat(200) }, { t: "w", k: "form", m: [] }, { t: "clue" }, null, 5, { t: "w", k: "risk", lv: "high", i: "0" }];
    const clean = cleanWLog(raw);
    expect(clean).toEqual([{ t: "w", k: "next" }]);
    expect(isWorkupLog(raw)).toBe(true);
    expect(isWorkupLog([{ t: "clue" }])).toBe(false);
    const a = replayW(c, cleanWLog(bestLog(c)));
    const b = replayW(c, cleanWLog(JSON.parse(JSON.stringify(bestLog(c)))));
    expect(scoreW(c, a.progress)).toEqual(scoreW(c, b.progress));
  });

  it("resumes: replaying a half-done log lands on the same stage with the same answers open", () => {
    const half = bestLog(c).slice(0, 8);
    const once = replayW(c, half);
    const again = replayW(c, cleanWLog(JSON.parse(JSON.stringify(once.log))));
    expect(again.progress).toEqual(once.progress);
    expect(buildWorkupView(c, again.progress)).toEqual(buildWorkupView(c, once.progress));
  });
});

describe("the work-up view keeps unopened text on the server", () => {
  const c = WC[0];
  it("before history taking, no history text is sent", () => {
    const v = buildWorkupView(c, startW());
    expect(v.history).toBeNull();
    expect(v.ddx).toBeNull();
    expect(JSON.stringify(v)).not.toContain(c.workup.history.collateral.text.slice(0, 30));
  });
  it("only the areas asked are open, and stage marking waits for the submission", () => {
    let p = applyW(c, startW(), { t: "w", k: "next" });
    p = applyW(c, p, { t: "w", k: "ask", id: "complaint" });
    const v = buildWorkupView(c, p);
    expect(v.history!.areas.find((a) => a.id === "complaint")!.text).toBe(c.workup.history.complaint.text);
    expect(v.history!.areas.find((a) => a.id === "family")!.text).toBeNull();
    expect(v.history!.areas.find((a) => a.id === "complaint")!.follow.every((f) => f.flag === null)).toBe(true);
    expect(v.score.total).toBe(0);
  });
  it("the ranking is marked only after it is sent, and the debrief opens at the end", () => {
    const log = bestLog(c);
    const at = log.findIndex((a) => a.t === "w" && a.k === "ddx");
    const before = buildWorkupView(c, replayW(c, log.slice(0, at)).progress);
    expect(before.ddx!.answer).toBeNull();
    expect(before.ddx!.why).toBeNull();
    const end = buildWorkupView(c, replayW(c, log).progress);
    expect(end.ddx!.answer!.id).toBe(c.answer);
    expect(end.debrief!.file.length).toBeGreaterThan(9);
    expect(end.debrief!.genogram.people.length).toBeGreaterThan(2);
  });
});

describe("genograms with one parent", () => {
  it("parses a one-parent link and hangs the child from that parent alone", () => {
    const g = genogram("gm:f:0::Grandmother|fa:m:1::Father|mo:f:1::Mother|pt:f:2:p:Patient|br:m:1::Brother|ne:m:2::Nephew", "gm>fa;fa+mo>pt;br+>ne");
    expect(g.links[0]).toEqual({ couple: ["gm", ""], kids: ["fa"] });
    expect(g.links[2]).toEqual({ couple: ["br", ""], kids: ["ne"] });
    const { pos, lines } = genoLayout(g.people, g.links);
    for (const [link, parent, kid] of [[0, "gm", "fa"], [2, "br", "ne"]] as const) {
      const seg = lines[link];
      expect(seg.some((s) => s.kind === "couple"), "no couple line for a lone parent").toBe(false);
      const down = seg.find((s) => s.kind === "down")!;
      expect(down.x1).toBe(pos.get(parent)!.x);
      expect(down.y1).toBeGreaterThan(pos.get(parent)!.y);
      const child = seg.find((s) => s.kind === "child")!;
      expect(child.x1).toBe(pos.get(kid)!.x);
      expect(child.y2).toBeLessThan(pos.get(kid)!.y);
    }
    // A full couple still gets its couple line, with the children hanging from the midpoint.
    const couple = lines[1];
    const c = couple.find((s) => s.kind === "couple")!;
    expect(couple.find((s) => s.kind === "down")!.x1).toBe((c.x1 + c.x2) / 2);
  });

  it("every case's links point down from a drawn parent to a younger generation", () => {
    for (const c of WC) {
      const { people, links } = c.workup.debrief.genogram;
      const gen = new Map(people.map((p) => [p.id, p.gen]));
      for (const l of links) {
        const parents = l.couple.filter(Boolean);
        expect(parents.length, `${c.id}: a link with no parent`).toBeGreaterThan(0);
        for (const k of l.kids) for (const p of parents) expect(gen.get(k)!, `${c.id}: ${p} > ${k}`).toBeGreaterThan(gen.get(p)!);
      }
      const { lines } = genoLayout(people, links);
      links.forEach((l, i) => {
        if (l.kids.length) expect(lines[i].filter((s) => s.kind === "child"), c.id).toHaveLength(l.kids.length);
      });
    }
  });
});

describe("which game a daily row plays", () => {
  const c = WC[0];
  const plain = CASES.find((x) => !hasWorkup(x))!;
  it("a fresh row plays the work-up only when the client asks for it", () => {
    expect(playsAsWorkup(c, [], true)).toBe(true);
    expect(playsAsWorkup(c, [], false)).toBe(false);
    if (plain) expect(playsAsWorkup(plain, [], true)).toBe(false);
  });
  it("a clue game with any move stays a clue game until finished, and after", () => {
    expect(playsAsWorkup(c, [{ t: "clue" }], true)).toBe(false);
    expect(playsAsWorkup(c, [{ t: "hint" }, { t: "guess", dx: "x" }], true)).toBe(false);
    expect(playsAsWorkup(c, [{ t: "giveup" }], true)).toBe(false);
  });
  it("hints alone don't lock the row (a work-up can start with a hint)", () => {
    expect(playsAsWorkup(c, [{ t: "hint" }], true)).toBe(true);
  });
  it("a work-up row stays a work-up", () => {
    expect(playsAsWorkup(c, [{ t: "w", k: "ask" }], false)).toBe(true);
  });
});
