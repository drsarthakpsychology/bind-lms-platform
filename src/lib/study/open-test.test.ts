import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyState, normalise, recordTest, type LearnState } from "@/lib/learn/engine";
import { aheadOf, mergeCopies } from "@/lib/learn/merge";
import { begun, cleanOpen, joinOne, optionsPrint, resumeOn, runFrom, type OpenTest } from "./open-test";

const o = (x: Partial<OpenTest> = {}): OpenTest => ({ n: 0, r: 0, at: 1000, q: ["a", "b", "c"], p: [2, -1, -1], h: ["x", "x", "x"], i: 1, ...x });
const withOpen = (t: OpenTest, s: LearnState = emptyState()): LearnState => ({ ...s, study: { ...s.study, open: { mod: t } } });

describe("a started test", () => {
  it("survives being stored and read, and junk does not", () => {
    expect(normalise(JSON.parse(JSON.stringify(withOpen(o())))).study.open).toEqual({ mod: o() });
    expect(normalise(emptyState()).study).not.toHaveProperty("open");
    for (const bad of [null, 3, { q: "x" }, o({ q: [] }), o({ p: [1] }), o({ n: -1 }), o({ q: ["a", "b", 3 as never] })]) expect(cleanOpen({ mod: bad }, {})).toBeUndefined();
    expect(cleanOpen({ mod: o({ p: [900, 1.5, 0], i: 99 }) }, {})).toEqual({ mod: o({ p: [-1, -1, 0], i: 2 }) });
  });

  it("keeps only the newest few, so progress never grows without end", () => {
    const many = Object.fromEntries(Array.from({ length: 20 }, (_, k) => [`m${k}`, o({ at: k })]));
    expect(Object.keys(cleanOpen(many, {})!)).toEqual(["m19", "m18", "m17", "m16", "m15", "m14", "m13", "m12"]);
  });

  it("two devices: the later answer leads and answers from the other are kept", () => {
    const phone = withOpen(o({ at: 1000, p: [2, 1, -1], i: 2 }));
    const laptop = withOpen(o({ at: 2000, p: [0, -1, 3], i: 0 }));
    for (const m of [mergeCopies(phone, laptop), mergeCopies(laptop, phone)]) expect(m.study.open!.mod).toEqual(o({ at: 2000, p: [0, 1, 3], i: 0 }));
    expect(aheadOf(laptop, phone)).toBe(true);
    expect(aheadOf(phone, laptop)).toBe(false);
  });

  it("two devices: finishing on one ends it on the other; Start again beats an older copy, even one with more answers", () => {
    const done = recordTest(withOpen(o()), "mod", 2, 3, "2026-12-23");
    expect(mergeCopies(done, withOpen(o({ at: 9999 }))).study.open).toBeUndefined();
    expect(mergeCopies(withOpen(o({ at: 9999 })), done).study.open).toBeUndefined();
    const again = o({ r: 1, at: 1500, p: [-1, -1, -1], i: 0 });
    expect(joinOne(o({ at: 9999 }), again)).toEqual(again);
    expect(begun(again)).toBe(false);
  });

  it("an older website tab that knows nothing of it cannot drop it on the server", () => {
    expect(mergeCopies(emptyState(), withOpen(o())).study.open).toEqual({ mod: o() });
  });

  it("comes back in the order asked, without questions that were taken out", () => {
    const pool = ["c", "a", "d"].map((k) => ({ k, options: ["1", "2", "3"] }));
    const h = optionsPrint(["1", "2", "3"]);
    const at = (more: boolean) => resumeOn(o({ p: [2, 1, 0], h: [h, h, h], i: 2 }), pool, (x) => x.k, more)!;
    expect(at(false).items.map((x) => x.k)).toEqual(["a", "c"]);
    expect(at(true).items.map((x) => x.k)).toEqual(["a", "c", "d"]);
    expect(at(true).picks).toEqual({ a: 2, c: 0 });
    expect(at(true).i).toBe(1);
    expect(resumeOn(o(), [], (x: { options: string[] }) => String(x), true)).toBeNull();
  });

  it("a pick is dropped when that question's options were edited, and the test opens there", () => {
    const pool = [{ k: "a", options: ["1", "2", "3"] }, { k: "b", options: ["2", "1", "3"] }, { k: "c", options: ["1", "2", "3"] }];
    const h = optionsPrint(["1", "2", "3"]);
    const back = resumeOn(o({ p: [2, 1, 0], h: [h, h, h], i: 2 }), pool, (x) => x.k, true)!;
    expect(back.picks).toEqual({ a: 2, c: 0 });
    expect(back.i).toBe(1);
    // Nor does another device's pick on the old options fill the gap.
    expect(joinOne(o({ at: 9999, p: [-1, -1, -1], h: ["new", "x", "x"] }), o({ p: [2, 1, -1] }))!.p).toEqual([-1, 1, -1]);
    expect(optionsPrint(["ab", "c"])).not.toBe(optionsPrint(["a", "bc"]));
  });

  it("answers given after a cleared try carry its number, so the empty copy never beats them", () => {
    const cleared = o({ r: 1, at: 9999, p: [-1, -1, -1], i: 0 });
    const next = o({ ...runFrom(cleared, 0), at: 10000 });
    expect(joinOne(cleared, next)).toEqual(next);
    expect(runFrom(cleared, 1)).toEqual({ n: 1, r: 0 });
    expect(runFrom(undefined, undefined)).toEqual({ n: 0, r: 0 });
  });

  it("the app's copy is the same code", () => {
    expect(readFileSync("apps/mobile/src/study/open-test.ts", "utf8")).toBe(readFileSync("src/lib/study/open-test.ts", "utf8"));
  });
});
