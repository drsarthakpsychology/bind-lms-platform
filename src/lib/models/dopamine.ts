/** The four dopamine paths and what different medicines do to each. One list for lessons, medicine pages and the app. */
export type PathId = "mesolimbic" | "mesocortical" | "nigrostriatal" | "tuberoinfundibular";
export type DopamineDrug = "none" | "d2" | "d2-2a" | "partial" | "stimulant" | "muscarinic";

export const PATH_END: Record<PathId, string> = { mesolimbic: "nucleus accumbens", mesocortical: "prefrontal cortex", nigrostriatal: "striatum", tuberoinfundibular: "pituitary" };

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
