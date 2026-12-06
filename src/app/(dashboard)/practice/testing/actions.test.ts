import { beforeEach, describe, expect, it, vi } from "vitest";

/* The signed-in student and an in-memory answer history. */
const store = new Map<string, boolean | null>();
let ready = true;
const writes: { item: string; correct: boolean | null }[] = [];

vi.mock("@/lib/games-sims/server/results", () => ({ currentUser: async () => ({ id: "u1", role: "student" }) }));
vi.mock("server-only", () => ({}));
let writeFails = false;
vi.mock("@/lib/history/server", () => ({
  recordFirst: async (_u: string, _t: string, item: string, correct: boolean | null) => {
    if (writeFails || !ready) return "failed";
    if (store.has(item)) return "exists";
    writes.push({ item, correct });
    store.set(item, correct);
    return "inserted";
  },
  loadHistory: async (_u: string, _t: string, items?: string[]) => {
    const map = new Map<string, { item: string; ok: boolean | null }>();
    if (ready) for (const i of items ?? [...store.keys()]) if (store.has(i)) map.set(i, { item: i, ok: store.get(i)! });
    return { ready, map };
  },
  recordHistory: async (_u: string, _t: string, answers: { item: string; correct: boolean | null }[]) => {
    for (const a of answers) {
      writes.push(a);
      if (ready) store.set(a.item, a.correct);
    }
    return ready;
  },
}));

import { checkAdministration, checkConversion, checkInterpretation, checkReport, checkScoring, loadStep } from "./actions";
import { findProtocol } from "@/lib/testing/tools";
import { allKeyed, convertSheet, scoreSheet } from "@/lib/testing/score";
import { sign } from "@/lib/games/token";
import { PASS_LABEL, passOk } from "@/lib/testing/server";

const ID = "phq9-neha";
const right = () => {
  const f = findProtocol(ID)!;
  return Object.fromEntries(allKeyed(scoreSheet(f.tool, f.protocol)).map((k) => [k.id, k.answer]));
};

beforeEach(() => {
  store.clear();
  writes.length = 0;
  ready = true;
  writeFails = false;
});

describe("Testing Lab actions", () => {
  it("each step is locked until the one before it is marked", async () => {
    expect(await checkConversion(ID, {})).toEqual({ locked: true });
    expect(await loadStep(ID, "convert")).toEqual({ locked: true });
    expect(await checkInterpretation(ID, "b")).toEqual({ locked: true });
    expect(await checkReport(ID, "text")).toEqual({ locked: true });
    expect(writes).toEqual([]);

    await checkScoring(ID, right());
    expect(await loadStep(ID, "convert")).toHaveProperty("sheet");
    expect(await loadStep(ID, "interpret")).toEqual({ locked: true });
    const f = findProtocol(ID)!;
    const conv = Object.fromEntries(convertSheet(f.tool, f.protocol).fields.map((k) => [k.id, k.answer]));
    const c = await checkConversion(ID, conv);
    expect(c && "result" in c && c.result.passed).toBe(true);
    expect(await checkReport(ID, "text")).toEqual({ locked: true });
    const i = await checkInterpretation(ID, "b");
    expect(i && "ok" in i && i.ok).toBe(true);
    const r = await checkReport(ID, f.protocol.report.model);
    expect(r && "passed" in r && r.passed).toBe(true);
  });

  it("opens every step when the history cannot be read", async () => {
    ready = false;
    expect(await loadStep(ID, "interpret")).toHaveProperty("sheet");
    const r = await checkReport(ID, "A short paragraph.");
    expect(r && "lines" in r).toBe(true);
  });

  it("keeps the first marked attempt; later tries are practice", async () => {
    const first = await checkScoring(ID, {});
    expect(first?.result.passed).toBe(false);
    expect(first?.result.practice).toBe(false);
    const again = await checkScoring(ID, right());
    expect(again?.result.passed).toBe(true);
    expect(again?.result.practice).toBe(true);
    expect(store.get(`${ID}:score`)).toBe(false);
    expect(writes).toHaveLength(1);

    const a1 = await checkAdministration("phq9", {});
    const a2 = await checkAdministration("phq9", { "phq9-a1": "b", "phq9-a2": "b", "phq9-a3": "a", "phq9-a4": "b" });
    expect(a1?.practice).toBe(false);
    expect(a2?.passed).toBe(true);
    expect(a2?.practice).toBe(true);
    expect(store.get("phq9:admin")).toBe(false);
  });

  it("a failed history write does not lock the next step: the pass opens it", async () => {
    writeFails = true;
    const first = await checkScoring(ID, right());
    expect(store.size).toBe(0);
    expect(await checkConversion(ID, {})).toEqual({ locked: true });
    const pass = first!.result.pass!;
    expect(await loadStep(ID, "convert", pass)).toHaveProperty("sheet");
    const c = await checkConversion(ID, {}, pass);
    expect(c && "result" in c).toBe(true);
    // A pass only opens the step right after it, for this case.
    expect(await checkInterpretation(ID, "b", pass)).toEqual({ locked: true });
    expect(await checkConversion("phq9-ramesh", {}, pass)).toEqual({ locked: true });
    expect(await checkConversion(ID, {}, "forged.token")).toEqual({ locked: true });
  });

  it("two submissions at once keep one first try", async () => {
    const [a, b] = await Promise.all([checkScoring(ID, {}), checkScoring(ID, right())]);
    expect(writes).toHaveLength(1);
    expect([a!.result.practice, b!.result.practice].sort()).toEqual([false, true]);
  });

  it("refuses a tool that is off", async () => {
    expect(await checkAdministration("audit", {})).toBeNull();
    expect(await checkScoring("audit-anil", {})).toBeNull();
    expect(await checkConversion("audit-anil", {})).toBeNull();
    expect(await loadStep("audit-anil", "convert")).toBeNull();
    expect(await checkInterpretation("audit-anil", "a")).toBeNull();
    expect(await checkReport("audit-anil", "text")).toBeNull();
  });

  it("refuses unknown cases", async () => {
    expect(await checkScoring("nope", {})).toBeNull();
    expect(await loadStep(ID, "report" as never)).toBeNull();
  });

  it("a pass carries the Testing Lab label: the same fields signed without it, or with another label, are refused", async () => {
    const t = Date.now();
    const bare = sign({ u: "u1", p: ID, s: "score", t });
    const other = sign({ k: "game-run", u: "u1", p: ID, s: "score", t });
    const real = sign({ k: PASS_LABEL, u: "u1", p: ID, s: "score", t });
    expect(passOk(bare, "u1", ID, "score")).toBe(false);
    expect(passOk(other, "u1", ID, "score")).toBe(false);
    expect(passOk(real, "u1", ID, "score")).toBe(true);
    expect(passOk(real, "u2", ID, "score")).toBe(false);
    expect(passOk(sign({ k: PASS_LABEL, u: "u1", p: ID, s: "score", t: t - 25 * 3600_000 }), "u1", ID, "score")).toBe(false);
    writeFails = true;
    expect(await checkConversion(ID, {}, bare)).toEqual({ locked: true });
    expect(await checkConversion(ID, {}, other)).toEqual({ locked: true });
    expect(await checkConversion(ID, {}, real)).toHaveProperty("result");
  });
});
