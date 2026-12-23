import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { sochLoopCss } from "./loop-css";
import { SOCH_COLORS, SOCH_LOOPS, SOCH_PARTS, SOCH_POSES, SOCH_STATE_LOOPS, SOCH_STATES, sochBox, sochParts, sochPose, type SochPart } from "./rig";

const read = (p: string) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const all = (list: SochPart[]): SochPart[] => list.flatMap((p) => [p, ...all(p.kids ?? [])]);
const parts = all(SOCH_PARTS);
const ids = new Set(parts.map((p) => p.id));

describe("Soch", () => {
  it("is the same drawing on the website and in the app", () => {
    expect(read("apps/mobile/src/soch/rig.ts")).toBe(read("src/lib/soch/rig.ts"));
  });
  it("has website loop rules written from the shared numbers", () => {
    expect(read("src/components/soch/soch.module.css")).toContain(sochLoopCss());
  });
  it("uses only the brand colours", () => {
    expect(Object.values(SOCH_COLORS)).toEqual(["#2a37e8", "#cdf24b", "#111111", "#ffffff", "#d9dce6"]);
  });
  it("has one part per name, and every pose and loop names a real part", () => {
    expect(ids.size).toBe(parts.length);
    for (const s of SOCH_STATES) for (const id of [...Object.keys(SOCH_POSES[s]), ...Object.keys(SOCH_STATE_LOOPS[s] ?? {})]) expect(ids.has(id), `${s}: ${id}`).toBe(true);
  });
  it("shows eyes and at least one hand of each side in every state", () => {
    const on = (id: string, s: (typeof SOCH_STATES)[number]) => sochPose(parts.find((p) => p.id === id)!, s).o > 0;
    for (const s of SOCH_STATES) {
      expect(["coolL", "joyL", "sleep", "open", "shades"].filter((id) => on(id, s)), s).toHaveLength(1);
      expect(["smirk", "grin", "soft", "hmm", "oh"].filter((id) => on(id, s)), s).toHaveLength(1);
      for (const side of ["L", "R"]) expect(["mitt", "thumb", "peace", "open"].filter((k) => on(k + side, s)), s).toHaveLength(1);
    }
  });
  it("has plain numbers, paths Android can draw, and finite boxes", () => {
    for (const s of SOCH_STATES) for (const p of parts) expect(Object.values(sochPose(p, s)).every(Number.isFinite), `${s}: ${p.id}`).toBe(true);
    for (const p of parts)
      for (const list of [p.shapes, p.edge]) {
        if (!list?.length) continue;
        for (const { d } of list) {
          expect(d).toMatch(/^M[-0-9.\sA-Za-z]+$/);
          expect(d).not.toMatch(/NaN|undefined|Z\s*[-0-9.]/);
        }
        expect(sochBox(list).every((n) => Number.isFinite(n) && n < 300), p.id).toBe(true);
      }
  });
  it("loops end where they began", () => {
    for (const [name, l] of Object.entries(SOCH_LOOPS)) {
      if (name === "float") continue;
      expect(l.steps.at(-1)![1], name).toEqual(l.steps[0][1]);
    }
  });
  it("draws only the head when very small", () => {
    const small = all(sochParts(true)).map((p) => p.id);
    expect(small).toContain("face");
    expect(small).not.toContain("legL");
    expect(small).not.toContain("handR");
    expect(small).not.toContain("star1");
  });
});
