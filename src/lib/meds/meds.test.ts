import { describe, expect, it } from "vitest";
import { MEDS, medIndex, searchMeds } from "./index";
import { MECHANISMS } from "./mechanisms";

describe("medicine reference", () => {
  it("every medicine is complete, unique, with real doses and its own words", () => {
    const ids = new Set<string>();
    const texts = new Set<string>();
    for (const m of MEDS) {
      expect(ids.has(m.id), m.id).toBe(false);
      ids.add(m.id);
      expect(m.doses.length, m.id).toBeGreaterThan(0);
      expect(m.doses[m.defaultDose], `${m.id} default dose`).toBeTruthy();
      for (const d of m.doses) {
        expect(d.amount.length).toBeGreaterThan(0);
        expect(d.student.length, `${m.id} ${d.amount}`).toBeGreaterThan(20);
        expect(d.clinician.length, `${m.id} ${d.amount}`).toBeGreaterThan(20);
      }
      expect(m.standout.length, m.id).toBeGreaterThanOrEqual(2);
      // No two medicines share the same summary text.
      expect(texts.has(m.student), `${m.id} repeats another summary`).toBe(false);
      texts.add(m.student);
      expect(/stahl|kaplan|sadock|maudsley|page \d/i.test(JSON.stringify(m)), `${m.id} book name`).toBe(false);
    }
    expect(MEDS.length).toBeGreaterThanOrEqual(40);
  });
  it("finds by name, brand, use and small typos", () => {
    const rows = medIndex();
    expect(searchMeds(rows, "sert")[0].id).toBe("sertraline");
    expect(searchMeds(rows, "oleanz")[0].id).toBe("olanzapine");
    expect(searchMeds(rows, "ocd").map((r) => r.id)).toContain("fluvoxamine");
    expect(searchMeds(rows, "quetapine")[0].id).toBe("quetiapine");
  });
  it("every medicine has a mechanism with targets, a receptor and a route, with no dashes", () => {
    for (const m of MEDS) {
      const k = MECHANISMS[m.id];
      expect(k, m.id).toBeTruthy();
      expect(k.targets.length, m.id).toBeGreaterThan(0);
      expect(k.routes.length, m.id).toBeGreaterThan(0);
      expect(m.brands.length, `${m.id} Indian brands`).toBeGreaterThan(0);
      expect(/[\u2013\u2014]/.test(JSON.stringify(k)), `${m.id} dash`).toBe(false);
    }
    expect(Object.keys(MECHANISMS).every((id) => MEDS.some((m) => m.id === id))).toBe(true);
  });
  it("every medicine says what a psychologist should notice, raise the same day and tell the family, in plain words", () => {
    for (const m of MEDS) {
      const p = m.psychologist;
      expect(p, m.id).toBeTruthy();
      if (!p) continue;
      for (const k of ["notice", "escalate", "family"] as const) {
        expect(p[k].length, `${m.id} ${k}`).toBeGreaterThan(0);
        for (const line of p[k]) expect(line.length, `${m.id} ${k}: ${line}`).toBeLessThanOrEqual(k === "escalate" ? 200 : 140);
      }
      const text = JSON.stringify(p);
      expect(/[\u2013\u2014]/.test(text), `${m.id} dash`).toBe(false);
      // Emergencies are named as such, never left as a vague same-day note.
      if (m.group === "Antipsychotics") expect(p.escalate.some((l) => /neuroleptic malignant syndrome/.test(l)), `${m.id} NMS`).toBe(true);
      // A psychologist does not change doses: no dose instructions in this section.
      expect(/\b\d+\s?mg\b|increase the dose|reduce the dose/i.test(text), `${m.id} dose advice`).toBe(false);
    }
  });
});
