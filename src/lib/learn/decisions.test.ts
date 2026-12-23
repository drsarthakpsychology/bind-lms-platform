import { describe, expect, it } from "vitest";
import { seededRng, type HistoryRow } from "@/lib/history/order";
import { ETHICS_DILEMMAS } from "@/lib/practice/ethics";
import { OUT_OF_DEPTH_SCENARIOS } from "@/lib/out-of-depth/scenarios";
import { DECISION_TOPICS } from "./decision-topics";
import { DECISION_HISTORY_IDS, decisionById, decisionPool, decisionRound, LAW_CASES, REFER_CASES, splitAsk } from "./decisions";
import { SCENARIOS } from "./scenarios";

const NOW = 50_000_000;
const row = (item: string, ok: boolean): HistoryRow => ({ item, seen: 1, ok, at: NOW - 10, due: NOW - 5 });
const H = (rows: HistoryRow[] = []) => new Map(rows.map((r) => [r.item, r]));
const round = (history = H(), topic: "all" | "again" = "all", seed = 1) => decisionRound(decisionPool({ topic, law: true, history }), { topic, history, now: NOW, student: "s", rng: seededRng(seed), size: 5 });

describe("patient decisions", () => {
  it("holds every dilemma and every refer client, each with one best choice", () => {
    expect(LAW_CASES).toHaveLength(ETHICS_DILEMMAS.length);
    expect(REFER_CASES).toHaveLength(OUT_OF_DEPTH_SCENARIOS.length);
    for (const c of [...LAW_CASES, ...REFER_CASES]) {
      expect(c.beats[0]!.choices.filter((x) => x.outcome === "best"), c.id).toHaveLength(1);
      expect(c.beats[0]!.choices.every((x) => x.consequence && !/^Correct\b/.test(x.consequence)), c.id).toBe(true);
      expect(decisionById(c.id)).toBe(c);
    }
    expect(decisionPool({ law: true })).toHaveLength(SCENARIOS.length + LAW_CASES.length + REFER_CASES.length);
  });

  it("keeps ids apart and inside one history read", () => {
    expect(new Set(DECISION_HISTORY_IDS).size).toBe(DECISION_HISTORY_IDS.length);
    expect(DECISION_HISTORY_IDS.length).toBeLessThanOrEqual(1000);
  });

  it("leaves law cases out when the ethics switch is off", () => {
    expect(decisionPool({}).some((x) => x.id.startsWith("ethics:"))).toBe(false);
    expect(decisionPool({ topic: "law" })).toEqual([]);
  });

  it("has cases for every topic", () => {
    for (const t of DECISION_TOPICS) expect(decisionPool({ topic: t.id, law: true }).length, t.id).toBeGreaterThan(20);
  });

  it("a mix has a law or refer case, and one the student got wrong", () => {
    const missed = SCENARIOS[20]!.id;
    for (let s = 1; s < 6; s++) {
      const r = round(H([row(missed, false)]), "all", s).round;
      expect(r).toHaveLength(5);
      expect(new Set(r).size).toBe(5);
      expect(r.some((x) => /^(ethics|refer):/.test(x.id))).toBe(true);
      expect(r.map((x) => x.id)).toContain(missed);
      expect(r[0]!.id).not.toBe(missed);
    }
  });

  it("starts with easier cases", () => {
    expect(round().round.every((x) => x.difficulty <= 3)).toBe(true);
  });

  it("the ones to try again are only the missed ones", () => {
    const ids = SCENARIOS.slice(0, 3).map((x) => x.id);
    expect(round(H([...ids.map((x) => row(x, false)), row(SCENARIOS[9]!.id, true)]), "again").round.map((x) => x.id).sort()).toEqual([...ids].sort());
  });

  it("asks the question a vignette ends on", () => {
    expect(splitAsk("She begs you not to tell. Which action comes first?")).toEqual({ picture: "She begs you not to tell.", ask: "Which action comes first?" });
    expect(splitAsk("He is on lithium.")).toEqual({ picture: "He is on lithium.", ask: "What do you do?" });
  });
});
