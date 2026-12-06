import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => {
    throw new Error("no database in tests");
  },
}));

import { STROOP } from "./practicals/stroop";
import { classTotals, cleanProgress, cleanRun, cleanTrials, saveProgress, saveRun } from "./runs-server";

const ID = "3f2b8c1e-5d4a-4f6b-9a7c-1e2d3c4b5a69";
const trials = STROOP.sampleRows(4);
const run = { id: ID, exp: "stroop", mode: "timed", variant: "colour", input: "touch", device: "phone", trials, summary: { diff: 99999, usable: true } };

describe("lab runs: what the server accepts", () => {
  it("works the summary out again from the trials, ignoring the one the browser sent", () => {
    const clean = cleanRun(run)!;
    expect(clean.summary).toEqual(STROOP.summarise(trials, "timed", "colour"));
    expect(clean.summary.diff).not.toBe(99999);
    expect(clean).toMatchObject({ id: ID, exp: "stroop", mode: "timed", variant: "colour", input: "touch", device: "phone" });
  });

  it("refuses a run that is not a practical, has a bad id, a bad mode or no trials", () => {
    expect(cleanRun({ ...run, exp: "digit-span" })).toBeNull();
    expect(cleanRun({ ...run, id: "1" })).toBeNull();
    expect(cleanRun({ ...run, mode: "fast" })).toBeNull();
    expect(cleanRun({ ...run, trials: [] })).toBeNull();
    expect(cleanRun(null)).toBeNull();
  });

  it("falls back to safe values for unknown device, input and variant", () => {
    expect(cleanRun({ ...run, device: "fridge", input: "mind", variant: "x" })).toMatchObject({ device: "desktop", input: "none", variant: null });
  });

  it("keeps only the fields a trial may have, and caps how many", () => {
    const rows = cleanTrials([{ c: "match", b: 0, rt: 512.4, ok: true, evil: "<script>", s: "red/red", r: "red" }, { c: 5, b: 0 }, "x", { c: "clash", b: 1e9, rt: -5, v: 12 }]);
    expect(rows).toEqual([{ c: "match", b: 0, rt: 512, ok: true, s: "red/red", r: "red" }, { c: "clash", b: 99, v: 12 }]);
    expect(cleanTrials(Array.from({ length: 5000 }, () => ({ c: "match", b: 0, rt: 500, ok: true }))).length).toBeLessThanOrEqual(400);
    expect(cleanTrials("nope")).toEqual([]);
  });

  it("stage scores are whole numbers in range and report text is cut to size", () => {
    const p = cleanProgress({ design: { right: 3.7, total: 5 }, stats: { right: -2, total: 10, hints: 400 }, report: { met: 6, total: 7, text: { aim: "a".repeat(9000), other: "x" } }, diff: 5 });
    expect(p.design).toEqual({ right: 3, total: 5 });
    expect(p.stats).toEqual({ right: 0, total: 10, hints: 0 });
    expect(p.report?.text?.aim).toHaveLength(4000);
    expect(Object.keys(p.report?.text ?? {})).toEqual(["aim", "method", "results", "discussion"]);
    expect(p).not.toHaveProperty("diff");
  });
});

describe("lab runs: before the table exists", () => {
  it("every call fails open: nothing stored, no class totals, no error", async () => {
    await expect(saveRun("u1", run)).resolves.toEqual({ stored: false });
    await expect(saveProgress("u1", ID, { design: { right: 1, total: 5 } })).resolves.toEqual({ stored: false });
    await expect(classTotals("u1", "stroop")).resolves.toBeNull();
  });
});
