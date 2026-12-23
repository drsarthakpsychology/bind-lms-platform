import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { copyOf, COPIES } from "../../../scripts/models/build-app-page.mjs";
import { BRAIN_PART } from "@/lib/models/brain-parts";
import { BUILD, gabaState, isReceptor, nmdaState, receptorType, signalOf } from "@/lib/models/receptors";
import { synapseDrugs } from "@/lib/models/synapse-drugs";
import { DOPAMINE_3D, PATHS_3D } from "@/components/study/scenes/brain-paths";
import { REGIONS } from "@/components/study/scenes/brain-explorer-data";
import { gunzip, readBrain } from "./core/brain-file";
import { BrainModel, REGION_PIECES, loadBrain, type BrainData } from "./core/brain-model";
import { scan } from "./core/scan";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "../../..");
const file = (n: string) => new Uint8Array(fs.readFileSync(path.join(root, "public/models", n)));
const light = (): Promise<BrainData> => loadBrain(true, async () => file("brain-light-1.bin").buffer);

/** Lowest and highest corner of some pieces on one side. */
function box(d: BrainData, ids: string[], side = "L") {
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of d.pieces) if (ids.includes(p.id) && (p.side === side || p.side === "mid")) for (const i of p.geo.index) for (let k = 0; k < 3; k++) {
    const v = p.geo.position[i * 3 + k];
    lo[k] = Math.min(lo[k], v);
    hi[k] = Math.max(hi[k], v);
  }
  return { lo, hi, mid: lo.map((v, k) => (v + hi[k]) / 2) };
}

describe("the 3D brain", () => {
  it("both files read back, with every mesh a closed solid", async () => {
    for (const n of ["brain-full-1.bin", "brain-light-1.bin"]) {
      for (const m of readBrain(await gunzip(file(n)))) for (const p of m.parts) {
        const edges = new Map<string, number>();
        for (let t = 0; t < p.index.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
          const i = p.index[t + a], j = p.index[t + b];
          expect(Math.max(i, j)).toBeLessThan(m.shade.length);
          const k = i < j ? `${i},${j}` : `${j},${i}`;
          edges.set(k, (edges.get(k) ?? 0) + 1);
        }
        expect([...edges.values()].filter((v) => v === 1).length, `${n} ${p.id}`).toBe(0);
      }
    }
  }, 60_000);

  it("parts sit where anatomy puts them (front = -x, up = +y, left = +z)", async () => {
    const d = await light();
    const m = (ids: string[]) => box(d, ids).mid;
    expect(m(["sfg", "mfg"])[0]).toBeLessThan(m(["precentral"])[0]);
    expect(m(["precentral"])[0]).toBeLessThan(m(["postcentral"])[0]);
    expect(m(["postcentral"])[0]).toBeLessThan(m(["occipital"])[0]);
    expect(m(["mtg"])[1]).toBeLessThan(m(["supramarginal"])[1]);
    expect(m(["amygdala"])[0]).toBeLessThan(m(["hippocampus"])[0]); // the amygdala is just in front of the hippocampus
    expect(m(["hypothalamus"])[1]).toBeLessThan(m(["thalamus"])[1]);
    expect(m(["cerebellum"])[0]).toBeGreaterThan(m(["pons"])[0]);
    expect(m(["putamen"])[2]).toBeGreaterThan(m(["thalamus"])[2]);
    expect(m(["pituitary"])[1]).toBeLessThan(m(["hypothalamus"])[1]);
    // a real brain is about 17 cm long: the amygdala is well under a tenth of that
    const whole = box(d, d.pieces.map((p) => p.id).filter((x) => x !== "eye" && x !== "optic"));
    const amy = box(d, ["amygdala"]);
    expect((amy.hi[0] - amy.lo[0]) / (whole.hi[0] - whole.lo[0])).toBeLessThan(0.13);
  });

  it("knows every part that lessons can name, and every path ends inside the head", async () => {
    for (const r of REGIONS) expect(REGION_PIECES[r.id], r.id).toBeDefined();
    for (const id of Object.keys(BRAIN_PART)) expect(REGION_PIECES[id as keyof typeof REGION_PIECES], id).toBeDefined();
    for (const r of REGIONS) for (const l of [...r.act, ...r.hurtAct]) expect(PATHS_3D[l.path], l.path).toBeDefined();
    const d = await light();
    const near = (p: number[], ids: string[]) => { const b = box(d, ids); return p.every((v, k) => v > b.lo[k] - 0.12 && v < b.hi[k] + 0.12); };
    expect(near(DOPAMINE_3D.nigrostriatal.at(-1)!, ["putamen", "caudate"])).toBe(true);
    expect(near(DOPAMINE_3D.mesocortical.at(-1)!, ["sfg", "mfg", "orbital"])).toBe(true);
    expect(near(DOPAMINE_3D.tuberoinfundibular.at(-1)!, ["pituitary"])).toBe(true);
    expect(near(DOPAMINE_3D.mesolimbic[0], ["midbrain"])).toBe(true);
    expect(BrainModel).toBeDefined();
  });

  it("a slice through the middle names the parts it cuts", async () => {
    const d = await light();
    const s = scan(d, "coronal", 0.05, 160, false, { s: [-1.7, 1.7], t: [-1.85, 1.6] }, { c: [0, -0.02, 0], r: [1.92, 1.5, 1.52] });
    for (const id of ["thalamus", "hippocampus", "temporal", "ventricle", "brainstem"]) expect([...s.counts.keys()]).toContain(id);
    expect([...s.counts.keys()]).not.toContain("occipital");
  });
});

