/* Copied from src/lib/models/synapse-drugs.ts by scripts/models/build-app-page.mjs. Change it there. */
/** Medicines at a synapse, named for the messenger the synapse uses. Shared by lessons, medicine pages and the app. */
import type { SynapseDrug, SynapseStep } from "./states";

const isMono = (tx: string) => /serotonin|dopamine|noradrenaline|norepinephrine|monoamine/i.test(tx);
export const hasMao = isMono;

/** What blocks this messenger's own pump. An SSRI does so only for serotonin. Acetylcholine is split in the gap, not pumped back. */
export function pumpBlocker(tx: string): { name: string; text: string } | null {
  if (/serotonin/i.test(tx)) return { name: "SSRI, such as sertraline", text: "It blocks the serotonin pump, so serotonin stays in the gap longer and keeps acting on receptors." };
  if (/dopamine/i.test(tx)) return { name: "Methylphenidate or cocaine", text: "It blocks the dopamine pump, so dopamine stays in the gap longer and keeps acting on receptors." };
  if (/noradrenaline|norepinephrine/i.test(tx)) return { name: "Atomoxetine", text: "It blocks the noradrenaline pump, so noradrenaline stays in the gap longer and keeps acting on receptors." };
  if (/gaba/i.test(tx)) return { name: "Tiagabine", text: "It blocks the GABA pump, so GABA stays in the gap longer and keeps calming the next cell." };
  return null;
}

export type SynapseChoice = { id: SynapseDrug; name: string; text: string; /** What happens to the message. */ answer: "up" | "down" };
export function synapseDrugs(tx: string): SynapseChoice[] {
  const pump = pumpBlocker(tx);
  const out: SynapseChoice[] = [];
  if (pump) out.push({ id: "ssri", ...pump, answer: "up" });
  if (isMono(tx)) out.push({ id: "maoi", name: "MAOI, such as phenelzine", text: `It blocks the MAO enzyme, so less ${tx} is broken down. More is packed into vesicles, and each later signal releases more.`, answer: "up" });
  if (/dopamine|noradrenaline|norepinephrine/i.test(tx)) out.push({ id: "amph", name: "Amphetamine", text: `It enters through the pump, makes ${tx} leak out of the vesicles and turns the pump round. ${tx.charAt(0).toUpperCase() + tx.slice(1)} pours into the gap even without a signal.`, answer: "up" });
  if (/serotonin/i.test(tx)) out.push({ id: "amph", name: "MDMA", text: "It enters through the pump, makes serotonin leak out of the vesicles and turns the pump round. Serotonin pours into the gap even without a signal.", answer: "up" });
  out.push({ id: "antag", name: /dopamine/i.test(tx) ? "Haloperidol (blocks D2 receptors)" : "Receptor blocker", text: `It sits in the receptors without switching them on. The ${tx} is released but finds its place taken.`, answer: "down" });
  if (/acetylcholine/i.test(tx)) out.push({ id: "botox", name: "Botulinum toxin", text: "It cuts the proteins the vesicles need to open. Calcium still enters, but nothing is released. This is why it relaxes muscles.", answer: "down" });
  return out;
}

/* ---- one signal, step by step */

export const SYNAPSE_STEPS: { id: SynapseStep; name: string; text: (tx: string) => string }[] = [
  { id: "signal", name: "Signal arrives", text: (tx) => `An electrical signal runs down to the nerve ending. The ${tx} waits there, packed in tiny bubbles called vesicles.` },
  { id: "calcium", name: "Calcium enters", text: () => "The signal opens calcium channels. Calcium flows in. This is the trigger for release." },
  { id: "release", name: "Release", text: (tx) => `Calcium makes the vesicles open into the gap (the synapse) and spill their ${tx}.` },
  { id: "bind", name: "Binding", text: (tx) => `The ${tx} drifts across and fits into receptors on the next cell, like a key in a lock. The next cell gets the message.` },
  { id: "reuptake", name: "Clearing up", text: (tx) => (/acetylcholine/i.test(tx) ? "An enzyme in the gap (acetylcholinesterase) splits the acetylcholine, and the ending takes the pieces back. The message ends." : `The ${tx} lets go. Pumps pull most of it back into the ending, and the message ends.`) },
  { id: "breakdown", name: "Reuse", text: (tx) => (hasMao(tx) ? `Inside, the MAO enzyme breaks some ${tx} down. The rest is packed into vesicles again.` : `The ${tx} is packed into vesicles again, ready for the next signal.`) },
];

/** How much of the message the next cell is getting. */
export function messageOf(step: SynapseStep, drug: SynapseDrug): number {
  const k = SYNAPSE_STEPS.findIndex((s) => s.id === step);
  if (drug === "botox" || drug === "antag") return 0;
  if (drug === "amph") return k >= 3 ? 1 : k >= 1 ? 0.6 : 0;
  if (k === 3) return 1;
  return drug === "ssri" && k > 3 ? 0.9 : 0;
}

/* ---- an antidepressant over weeks */

export const WEEKS_DRUG: Record<"ssri" | "snri" | "maoi", { name: string; drug: SynapseDrug; does: string; more: string; tx2?: string }> = {
  ssri: { name: "an SSRI", drug: "ssri", does: "It blocks the serotonin pump.", more: "serotonin" },
  snri: { name: "an SNRI", drug: "ssri", does: "It blocks two pumps, the serotonin one and the noradrenaline one.", more: "serotonin and noradrenaline", tx2: "noradrenaline" },
  maoi: { name: "an MAOI", drug: "maoi", does: "It blocks the MAO enzyme inside the ending, so less is broken down and more is released each time.", more: "serotonin, noradrenaline and dopamine" },
};
export const WEEKS = ["First hours", "First weeks", "Weeks later"];
export const weeksGap = (on: boolean, time: number) => ({ gap: on ? (time === 0 ? 0.36 : 0.66) : 0.2, receptors: on && time === 2 ? 5 : 7 });
export function weeksText(m: (typeof WEEKS_DRUG)["ssri"] | null, on: boolean, time: number): string {
  if (!on || !m) return "Serotonin is released into the gap. Some reaches the receptors, and the pump takes the rest back.";
  if (time === 0) return `${m.does} Within hours a little more ${m.more} sits in the gap. But sensors on the sending cell (autoreceptors) notice it and make the cell fire less, so the gain is small. Side effects such as nausea can appear already. Mood has not changed yet.`;
  if (time === 1) return `The sensors slowly become less sensitive. The sending cell fires normally again, and now the level of ${m.more} really rises. Side effects often ease.`;
  return "The next cell adapts and connections between cells grow stronger. Mood usually lifts over these weeks, so the medicine needs time before anyone judges it.";
}
