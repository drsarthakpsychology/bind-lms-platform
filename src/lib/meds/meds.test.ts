import { describe, expect, it } from "vitest";
import { FIGURES } from "@/components/study/figures/registry";
import { moduleById } from "@/lib/study";
import { MEDS, medById, medIndex, searchMeds } from "./index";
import { SLEEPY_BREATH, TCA_OVERDOSE } from "./care";
import { CLASSES, classById } from "./classes";
import { medicinePicture } from "./diagrams";
import { MECHANISMS } from "./mechanisms";
import { groupFacts, medicineSections } from "./page";
import { SECTION_ORDER } from "./sections";
import { medForSlug } from "./slug";
import { doseTable, medHalfLife } from "./study-table";
import { halfLifeOf, medVisuals } from "./visuals";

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
  it("every medicine has danger signs by urgency, session notes, timing and family lines, short and plain", () => {
    for (const m of MEDS) {
      const c = m.care;
      expect(c, m.id).toBeTruthy();
      // Short lists, but no danger sign is dropped to keep one short.
      for (const k of ["slow", "tell"] as const) expect(c[k].length, `${m.id} ${k}`).toBeLessThanOrEqual(4);
      expect(c.now.length, `${m.id} now`).toBeLessThanOrEqual(6);
      expect(c.sameDay.length, `${m.id} sameDay`).toBeLessThanOrEqual(5);
      expect(c.now.length, `${m.id} now`).toBeGreaterThan(0);
      expect(c.notice.length, `${m.id} notice`).toBeGreaterThan(1);
      expect(c.notice.length, `${m.id} notice`).toBeLessThanOrEqual(5);
      expect(c.time.length, `${m.id} time`).toBeGreaterThan(1);
      expect(m.standout.length, `${m.id} standout`).toBeLessThanOrEqual(3);
      // Always one line about stopping, and an overdose is always an emergency.
      expect([...c.tell, ...c.stopping].some((l) => /stop/i.test(l)), `${m.id} stopping`).toBe(true);
      expect(c.now.some((l) => /overdose/i.test(l)) || m.id === "disulfiram", `${m.id} overdose`).toBe(true);
      const text = JSON.stringify(c);
      expect(/[\u2013\u2014]/.test(text), `${m.id} dash`).toBe(false);
      expect(/\b(tell|ask) us\b/i.test(JSON.stringify(m)), `${m.id} speaks as the clinic`).toBe(false);
      expect(/\b\d+\s?mg\b/i.test(text), `${m.id} dose advice`).toBe(false);
      for (const list of [c.now, c.sameDay, c.slow, c.notice, c.tell, c.stopping]) expect(new Set(list).size, m.id).toBe(list.length);
    }
  });
  it("keeps the shared danger signs on every medicine of the family", () => {
    for (const m of MEDS) {
      const now = m.care.now.join(" ");
      if (m.group === "Antipsychotics") expect(now, m.id).toContain("neuroleptic malignant syndrome");
      if (/^(SSRI|SNRI)$/.test(m.cls)) expect(now, m.id).toContain("serotonin syndrome");
      if (/benzodiazepine/i.test(m.cls)) expect(m.care.now, m.id).toContain(SLEEPY_BREATH);
      if (/^Tricyclic/.test(m.cls)) expect(m.care.now, m.id).toContain(TCA_OVERDOSE);
    }
  });
  it("lithium gives the same sick day advice on its page and its family page", () => {
    const day = medById("lithium")!.care.sameDay.join(" ");
    const cls = classById("mood-stabilisers")!.sameDay.join(" ");
    for (const t of [day, cls]) expect(t).toMatch(/vomiting, loose motions, fever, or shaking that gets worse.*ask before taking the next dose/i);
  });
  it("no page tells a patient to stop a medicine alone, and naloxone is never held back in an overdose", () => {
    for (const x of [...MEDS.map((m) => ({ id: m.id, text: [...m.care.tell, ...m.care.stopping, ...m.care.now, ...m.care.sameDay, ...m.serious, ...m.checks] })), ...CLASSES.map((c) => ({ id: c.id, text: [...c.now, ...c.sameDay, ...c.stopping, c.pregnancy] }))]) {
      for (const line of x.text) expect(/(^|[.:;,(] ?)(and )?stop (it|if|and|the|taking|at once)\b|apart from a rash/i.test(line), `${x.id}: ${line}`).toBe(false);
    }
    const mixes = medById("methadone")!.interactions.join(" ");
    expect(mixes).toMatch(/naloxone[^"]*in an overdose it saves life and must be given/i);
  });
  it("serious signs and mixes from the clinical review stay on every page that needs them", () => {
    for (const m of MEDS) {
      const now = m.care.now.join(" ");
      if (m.group === "Antipsychotics") {
        expect(now, m.id).toMatch(/blood clot/);
        expect(now, m.id).toMatch(/stroke/);
      }
      if (m.group === "Antidepressants" && m.id !== "agomelatine") expect(m.interactions.join(" "), m.id).toMatch(/MAOI antidepressants.*linezolid|linezolid and MAOI/);
      if (["olanzapine", "quetiapine", "clozapine"].includes(m.id)) expect(now, m.id).toMatch(/high blood sugar/);
      if (["pregabalin", "gabapentin"].includes(m.id)) expect(now, m.id).toMatch(/swelling of the face/i);
    }
    expect(classById("antipsychotics")!.now.join(" ")).toMatch(/overdose/i);
  });
  it("every medicine page has the agreed sections, one picture at most, and a pregnancy line", () => {
    for (const m of MEDS) {
      const s = medicineSections(m, MECHANISMS[m.id], medVisuals(m.id), halfLifeOf(m.id));
      expect(s.map((x) => x.id), m.id).toEqual([...SECTION_ORDER]);
      expect(s.filter((x) => !x.open).every((x) => x.brief.length > 0), `${m.id} fold line`).toBe(true);
      expect(s.every((x) => x.points.length > 0 || x.id === "how-it-works"), m.id).toBe(true);
      const pics = s.flatMap((x) => (x.id === "monitoring" || x.id === "how-it-works" ? x.diagrams : []));
      expect(pics.length, `${m.id} pictures`).toBeLessThanOrEqual(1);
      expect(pics.length || m.id === "disulfiram", `${m.id} has a picture`).toBeTruthy();
      const facts = groupFacts(m);
      expect(/pregnan/i.test(facts[0].label), `${m.id} pregnancy first`).toBe(true);
      expect(facts.every((f) => f.text), `${m.id} pregnancy text`).toBe(true);
      expect(/Half-life (long|short)/.test(JSON.stringify(s)), m.id).toBe(false);
      for (const r of m.related) expect(medById(r), `${m.id} related ${r}`).toBeTruthy();
    }
  });
  it("every medicine is in exactly one family page, and no family picture is used twice", () => {
    const ids = CLASSES.flatMap((c) => c.rows.map((r) => r.id));
    expect([...ids].sort()).toEqual(MEDS.map((m) => m.id).sort());
    const figs = CLASSES.map((c) => c.figure).filter((f): f is string => Boolean(f));
    expect(new Set(figs).size).toBe(figs.length);
    for (const f of figs) expect(FIGURES[f], f).toBeTruthy();
    // The family's picture is not shown again on a medicine's own page.
    for (const m of MEDS) {
      const p = medicinePicture(m, MECHANISMS[m.id], medVisuals(m.id));
      if (p?.diagram.kind === "figure") expect(figs, m.id).not.toContain(p.diagram.id);
    }
    for (const c of CLASSES) {
      for (const [k, max] of [["now", 7], ["sameDay", 5], ["slow", 4]] as const) expect(c[k].length, `${c.id} ${k}`).toBeLessThanOrEqual(max);
      expect(/[\u2013\u2014]/.test(JSON.stringify(c)), c.id).toBe(false);
      expect(moduleById(c.study), c.id).toBeTruthy();
    }
  });
  it("finds a medicine by an old name", () => {
    expect(medForSlug("flupenthixol")?.id).toBe("flupentixol");
    expect(medForSlug("Dothiepin")?.id).toBe("dosulepin");
    expect(medForSlug("methylphenidate-(d,l)")?.id).toBe("methylphenidate");
    expect(medForSlug("quazepam")).toBeUndefined();
    expect(medForSlug("li%thium")).toBeUndefined();
  });
  it("study tables read the doses from here", () => {
    expect(doseTable(["clozapine"])).toContain("200 to 450 mg: usual dose");
    expect(doseTable(["lurasidone"])).not.toMatch(/\b(37|148) mg/);
    expect(medHalfLife("alprazolam")).toContain("11 hours");
  });
});