describe("receptors and medicines", () => {
  it("channels are never drawn as ordinary receptors", () => {
    expect(BUILD[receptorType("GABA-A (benzodiazepine site)")]).toBe("pentamer");
    expect(BUILD[receptorType("NMDA (glutamate)")]).toBe("tetramer");
    expect(BUILD[receptorType("nicotinic alpha-4 beta-2")]).toBe("pentamer");
    expect(BUILD[receptorType("5-HT3")]).toBe("pentamer");
    for (const r of ["D2", "5-HT2A", "mu opioid", "histamine H1", "alpha-2 adrenergic", "muscarinic M1"]) expect(receptorType(r)).toBe("coupled");
    expect(["DAT", "SERT (platelets)", "hERG K+ channel", "ALDH"].some(isReceptor)).toBe(false);
  });
  it("a benzodiazepine needs GABA; a barbiturate at high dose does not", () => {
    expect(gabaState(false, "benzo").state.signal).toBeLessThan(0.05);
    expect(gabaState(true, "benzo").state.signal).toBeGreaterThan(gabaState(true, "none").state.signal);
    expect(gabaState(false, "barb").state.signal).toBeGreaterThan(0.2);
    expect(gabaState(true, "inverse").state.signal).toBeLessThan(gabaState(true, "none").state.signal);
  });
  it("NMDA needs both glutamate and an excited cell", () => {
    expect([[false, false], [true, false], [false, true], [true, true]].map(([g, e]) => nmdaState(g, e, "none").state.signal > 0.5)).toEqual([false, false, false, true]);
    expect(nmdaState(true, true, "memantine").state.signal).toBeLessThan(0.1);
  });
  it("a partial agonist lifts a low signal and lowers a high one", () => {
    expect(signalOf("partial", "low")).toBeGreaterThan(signalOf("none", "low"));
    expect(signalOf("partial", "high")).toBeLessThan(signalOf("none", "high"));
  });
  it("offers an SSRI only at serotonin synapses, and MAO only for monoamines", () => {
    const names = (tx: string) => synapseDrugs(tx).map((x) => x.name).join(" | ");
    expect(names("serotonin")).toMatch(/SSRI/);
    expect(names("dopamine")).not.toMatch(/SSRI/);
    expect(names("glutamate")).not.toMatch(/MAOI|SSRI/);
    expect(names("acetylcholine")).toMatch(/Botulinum/);
  });
});

describe("the app's copies", () => {
  it("match the website's files (run node scripts/models/build-app-page.mjs)", () => {
    for (const [to, from] of Object.entries(COPIES)) expect(fs.readFileSync(path.join(root, "apps/mobile/src/models3d/shared", to), "utf8"), to).toBe(copyOf(from));
  });
});
