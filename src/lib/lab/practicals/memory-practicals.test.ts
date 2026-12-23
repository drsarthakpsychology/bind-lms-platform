import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { normalise, recordLabPractical, recordLabRun } from "@/lib/learn/engine";
import type { Planned, TrialRow } from "../practical";
import { cowanK } from "../scoring";
import { CD_COLOURS, CD_SIZES, CHANGE, CHANGE_MARGIN, changeRow, makeDisplay } from "./change";
import { DIGIT_SPAN, SPAN_MAX, spanNext, spanRow } from "./digit";
import { practicalIdsFor } from "./index";
import { seeded } from "../trials";

const scored = (p: Planned[]) => p.filter((t) => !t.p);

/** Walk a digit span plan, answering right up to `fwd` digits forwards and `back` backwards. */
function walkSpan(fwd: number, back: number, seed = 3): TrialRow[] {
  const plan = DIGIT_SPAN.plan(seed);
  const rows: TrialRow[] = [];
  let at = 0;
  while (at < plan.length) {
    const t = plan[at];
    const shown = t.stim.t === "digits" ? t.stim.digits : [];
    const limit = t.c === "forward" ? fwd : back;
    const right = t.p || t.b <= limit;
    const want = t.c === "backward" ? [...shown].reverse() : shown;
    rows.push(spanRow(t, right ? want.join(" ") : "0".repeat(want.length)));
    at = spanNext(plan, rows, at);
  }
  return rows;
}

