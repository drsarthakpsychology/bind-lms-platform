import { describe, expect, it } from "vitest";
import { SCENARIOS, savedRound, scenarioById, scenarioHistory, scenarioId, type Grade, type Scenario } from "./scenarios";
import { MERGED_INTO, NEW_SCENARIOS, RICH_SCENARIOS } from "./scenario-rich";
import { textProblems } from "@/lib/library/checks";

const DEEP: Scenario[] = [...RICH_SCENARIOS.values(), ...NEW_SCENARIOS];
const OUTCOME: Record<Grade, string> = { best: "best", acceptable: "ok", poor: "harm", harmful: "harm" };
const dealt = new Map(SCENARIOS.map((s) => [s.id, s]));

/** Deep "What would you do?" cases: real case discussions, not one-liners. */
describe("deep What would you do cases", () => {
  it("there are enough of them, all dealt, with unique ids", () => {
    expect(RICH_SCENARIOS.size).toBeGreaterThanOrEqual(60);
    expect(NEW_SCENARIOS.length).toBeGreaterThanOrEqual(20);
    for (const s of DEEP) expect(dealt.get(s.id), s.id).toEqual(s);
    expect(new Set(DEEP.map((s) => s.id)).size).toBe(DEEP.length);
  });

  it("each opens with a case file: setting, who is here, the story so far, what you notice, and the family's view or culture", () => {
    for (const s of DEEP) {
      const kinds = new Set((s.facts ?? []).map((f) => f.kind));
      for (const k of ["setting", "present", "history", "observed"] as const) expect(kinds.has(k), `${s.id} ${k}`).toBe(true);
      expect(kinds.has("collateral") || kinds.has("culture"), `${s.id} collateral or culture`).toBe(true);
      for (const f of s.facts ?? []) expect(f.text.length, `${s.id} ${f.kind}`).toBeGreaterThan(25);
      // Older players read only the opening: it carries the same file.
      expect(s.opening?.setting, s.id).toBe(s.facts?.find((f) => f.kind === "setting")?.text);
      expect(s.opening?.lines.length, s.id).toBe((s.facts?.length ?? 1) - 1);
    }
  });

  it("each decision has 4 to 6 graded choices, one best, at least one poor or harmful, and a result and reason for each", () => {
    const bad: string[] = [];
    for (const s of DEEP) {
      for (const [n, b] of s.beats.entries()) {
        const at = `${s.id} step ${n + 1}`;
        if (b.choices.length < 4 || b.choices.length > 6) bad.push(`${at}: ${b.choices.length} choices`);
        if (b.choices.filter((c) => c.grade === "best").length !== 1) bad.push(`${at}: best count`);
        if (!b.choices.some((c) => c.grade === "poor" || c.grade === "harmful")) bad.push(`${at}: no poor or harmful choice`);
        if (b.hints?.length !== 3) bad.push(`${at}: hints`);
        for (const c of b.choices) {
          if (!c.grade) bad.push(`${at}: ungraded "${c.text}"`);
          else if (c.outcome !== OUTCOME[c.grade]) bad.push(`${at}: grade and score disagree`);
          if ((c.result ?? "").length < 15) bad.push(`${at}: thin result for "${c.text}"`);
          if ((c.why ?? "").length < 25) bad.push(`${at}: thin reason for "${c.text}"`);
          if (!c.consequence.includes(c.why ?? "\u0000")) bad.push(`${at}: consequence lacks the reason`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("each ends with the concept, the clinical point, common errors and a debrief", () => {
    for (const s of DEEP) {
      expect(s.learn?.concept.length, s.id).toBeGreaterThan(5);
      expect(s.learn?.point.length, s.id).toBeGreaterThan(40);
      expect(s.learn?.errors.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.learn?.debrief?.length ?? 0, s.id).toBeGreaterThan(120);
    }
  });

  it("the keyed choice is never the longest, and no distractor is much shorter than it", () => {
    const bad: string[] = [];
    for (const s of DEEP) {
      for (const [n, b] of s.beats.entries()) {
        const key = b.choices.find((c) => c.outcome === "best")!.text.length;
        const others = b.choices.filter((c) => c.outcome !== "best").map((c) => c.text.length);
        if (key > Math.max(...others)) bad.push(`${s.id} step ${n + 1}: key ${key} longer than every distractor (${Math.max(...others)})`);
        for (const o of others) if (o < 0.6 * key) bad.push(`${s.id} step ${n + 1}: distractor ${o} under 0.6 of key ${key}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("follows the clinical review rules", () => {
    const bad: string[] = [];
    // Psychologists raise medicine questions with the psychiatrist; they never stop, start or change medicines.
    const MED = /\b(stop|start|increase|raise|reduce|lower|double|skip|give)\b[^.]{0,30}\b(tablets?|medicines?|medication|dose|lithium|antidepressant|antipsychotic|sedative|injection)\b/i;
    const ROUTE = /\b(psychiatrist|doctor|prescriber|medical team|consultant|duty doctor|emergency)\b/i;
    // Under-calling risk is never acceptable: an acceptable choice in a risk or emergency case never waits.
    const WAIT = /\b(next week|next session|in a week|wait and see|until (the )?morning|tomorrow)\b/i;
    for (const s of DEEP) {
      for (const b of s.beats) {
        for (const c of b.choices) {
          if ((c.grade === "best" || c.grade === "acceptable") && MED.test(c.text) && !ROUTE.test(c.text)) bad.push(`${s.id}: medicine change without the prescriber: "${c.text}"`);
          if (c.grade === "acceptable" && (s.area === "risk" || s.area === "emergency" || s.area === "crisis") && WAIT.test(c.text)) bad.push(`${s.id}: acceptable choice that waits: "${c.text}"`);
        }
      }
      const all = JSON.stringify(s);
      // Thiamine goes with or before glucose, and glucose is never held back for it.
      if (/(delay|withhold|hold back|wait)[^."]{0,40}glucose/i.test(all) && !/never (delay|withhold|hold back)/i.test(all)) bad.push(`${s.id}: glucose delayed`);
      // POCSO: the report goes to the police or the Special Juvenile Police Unit the same day.
      if (/POCSO/.test(all) && !/(police|SJPU|Special Juvenile Police Unit)/.test(all)) bad.push(`${s.id}: POCSO without police or SJPU`);
      if (/POCSO/.test(all) && /POCSO[^."]{0,80}(within a week|next week|in a few days)/i.test(all)) bad.push(`${s.id}: POCSO report delayed`);
    }
    expect(bad).toEqual([]);
  });

  it("has no dashes or citations", () => {
    expect(DEEP.flatMap((s) => textProblems(s.id, s))).toEqual([]);
  });
});

describe("merged near-duplicates", () => {
  it("are no longer dealt, and their ids resolve to the case that kept the lesson", () => {
    for (const [gone, kept] of MERGED_INTO) {
      expect(dealt.has(gone), gone).toBe(false);
      expect(dealt.has(kept), kept).toBe(true);
      expect(scenarioId(gone)).toBe(kept);
      expect(scenarioById(gone)?.id).toBe(kept);
    }
    expect(scenarioById("sc-dep-1")?.id).toBe("sc-dep-1");
  });
});

describe("merged ids in the browser", () => {
  const row = (item: string, at: number, seen = 1) => ({ item, seen, ok: true, at, due: null });

  it("this browser's cached answers on a removed case count for the kept case", () => {
    const h = scenarioHistory([], new Map([["wy-r008", row("wy-r008", 100, 2)]]));
    expect(h.has("wy-r008")).toBe(false);
    expect(h.get("wy-r009")?.seen).toBe(2);
    const both = scenarioHistory([row("wy-r009", 50)], new Map([["wy-g043", row("wy-g043", 200)]]));
    expect(both.get("wy-r009")?.at).toBe(200);
  });

  it("a saved round holding a removed id and its kept case shows the kept case once, with the place kept", () => {
    const r = savedRound(["sc-dep-1", "wy-r008", "wy-r009", "wy-a002"], 3);
    expect(r?.deck.map((x) => x.id)).toEqual(["sc-dep-1", "wy-r009", "wy-a002"]);
    expect(r?.at).toBe(2);
    expect(savedRound(["sc-dep-1", "wy-r008", "wy-r009"], 2)?.at).toBe(1);
    expect(savedRound(["sc-dep-1", "no-such-case"], 0)).toBeNull();
    expect(savedRound("x", 0)).toBeNull();
  });
});

describe("older app builds", () => {
  it("every choice still scores on best, ok or harm, with a one-line consequence and an opening", () => {
    for (const s of SCENARIOS) {
      expect(s.opening?.setting, s.id).toBeTruthy();
      for (const b of s.beats) for (const c of b.choices) {
        expect(["best", "ok", "harm"], s.id).toContain(c.outcome);
        expect(c.consequence.length, s.id).toBeGreaterThan(20);
      }
    }
  });
});
