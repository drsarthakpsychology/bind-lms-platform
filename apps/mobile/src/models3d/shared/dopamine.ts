/* Copied from src/lib/models/dopamine.ts by scripts/models/build-app-page.mjs. Change it there. */
/** The four dopamine paths and what different medicines do to each. One list for lessons, medicine pages and the app. */
import type { BrainLook, Vec } from "./states";

export type PathId = "mesolimbic" | "mesocortical" | "nigrostriatal" | "tuberoinfundibular";
export type DopamineDrug = "none" | "d2" | "d2-2a" | "partial" | "stimulant" | "muscarinic";

export const PATH_END: Record<PathId, string> = { mesolimbic: "nucleus accumbens", mesocortical: "prefrontal cortex", nigrostriatal: "striatum", tuberoinfundibular: "pituitary" };

/** Where each path's cells sit. */
export const PATH_START: Record<PathId, string> = { mesolimbic: "ventral tegmental area", mesocortical: "ventral tegmental area", nigrostriatal: "substantia nigra", tuberoinfundibular: "hypothalamus" };

export const DOPAMINE_DRUGS: { id: DopamineDrug; name: string }[] = [
  { id: "none", name: "No medicine" },
  { id: "d2", name: "D2 blocker (haloperidol)" },
  { id: "d2-2a", name: "D2 and 5-HT2A blocker (risperidone, olanzapine)" },
  { id: "partial", name: "Partial agonist (aripiprazole)" },
  { id: "stimulant", name: "Stimulant (amphetamine)" },
  { id: "muscarinic", name: "Xanomeline with trospium" },
];

/** How much dopamine message gets through, 1 = usual. */
export function dopamineFlow(path: PathId, drug: DopamineDrug): number {
  switch (drug) {
    case "none": return 1;
    case "d2": return 0.2;
    case "d2-2a": return path === "mesolimbic" ? 0.2 : 0.6;
    case "partial": return 0.55;
    case "stimulant": return 1.7;
    case "muscarinic": return path === "mesolimbic" ? 0.45 : 1;
  }
}

export const DOPAMINE_SAY: Record<PathId, Record<Exclude<DopamineDrug, "none" | "d2" | "d2-2a" | "partial">, string>> = {
  mesolimbic: { stimulant: "More dopamine: more drive and reward. High or repeated doses can bring on hallucinations and delusions.", muscarinic: "It calms the dopamine cells through acetylcholine receptors, without blocking D2: hallucinations and delusions ease." },
  mesocortical: { stimulant: "More dopamine and noradrenaline here sharpen attention. This is part of how stimulants help in ADHD.", muscarinic: "D2 is not blocked here, so thinking and drive are not dulled by it." },
  nigrostriatal: { stimulant: "More movement: fidgeting, tics or repeated movements can appear.", muscarinic: "D2 is not blocked here, so stiffness and tremor are uncommon." },
  tuberoinfundibular: { stimulant: "Prolactin stays low.", muscarinic: "D2 is not blocked here, so prolactin does not usually rise." },
};

export const DA_PATHS = [
  { id: "mesolimbic", name: "Mesolimbic", role: "reward and motivation; too active in psychosis", blocked: "Hallucinations and delusions ease. This is the effect you want.", rescued: "Still blocked enough: hallucinations and delusions stay controlled.", partial: "Where dopamine is too high, the partial agonist takes its place and gives a smaller signal: hallucinations and delusions ease." },
  { id: "mesocortical", name: "Mesocortical", role: "thinking, planning and drive; thought to be too quiet when drive and thinking are poor", blocked: "Can worsen low drive, flat mood and slowed thinking.", rescued: "One explanation: blocking serotonin 2A lets a little more dopamine through here, so drive and mood suffer less.", partial: "Where dopamine is low, the partial agonist keeps some signal going, so drive is less likely to worsen." },
  { id: "nigrostriatal", name: "Nigrostriatal", role: "smooth movement", blocked: "Movement side effects: stiffness, tremor, restlessness (akathisia), and later tardive dyskinesia.", rescued: "Less blocked in practice: fewer movement side effects.", partial: "Partly switched on, not blocked: stiffness is uncommon, but restlessness (akathisia) is common." },
  { id: "tuberoinfundibular", name: "Tuberoinfundibular", role: "dopamine here keeps prolactin low", blocked: "Prolactin rises: breast changes, missed periods, sexual problems.", rescued: "Prolactin usually rises less, but risperidone is an exception and raises it a lot.", partial: "Enough signal stays to keep prolactin low; prolactin often falls." },
] as const;

export function pathwaySay(path: PathId, drug: DopamineDrug): string {
  const p = DA_PATHS.find((x) => x.id === path)!;
  if (drug === "none") return "Dopamine flows as usual.";
  if (drug === "d2") return p.blocked;
  if (drug === "d2-2a") return p.rescued;
  if (drug === "partial") return p.partial;
  return DOPAMINE_SAY[path][drug];
}

/** The four paths inside the clear brain: the picked one thick and blue, a bar where a medicine lowers the message. */
export function pathsLook(pick: PathId, drug: DopamineDrug, at: Record<PathId, Vec[]>): BrainLook {
  return {
    focus: ["accumbens", "basal-ganglia", "vta", "nigra", "hypothalamus", "pituitary"],
    pick: null,
    view: "paths",
    clear: true,
    tracts: DA_PATHS.map((p) => {
      const flow = dopamineFlow(p.id, drug);
      const on = p.id === pick;
      return { id: p.id, pts: at[p.id], on, color: on ? "#2a37e8" : "#55618f", flow, bar: flow < 0.3 ? "#c4271b" : flow < 0.9 ? "#e39a2f" : undefined, name: on ? PATH_END[p.id] : undefined, start: on ? PATH_START[p.id] : undefined };
    }),
  };
}