describe("digit span practical", () => {
  it("keeps the older trial logic: forwards from 3, backwards from 2, two tries a length, up to 10", () => {
    const plan = DIGIT_SPAN.plan(5);
    const fwd = scored(plan).filter((t) => t.c === "forward");
    const back = scored(plan).filter((t) => t.c === "backward");
    expect(fwd[0].b).toBe(3);
    expect(back[0].b).toBe(2);
    expect(fwd).toHaveLength((SPAN_MAX - 3 + 1) * 2);
    expect(back).toHaveLength((SPAN_MAX - 2 + 1) * 2);
    for (const t of plan) {
      expect(t.stim.t).toBe("digits");
      if (t.stim.t !== "digits") continue;
      expect(t.stim.digits).toHaveLength(t.b);
      expect(t.stim.backward).toBe(t.c === "backward");
      for (let i = 1; i < t.stim.digits.length; i++) expect(t.stim.digits[i]).not.toBe(t.stim.digits[i - 1]);
      expect(t.stim.onMs + t.stim.offMs).toBe(1000);
    }
    // One practice try before each part.
    expect(plan.filter((t) => t.p).map((t) => t.c)).toEqual(["forward", "backward"]);
  });

  it("a part stops when both tries at one length are wrong, and the span is the longest length passed", () => {
    const rows = walkSpan(6, 4);
    const s = DIGIT_SPAN.summarise(rows, "timed");
    expect(s.measures.forward).toBe(6);
    expect(s.measures.backward).toBe(4);
    expect(s.diff).toBe(2);
    expect(s.usable).toBe(true);
    // Forwards: 3 to 6 right (8 tries), then both tries at 7 wrong: 10 tries.
    expect(s.measures.forwardTries).toBe(10);
    expect(rows.filter((r) => !r.p && r.c === "forward" && r.b > 7)).toHaveLength(0);
    expect(DIGIT_SPAN.headline(s)).toEqual({ forward: 6, backward: 4 });
    expect(DIGIT_SPAN.report.supported(s)).toBe(true);
    expect(DIGIT_SPAN.report.supported(DIGIT_SPAN.summarise(walkSpan(5, 5), "timed"))).toBe(false);
  });

  it("one right try of the two is enough to pass a length", () => {
    const plan = DIGIT_SPAN.plan(9);
    const first = plan.findIndex((t) => !t.p);
    const digitsOf = (t: Planned) => (t.stim.t === "digits" ? t.stim.digits.join("") : "");
    const rows = [spanRow(plan[first], "0")];
    expect(spanNext(plan, rows, first)).toBe(first + 1);
    rows.push(spanRow(plan[first + 1], digitsOf(plan[first + 1])));
    expect(spanNext(plan, rows, first + 1)).toBe(first + 2);
    expect(plan[first + 2].b).toBe(4);
  });

  it("right or wrong is worked out again from the digits, never taken from the device", () => {
    const rows = walkSpan(6, 4);
    const faked = rows.map((r) => ({ ...r, ok: true }));
    const s = DIGIT_SPAN.summarise(faked, "timed");
    expect(s.measures.forward).toBe(6);
    expect(s.measures.backward).toBe(4);
    const claimed = DIGIT_SPAN.summarise([{ c: "forward", b: 9, ok: true }, { c: "forward", b: 9, ok: true, s: "123456789", r: "1" }, ...rows], "timed");
    expect(claimed.measures.forward).toBe(6);
  });

  it("checks typed answers digit by digit, ignoring spaces", () => {
    const t: Planned = { c: "backward", b: 3, p: false, stim: { t: "digits", digits: [4, 7, 2], backward: true, onMs: 750, offMs: 250 }, answer: "", pads: [], fore: 0 };
    expect(spanRow(t, "2 7 4")).toEqual({ c: "backward", b: 3, ok: true, s: "472", r: "274" });
    expect(spanRow(t, "472").ok).toBe(false);
  });

  it("a record saved by the older flow still opens, and a new run keeps its headline keys", () => {
    const old = normalise({ lab: { "digit-span": { runs: 3, first: "2026-10-01", last: "2026-11-05", result: { forward: 7, backward: 5 }, check: { right: 3, total: 3 }, recheck: { step: 1, due: "2026-11-15" }, reflected: true } } });
    expect(old.lab["digit-span"].result).toEqual({ forward: 7, backward: 5 });
    expect(old.lab["digit-span"].practical).toBeUndefined();
    const s = DIGIT_SPAN.summarise(walkSpan(7, 5), "timed");
    const next = recordLabPractical(recordLabRun(old, "digit-span", DIGIT_SPAN.headline(s), "2026-12-15"), "digit-span", { ...s, stage: 1 });
    expect(next.lab["digit-span"].runs).toBe(4);
    expect(next.lab["digit-span"].check).toEqual({ right: 3, total: 3 });
    expect(Object.keys(next.lab["digit-span"].result).sort()).toEqual(["backward", "forward"]);
  });
});

