/**
 * The receptor explainer never says something a medicine does not do:
 * it always starts on the medicine's main target; a receptor picture names the
 * medicine only when the medicine itself binds that receptor; otherwise the body's
 * own messenger is shown on its own; aripiprazole is a partial agonist everywhere.
 */
import { describe, expect, it } from "vitest";
import { MEDS } from "@/lib/meds";
import { MECHANISMS, mechanismOf } from "@/lib/meds/mechanisms";
import { medVisuals } from "@/lib/meds/visuals";
import { medicineDiagrams, type MedDiagram } from "@/lib/meds/diagrams";
import { lostNotes } from "@/lib/study/visual-data";
import { DRUGS } from "@/lib/games-sims/rx/drugs";

const plan = (id: string): MedDiagram[] => {
  const med = MEDS.find((m) => m.id === id)!;
  return medicineDiagrams(med, mechanismOf(id), medVisuals(id));
};

/** Medicines whose main action is on a pump, an enzyme, a channel or a second site: they must never get a lock picture with their own name. */
const INDIRECT = ["sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "clomipramine", "venlafaxine", "desvenlafaxine", "duloxetine", "bupropion", "methylphenidate", "atomoxetine", "donepezil", "valproate", "lamotrigine", "lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide", "zolpidem"];
/** Pump blockers: one picture of the synapse, with and without the medicine, instead of a receptor drawing. */
const PUMP = ["sertraline", "escitalopram", "fluoxetine", "paroxetine", "fluvoxamine", "clomipramine", "venlafaxine", "desvenlafaxine", "duloxetine", "bupropion", "methylphenidate", "atomoxetine", "amitriptyline", "imipramine"];
/** Medicines at a receptor that is itself a channel: its own figure, never the lock-and-signal drawing. */
const CHANNEL = ["lorazepam", "clonazepam", "alprazolam", "diazepam", "chlordiazepoxide", "zolpidem", "valproate", "lamotrigine", "memantine"];
/** No receptor picture at all (the medicine works inside the cell, on a channel or an enzyme). */
const NONE = ["lithium", "carbamazepine", "oxcarbazepine", "pregabalin", "disulfiram", "acamprosate"];

describe("medicine receptor explainer", () => {
  it("opens on what the medicine itself does at its main target", () => {
    for (const med of MEDS) {
      const mech = mechanismOf(med.id);
      if (!mech) continue;
      const first = plan(med.id)[0];
      expect(first.kind, med.id).toBe("target");
      if (first.kind === "target") {
        expect(first.target).toBe(mech.targets[0].target);
        expect(first.action).toBe(mech.targets[0].action);
        expect(first.medName).toBe(med.name);
      }
    }
  });

  it("shows the body's own messenger, not the medicine, where the medicine binds no receptor", () => {
    for (const id of INDIRECT) {
      const p = plan(id);
      expect(p.some((d) => d.kind === "receptor"), id).toBe(false);
      const m = p.find((d) => d.kind === "messenger");
      if (PUMP.includes(id) || CHANNEL.includes(id)) expect(m, id).toBeUndefined();
      else expect(m, id).toBeTruthy();
      if (m?.kind === "messenger") {
        const name = MEDS.find((x) => x.id === id)!.name;
        expect(m.messenger.toLowerCase()).not.toContain(name.toLowerCase());
        expect(JSON.stringify(m)).not.toContain(`(${name.toLowerCase()})`);
      }
    }
  });

  it("draws no receptor at all for medicines that act inside the cell, on a channel or on an enzyme", () => {
    for (const id of NONE) {
      const p = plan(id);
      expect(p.some((d) => d.kind === "receptor" || d.kind === "messenger"), id).toBe(false);
      expect(p.some((d) => d.kind === "note"), id).toBe(true);
    }
  });

  it("draws each fact once: a pump blocker gets the synapse, with both pumps when it blocks two", () => {
    for (const id of PUMP) {
      const p = plan(id);
      expect(p.filter((d) => d.kind === "synapse").length, id).toBe(1);
      expect(p.some((d) => d.kind === "receptor" || d.kind === "messenger" || d.kind === "figure"), id).toBe(false);
    }
    const also = (id: string) => {
      const d = plan(id).find((x) => x.kind === "synapse");
      return d?.kind === "synapse" ? d.also : undefined;
    };
    expect(also("venlafaxine")).toBe("serotonin");
    expect(also("methylphenidate")).toBe("noradrenaline");
    expect(also("sertraline")).toBeUndefined();
    expect(also("atomoxetine")).toBeUndefined();
  });

  it("never draws a channel (GABA-A, NMDA) as a receptor cup", () => {
    for (const med of MEDS) for (const d of plan(med.id)) if (d.kind === "receptor" || d.kind === "messenger") expect(d.receptor, med.id).not.toMatch(/^(GABA-A|NMDA)$/);
  });

  it("draws blood levels in real days with the medicine's own half-life and doses", () => {
    const half = (id: string) => plan(id).find((d) => d.kind === "halfLife");
    expect(half("lithium")).toMatchObject({ h: 24, every: 24 });
    expect(half("fluoxetine")).toMatchObject({ h: 216, every: 24 });
    expect(half("disulfiram")).toBeUndefined();
    for (const med of MEDS) {
      const d = half(med.id);
      if (d?.kind === "halfLife") expect(d.h && d.every, med.id).toBeTruthy();
    }
  });

  it("keeps the body drawing for special routes, and one line for ordinary tablets", () => {
    const j = (id: string) => plan(id).find((d) => d.kind === "journey");
    expect(j("sertraline")).toHaveProperty("line");
    expect(j("buprenorphine")).not.toHaveProperty("line");
    expect(j("buprenorphine")).toMatchObject({ routes: ["sublingual", "depot"] });
    for (const med of MEDS) {
      const d = j(med.id);
      if (d?.kind === "journey" && d.routes.some((r) => r !== "oral" && r !== "iv")) expect(d.line, med.id).toBeUndefined();
      if (d?.kind === "journey") expect(lostNotes({ routes: d.routes, notes: d.notes ?? {} }), med.id).toEqual([]);
    }
  });

  it("names a medicine on a receptor only with an action that medicine really has there", () => {
    for (const med of MEDS) {
      const mech = MECHANISMS[med.id];
      if (!mech) continue;
      for (const d of plan(med.id)) {
        if (d.kind !== "receptor") continue;
        expect(mech.receptor.messenger, med.id).toBeUndefined();
        // The pick must match one of the medicine's own target rows.
        const word = d.pick === "Full agonist" ? /agonist/i : d.pick === "Partial agonist" ? /partial agonist/i : /antagonist|block/i;
        expect(mech.targets.some((t) => word.test(t.action)), `${med.id} ${d.pick}`).toBe(true);
      }
    }
  });

  it("shows aripiprazole as a D2 partial agonist in every picture, never as a blocker", () => {
    const p = plan("aripiprazole");
    const r = p.find((d) => d.kind === "receptor");
    expect(r?.kind === "receptor" && r.pick).toBe("Partial agonist");
    const path = p.find((d) => d.kind === "pathways");
    expect(path?.kind === "pathways" && path.partial).toBe(true);
    expect(path?.kind === "pathways" && path.atypical).toBe(false);
    for (const id of ["haloperidol", "risperidone", "olanzapine"]) {
      const q = plan(id).find((d) => d.kind === "pathways");
      expect(q?.kind === "pathways" && q.partial, id).toBe(false);
    }
  });

  it("the prescription game never pairs a medicine's name with an action it does not have", () => {
    for (const d of DRUGS) {
      const mech = MECHANISMS[d.id];
      expect(d.target.line).not.toMatch(/\bPress\b/);
      // Benzodiazepines and zolpidem do bind GABA-A, at their own place on it.
      if (/GABA-A/.test(mech.receptor.name) && d.id !== "valproate") expect(d.target.line).toMatch(/binds the GABA-A receptor at its own side site/);
      else if (mech.receptor.messenger) expect(d.target.line.startsWith(`${d.name} does not bind`), d.id).toBe(true);
    }
  });
});
