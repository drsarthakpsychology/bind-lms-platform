/* Copied from src/lib/models/receptors.ts by scripts/models/build-app-page.mjs. Change it there. */
/**
 * What each receptor really is, and what a student can put on it. One list
 * for the lessons, the medicine pages and the app, so a channel is never
 * drawn as an ordinary receptor and a benzodiazepine is never called a full
 * agonist.
 */
import type { ReceptorBuild, ReceptorState } from "./states";

export type ReceptorType = "coupled" | "gaba" | "nmda" | "nicotinic" | "5ht3";

export function receptorType(name: string): ReceptorType {
  const n = name.toLowerCase();
  if (/gaba[\s-]*a\b|benzodiazepine/.test(n)) return "gaba";
  if (/nmda/.test(n)) return "nmda";
  if (/nicotinic/.test(n)) return "nicotinic";
  if (/5-?ht3/.test(n)) return "5ht3";
  return "coupled";
}
export const BUILD: Record<ReceptorType, ReceptorBuild> = { coupled: "coupled", gaba: "pentamer", nicotinic: "pentamer", "5ht3": "pentamer", nmda: "tetramer" };

/** Targets that are not receptors at all: pumps, enzymes, glands. No receptor picture fits them. */
export const isReceptor = (name: string) => !/channel|enzyme|gland|cycle|aldh|\bsert\b|\bdat\b|\bnet\b|delta/i.test(name);

/** "D2" reads as a name only with the word receptor after it; notes in brackets stay out of the title. */
export const receptorTitle = (name: string) => { const n = name.replace(/\s*\(.*\)\s*/, " ").trim(); return `What binds to the ${n}${/receptor|site/i.test(n) ? "" : " receptor"}?`; };

export type LigandId = "none" | "full" | "partial" | "antagonist" | "inverse";

/** The body's own messenger, and well-known medicines of each kind, for the buttons. */
const KNOWN: [RegExp, { messenger: string } & Partial<Record<Exclude<LigandId, "none">, string>>][] = [
  [/^d[1-5]\b|dopamine/i, { messenger: "dopamine", partial: "aripiprazole", antagonist: "haloperidol" }],
  [/5-?ht2a/i, { messenger: "serotonin", inverse: "pimavanserin" }],
  [/5-?ht1a/i, { messenger: "serotonin", partial: "buspirone" }],
  [/5-?ht/i, { messenger: "serotonin" }],
  [/opioid/i, { messenger: "endorphin", full: "morphine", partial: "buprenorphine", antagonist: "naloxone" }],
  [/histamine|^h1/i, { messenger: "histamine", inverse: "cetirizine" }],
  [/muscarinic|^m[1-5]\b/i, { messenger: "acetylcholine", antagonist: "trihexyphenidyl" }],
  [/alpha-?2/i, { messenger: "noradrenaline", full: "clonidine", antagonist: "yohimbine" }],
  [/alpha-?1/i, { messenger: "noradrenaline", antagonist: "prazosin" }],
  [/beta/i, { messenger: "adrenaline", antagonist: "propranolol" }],
  [/mt1|melatonin/i, { messenger: "melatonin", full: "ramelteon" }],
  [/nicotinic/i, { messenger: "acetylcholine", full: "nicotine", partial: "varenicline" }],
];
export const known = (receptor: string) => KNOWN.find(([re]) => re.test(receptor))?.[1] ?? { messenger: "natural messenger" };

/** How strongly an ordinary receptor is on. `level`: how much of the body's own messenger is around. */
export function signalOf(l: LigandId, level: "low" | "high"): number {
  if (l === "none") return level === "high" ? 0.9 : 0.3;
  return { full: 1, partial: 0.5, antagonist: 0.15, inverse: 0.03 }[l];
}

export function ligandText(l: LigandId, level: "low" | "high", messenger: string, drug?: string): string {
  const d = drug ? drug.charAt(0).toUpperCase() + drug.slice(1) : null;
  switch (l) {
    case "none":
      return level === "high" ? `Plenty of ${messenger} is around, so the receptor is switched on most of the time.` : `Little ${messenger} is around, so the signal is weak. Many receptors also give a small background signal on their own.`;
    case "full":
      if (d && drug!.toLowerCase() === messenger.toLowerCase()) return `${d} is the body's own messenger here. It fits and switches the receptor fully on.`;
      return `${d ?? "A full agonist"} fits and switches the receptor fully on, as strongly as ${messenger} can.`;
    case "partial":
      return level === "high" ? `${d ?? "A partial agonist"} takes the place of ${messenger} but switches the receptor only partly on. With plenty of ${messenger} around, the signal goes down.` : `${d ?? "A partial agonist"} switches the receptor partly on. With little ${messenger} around, the signal goes up.`;
    case "antagonist":
      return `${d ?? "An antagonist"} sits in the place without switching anything on. ${level === "high" ? `The ${messenger} finds the place taken, so the signal falls to background.` : `There is little ${messenger} to keep out, so not much changes.`}`;
    case "inverse":
      return `${d ?? "An inverse agonist"} holds the receptor in its off shape. The signal falls below even the background level.`;
  }
}