describe("change detection practical", () => {
  it("2, 4, 6 and 8 squares, ten of each, half with a change", () => {
    const plan = CHANGE.plan(4);
    expect(plan.filter((t) => t.p)).toHaveLength(2);
    for (const n of CD_SIZES) {
      const at = scored(plan).filter((t) => t.b === n);
      expect(at).toHaveLength(10);
      expect(at.filter((t) => t.stim.t === "squares" && t.stim.changed)).toHaveLength(5);
    }
    for (const t of plan) {
      if (t.stim.t !== "squares") throw new Error("squares");
      expect(t.stim.cells).toHaveLength(t.b);
      expect(new Set(t.stim.cells).size).toBe(t.b);
      expect(new Set(t.stim.colours).size).toBe(t.b);
      expect(t.stim.colours).not.toContain(t.stim.newColour);
      expect(t.stim.studyMs).toBe(500);
      expect(t.stim.blankMs).toBe(900);
      expect(t.answer).toBe(t.stim.changed ? "changed" : "same");
    }
  });

  it("a fresh display of the same size can replace one that was interrupted", () => {
    const d = makeDisplay(8, true, seeded(1));
    expect(d.cells).toHaveLength(8);
    expect(d.names).toEqual(d.colours.map((c) => CD_COLOURS.find((x) => x.css === c)!.name));
  });

  it("K per display size matches the one-square sum, and K is the mean of the two largest sizes", () => {
    const plan = CHANGE.plan(8);
    const rand = seeded(2);
    const rows = scored(plan).map((t) => changeRow(t, rand() < 0.5 ? "same" : "changed"));
    const s = CHANGE.summarise(rows, "timed");
    const old = cowanK(rows.map((r) => ({ setSize: r.b, changed: r.s === "one-change", saidChanged: r.r === "changed" })));
    expect(s.series?.k).toEqual(old.map((k) => k.k));
    const top = old.slice(-2).map((x) => x.setSize * (x.hits - x.falseAlarms));
    expect(s.measures.k).toBe(Math.max(0, Math.round(((top[0] + top[1]) / 2) * 10) / 10));
    expect(Object.keys(CHANGE.headline(s)).sort()).toEqual(["k", "k2", "k4", "k6", "k8"]);
  });

  it("saying changed every time gives K of zero", () => {
    const rows = scored(CHANGE.plan(3)).map((t) => changeRow(t, "changed"));
    const s = CHANGE.summarise(rows, "timed");
    expect(s.measures.k).toBe(0);
    const k8 = CHANGE.stats(s).steps.find((x) => x.id === "k8");
    expect(k8?.kind === "number" && k8.answer).toBe(0);
  });

  it("supported only when the share right drops by at least two displays in ten from 2 to 8 squares", () => {
    const perfect = scored(CHANGE.plan(3)).map((t) => changeRow(t, t.answer as "same" | "changed"));
    expect(CHANGE.report.supported(CHANGE.summarise(perfect, "timed"))).toBe(false);
    let flipped = 0;
    const worse = scored(CHANGE.plan(3)).map((t) => changeRow(t, t.b === 8 && flipped++ < 2 ? (t.answer === "same" ? "changed" : "same") : (t.answer as "same" | "changed")));
    const s = CHANGE.summarise(worse, "timed");
    expect(s.measures.drop).toBe(CHANGE_MARGIN);
    expect(CHANGE.report.supported(s)).toBe(true);
  });

  it("the K step matches K in the data table (worked from the unrounded rates)", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = CHANGE.summarise(CHANGE.sampleRows(seed), "sample");
      const k8 = CHANGE.stats(s).steps.find((x) => x.id === "k8");
      if (k8?.kind !== "number") throw new Error("k8");
      expect(Math.max(0, Math.round(k8.answer * 10) / 10)).toBe(s.measures.k8);
    }
  });

  it("the K steps use the student's own answers with 8 squares", () => {
    const s = CHANGE.summarise(CHANGE.sampleRows(5), "sample");
    const steps = CHANGE.stats(s).steps;
    const hit = steps.find((x) => x.id === "hit8");
    expect(hit?.kind === "number" && hit.answer).toBeCloseTo(s.measures.hits8 / s.measures.changes8, 2);
    expect(steps.slice(0, 3).map((x) => x.id)).toEqual(["hit8", "fa8", "k8"]);
  });

  it("a record saved by the older flow still opens", () => {
    const old = normalise({ lab: { "change-detection": { runs: 1, first: "2026-10-01", last: "2026-10-01", result: { k: 3.3, k2: 2, k4: 3.3, k6: 2.7, k8: 2.7 }, check: null, recheck: { step: 0, due: "2026-10-04" }, reflected: false } } });
    expect(old.lab["change-detection"].result.k).toBe(3.3);
    expect(old.lab["change-detection"].practical).toBeUndefined();
  });
});

describe("app builds", () => {
  it("builds from before these two moved are not sent them as practicals", () => {
    expect(practicalIdsFor(1)).not.toContain("digit-span");
    expect(practicalIdsFor(1)).not.toContain("change-detection");
    expect(practicalIdsFor(2)).toEqual(expect.arrayContaining(["digit-span", "change-detection", "stroop"]));
  });
});
