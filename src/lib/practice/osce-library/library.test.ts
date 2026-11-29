/** OSCE library contract: count, unique ids, tags, briefs, checklists, model points, no dashes or citations. */
import { describe, expect, it } from "vitest";
import { SEED_OSCE_STATIONS } from "@/lib/practice/osce";
import { MODULE_IDS, textProblems } from "@/lib/library/checks";

/** The section target of 500 is met; raise as batches land. */
const MIN_STATIONS = 500;
const DASH = /[–—]/;
const CITATION = /\b(et al\.|Kaplan|Stahl|Maudsley|Fish's|Ahuja|doi:|ISBN)\b/;
const EXAMS = new Set(["cuet-pg", "ugc-net", "mcp-entrance", "md-psychiatry", "ma-semester"]);

describe("OSCE library", () => {
  it("has enough stations with stable, unique ids and titles", () => {
    expect(SEED_OSCE_STATIONS.length).toBeGreaterThanOrEqual(MIN_STATIONS);
    const ids = SEED_OSCE_STATIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id, i) => expect(id).toBe(`osce-${i + 1}`));
    expect(new Set(SEED_OSCE_STATIONS.map((s) => s.title)).size).toBe(ids.length);
  });

  it("every station has a brief, a weighted checklist, model points and tags", () => {
    for (const s of SEED_OSCE_STATIONS) {
      expect(s.role, s.id).toBeTruthy();
      expect(s.role_brief!.length, s.id).toBeGreaterThan(80);
      expect(s.checklist.length, s.id).toBeGreaterThanOrEqual(5);
      for (const c of s.checklist) {
        expect(c.weight, s.id).toBeGreaterThanOrEqual(1);
        expect(c.weight, s.id).toBeLessThanOrEqual(3);
      }
      expect(s.model_points!.length, s.id).toBeGreaterThanOrEqual(4);
      const t = s.tags!;
      expect(t.difficulty).toBeGreaterThanOrEqual(1);
      expect(t.difficulty).toBeLessThanOrEqual(5);
      expect(t.objective.length, s.id).toBeGreaterThan(10);
      expect(t.module.length, s.id).toBeGreaterThan(2);
      for (const e of t.exams) expect(EXAMS.has(e), `${s.id} ${e}`).toBe(true);
    }
    expect(new Set(SEED_OSCE_STATIONS.map((s) => s.tags!.difficulty))).toEqual(new Set([1, 2, 3, 4, 5]));
  });

  it("no dashes and no citation text in the role briefs, model points or new stations", () => {
    for (const s of SEED_OSCE_STATIONS) {
      const added = JSON.stringify([s.role_brief, s.model_points, s.tags]);
      expect(DASH.test(added), s.id).toBe(false);
      expect(CITATION.test(added), s.id).toBe(false);
    }
    for (const s of SEED_OSCE_STATIONS.slice(12)) expect(DASH.test(JSON.stringify(s)), s.id).toBe(false);
  });

  it("library stations pass the shared text checks and link to a real Study module", () => {
    const problems = SEED_OSCE_STATIONS.slice(12).flatMap((s) => textProblems(s.id, s));
    expect(problems).toEqual([]);
    for (const s of SEED_OSCE_STATIONS) expect(MODULE_IDS.has(s.tags!.module), `${s.id} ${s.tags!.module}`).toBe(true);
  });

  it("checklists have no repeated items and difficulty is spread across the ladder", () => {
    for (const s of SEED_OSCE_STATIONS) {
      const items = s.checklist.map((c) => c.item.toLowerCase());
      expect(new Set(items).size, s.id).toBe(items.length);
    }
    const n = SEED_OSCE_STATIONS.length;
    for (const lv of [1, 2, 3, 4, 5]) {
      const share = SEED_OSCE_STATIONS.filter((s) => s.tags!.difficulty === lv).length / n;
      expect(share, `level ${lv}`).toBeGreaterThan(n >= 500 ? 0.12 : 0);
    }
  });
});

describe("OSCE full station briefs", () => {
  const full = SEED_OSCE_STATIONS.filter((s) => s.walk?.length);
  it("cover every station type the course practises", () => {
    expect(full.length).toBeGreaterThanOrEqual(18);
    const kinds = new Set(full.map((s) => s.tags!.objective.toLowerCase() + " " + s.title.toLowerCase()));
    const has = (re: RegExp) => [...kinds].some((k) => re.test(k));
    for (const re of [/history/, /mental state/, /risk/, /explain/, /shar|tell/, /capacity/, /collateral/, /cognitive|attention/, /child|girl|boy/]) expect(has(re), String(re)).toBe(true);
  });
  it("each has a setting, hidden cues and a model walk-through", () => {
    for (const s of full) {
      expect(s.setting!.length, s.id).toBeGreaterThan(40);
      expect(s.cues!.length, s.id).toBeGreaterThanOrEqual(3);
      for (const c of s.cues!) expect(c.ask.length > 5 && c.says.length > 5, s.id).toBe(true);
      expect(s.walk!.length, s.id).toBeGreaterThanOrEqual(5);
      expect(s.checklist.some((c) => c.weight >= 2), s.id).toBe(true);
      expect(DASH.test(JSON.stringify([s.setting, s.cues, s.walk])), s.id).toBe(false);
    }
  });
});