/* ------------------------------------------------------------------ GABA-A */

export type GabaSite = "none" | "benzo" | "flumazenil" | "inverse" | "barb";
export const GABA_SITE: { id: GabaSite; name: string }[] = [
  { id: "none", name: "Nothing" },
  { id: "benzo", name: "Benzodiazepine" },
  { id: "flumazenil", name: "Flumazenil" },
  { id: "inverse", name: "Inverse agonist" },
  { id: "barb", name: "Barbiturate" },
];
export function gabaState(gaba: boolean, site: GabaSite): { state: ReceptorState; text: string } {
  const open = { none: gaba ? 0.5 : 0.02, benzo: gaba ? 0.85 : 0.02, flumazenil: gaba ? 0.5 : 0.02, inverse: gaba ? 0.22 : 0.02, barb: gaba ? 1 : 0.4 }[site];
  const look = { none: null, benzo: { look: "booster", name: "benzodiazepine" }, flumazenil: { look: "blocker", name: "flumazenil" }, inverse: { look: "inverse", name: "inverse agonist" }, barb: { look: "barbiturate", name: "barbiturate" } } as const;
  const text = {
    none: gaba ? "GABA sits in its two places and the pore opens now and then. Chloride flows in, and the cell is less likely to fire." : "No GABA: the pore stays shut.",
    benzo: gaba ? "The benzodiazepine sits in a place of its own and makes GABA open the pore more often. It is a booster (a positive modulator), not a full agonist: GABA still does the opening." : "The benzodiazepine is in its place, but without GABA the pore stays shut. That limit is one reason a benzodiazepine alone is less deadly in overdose than a barbiturate.",
    flumazenil: gaba ? "Flumazenil fills the benzodiazepine's place and does nothing itself. GABA works as usual, but a benzodiazepine can no longer get in. This is how it reverses one." : "Flumazenil fills the benzodiazepine's place and does nothing itself.",
    inverse: gaba ? "It sits in the benzodiazepine's place and pushes the other way: GABA now opens the pore less. This can cause anxiety and fits." : "Without GABA the pore is shut anyway.",
    barb: gaba ? "The barbiturate holds the pore open for longer each time. A large dose can stop breathing." : "At high doses a barbiturate opens the pore even without GABA. There is no built-in limit, which is why overdose is so dangerous.",
  }[site];
  return { text, state: { build: "pentamer", ligand: gaba ? "full" : "none", ligandName: "GABA", signal: open, second: look[site], ion: "chloride" } };
}

/* -------------------------------------------------------------------- NMDA */

export type NmdaDrug = "none" | "ketamine" | "memantine";
export function nmdaState(glutamate: boolean, excited: boolean, drug: NmdaDrug): { state: ReceptorState; text: string } {
  const open = glutamate && excited;
  const blocked = open && drug !== "none";
  const text = blocked
    ? drug === "ketamine"
      ? "Ketamine slips into the open pore and gets stuck there. Calcium stops flowing, although glutamate is still in place."
      : "Memantine slips into the open pore and blocks it, but leaves quickly. The long, harmful flood is cut, while short normal signals still get through."
    : open
      ? "Both conditions are met: glutamate is in place and the cell is already excited, so the magnesium has left. Calcium flows in and can strengthen the connection. This is how a synapse learns."
      : glutamate
        ? "Glutamate is in place, but magnesium still stops up the pore. The cell must already be excited to push it out."
        : excited
          ? "The magnesium has left, but without glutamate the pore stays shut."
          : "At rest: no glutamate, and magnesium stops up the pore.";
  return {
    text: !open && drug !== "none" ? `${text} ${drug === "ketamine" ? "Ketamine" : "Memantine"} can only get in while the pore is open.` : text,
    state: { build: "tetramer", ligand: glutamate ? "full" : "none", ligandName: "glutamate and glycine", signal: open && !blocked ? 1 : 0.02, plug: blocked ? { look: "drug", name: drug } : excited ? null : { look: "magnesium", name: "magnesium" }, ion: "calcium" },
  };
}
