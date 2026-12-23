import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CASES } from "@/lib/games/daily/cases";
import { applyW, HISTORY_BUDGET, scoreW, startW, type WAction, type WorkupCase } from "./engine";
import { applyTap, applyTaps, isTap } from "./local";
import { buildWorkupView, stageAhead } from "./view";

const c = CASES.find((x) => x.id === "dc-009") as WorkupCase;
const w = (k: string, id: string) => ({ t: "w", k, id }) as Extract<WAction, { t: "w"; id: string }>;

/** Play the taps here and on the server: the screen must say exactly what the server would. */
function both(setup: WAction[], taps: Extract<WAction, { t: "w"; id: string }>[]) {
  let p = setup.reduce((s, a) => applyW(c, s, a), startW());
  const ahead = stageAhead(c, p);
  let v = buildWorkupView(c, p);
  for (const a of taps) {
    const local = applyTap(v, ahead, a);
    const next = applyW(c, p, a);
    expect(local === null, `${a.k} ${a.id}`).toBe(next === p);
    if (local) v = local;
    p = next;
    expect(v).toEqual(buildWorkupView(c, p));
  }
  return p;
}
const start: WAction = { t: "w", k: "next", inv: true };

describe("taps inside a stage", () => {
  it("history, with follow-ups and collateral, matches the server until the time is up", () => {
    const h = c.workup.history;
    const areas = Object.keys(h) as (keyof typeof h)[];
    const taps = areas.flatMap((a) => [w("ask", a), ...(h[a].follow ?? []).map((f) => w("ask", f.id))]);
    both([start], [...(c.workup.collateral?.sources ?? []).map((s) => w("coll", s.id)), ...taps, taps[0]!]);
    expect(HISTORY_BUDGET).toBeGreaterThan(0);
  });
  it("mental state, risk and tests match the server, limits and budget too", () => {
    const to = (stage: number) => ({ ...startW(), inv: true, stage });
    for (const [stage, taps] of [
      [2, Object.keys(c.workup.mse).map((d) => w("exam", d))],
      [3, Object.keys(c.workup.risk.ask).map((d) => w("rq", d))],
      [4, c.workup.tests.map((t) => w("test", t.id))],
    ] as const) {
      let p = to(stage);
      const ahead = stageAhead(c, p);
      let v = buildWorkupView(c, p);
      for (const a of taps) {
        const local = applyTap(v, ahead, a);
        const next = applyW(c, p, a);
        expect(local === null).toBe(next === p);
        if (local) v = local;
        p = next;
        // Which differential is due is the server's to say; the taps come after it.
        expect({ ...v, investigation: null }).toEqual({ ...buildWorkupView(c, p), investigation: null });
      }
    }
  });
  it("only taps wait; marking, ranking and moving on always go to the server", () => {
    expect(isTap(w("ask", "past"))).toBe(true);
    expect(isTap({ t: "w", k: "next" })).toBe(false);
    expect(isTap({ t: "w", k: "risk" })).toBe(false);
    expect(isTap({ t: "hint" })).toBe(false);
    expect(stageAhead(c, { ...startW(), stage: 5 })).toBeNull();
    expect(applyTap(buildWorkupView(c, startW()), null, w("ask", "past"))).toBeNull();
  });
  it("kept taps go back in order and stop at the first that no longer fits; no answer names a score", () => {
    const p = applyW(c, startW(), start);
    const r = applyTaps(buildWorkupView(c, p), stageAhead(c, p), [w("ask", "complaint"), w("ask", "complaint"), w("ask", "past")]);
    expect(r.kept).toHaveLength(1);
    expect(r.view.history!.areas.find((a) => a.id === "complaint")!.text).toBeTruthy();
    expect(JSON.stringify(stageAhead(c, p))).not.toMatch(/"(yield|flag|need|abnormal|grade)"/);
    expect(scoreW(c, p).total).toBe(0);
  });
  it("the app's copy is the same file", () => {
    expect(readFileSync("apps/mobile/src/practise/cases/workup-local.ts", "utf8")).toBe(readFileSync("src/lib/games/daily/workup/local.ts", "utf8"));
  });
});
