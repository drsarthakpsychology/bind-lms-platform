import { describe, expect, it } from "vitest";
import { CASES } from "../cases";
import { applyW, startW, type WAction, type WorkupCase, type WProgress } from "./engine";
import { costOf, testBudget } from "./investigate";
import { DONE_ALREADY, NO_COLL_TIME, NO_MONEY, NO_PICKS, NO_TIME, NOT_NOW, refusalW } from "./refusal";

const ALL = CASES.filter((c): c is WorkupCase => !!c.workup);
const run = (c: WorkupCase, moves: WAction[], from: WProgress = startW()) => moves.reduce((p, a) => applyW(c, p, a), from);
const toTests = (c: WorkupCase, inv: boolean): WAction[] => [
  inv ? { t: "w", k: "next", inv: true } : { t: "w", k: "next" },
  { t: "w", k: "next" },
  ...(inv ? [{ t: "w", k: "ddx-snap", at: "h", ids: c.workup.ddx.pool.slice(0, 3), c: [6, 3, 1] } as WAction] : []),
  { t: "w", k: "exam", id: "mood" },
  { t: "w", k: "mse", ids: [] },
  ...(inv ? [{ t: "w", k: "ddx-snap", at: "m", ids: c.workup.ddx.pool.slice(0, 3), c: [6, 3, 1] } as WAction] : []),
  { t: "w", k: "risk", lv: "low", i: 0 },
];

describe("why a work-up move was refused", () => {
  it("a test over the family's budget says the money ran out", () => {
    const hit = ALL.filter((c) => !c.workup.noBudget).map((c) => ({ c, t: c.workup.tests.find((t) => costOf(t).rs > testBudget(c.workup)) })).find((x) => x.t);
    expect(hit, "a case with a test over its budget").toBeTruthy();
    if (!hit) return;
    const p = run(hit.c, toTests(hit.c, true));
    expect(p.stage).toBe(4);
    const a: WAction = { t: "w", k: "test", id: hit.t!.id };
    expect(applyW(hit.c, p, a)).toBe(p);
    expect(refusalW(hit.c, p, a)).toBe(NO_MONEY);
  });

  it("a test past the pick limit still says the picks are used", () => {
    const c = ALL.find((x) => x.workup.noBudget || x.workup.tests.length > 3) ?? ALL[0];
    let p = run(c, toTests(c, false));
    for (const t of c.workup.tests.slice(0, 3)) p = applyW(c, p, { t: "w", k: "test", id: t.id });
    const extra = c.workup.tests[3];
    expect(extra).toBeTruthy();
    if (!extra) return;
    expect(refusalW(c, p, { t: "w", k: "test", id: extra.id })).toBe(NO_PICKS);
  });

  it("history and collateral out of time, and anything else", () => {
    const c = ALL.find((x) => x.workup.collateral)!;
    expect(refusalW(c, startW(), { t: "w", k: "ask", id: "past" })).toBe(NO_TIME);
    let p = run(c, [{ t: "w", k: "next", inv: true }]);
    const src = [...c.workup.collateral!.sources].sort((a, b) => b.cost - a.cost);
    for (const s of src) {
      const next = applyW(c, p, { t: "w", k: "coll", id: s.id });
      if (next === p) {
        expect(refusalW(c, p, { t: "w", k: "coll", id: s.id })).toBe(NO_COLL_TIME);
        break;
      }
      p = next;
    }
    expect(refusalW(c, startW(), { t: "w", k: "plan", ids: [] })).toBe(NOT_NOW);
    expect(refusalW(c, startW(), { t: "hint" })).toBe(NOT_NOW);
  });

  it("a repeated exam or a repeated test says it was already done", () => {
    const c = ALL[0];
    const exam: WAction = { t: "w", k: "exam", id: "mood" };
    const atExam = run(c, [{ t: "w", k: "next" }, { t: "w", k: "next" }, exam]);
    expect(atExam.stage).toBe(2);
    expect(applyW(c, atExam, exam)).toBe(atExam);
    expect(refusalW(c, atExam, exam)).toBe(DONE_ALREADY);
    const p0 = run(c, toTests(c, false));
    const t: WAction = { t: "w", k: "test", id: c.workup.tests[0].id };
    const p = applyW(c, p0, t);
    expect(applyW(c, p, t)).toBe(p);
    expect(refusalW(c, p, t)).toBe(DONE_ALREADY);
  });
});
