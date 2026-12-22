/** Medicines at a synapse, named for the messenger the synapse uses. Shared by lessons, medicine pages and the app. */
import type { SynapseDrug } from "@/components/models3d/core/synapse-model";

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
  out.push({ id: "antag", name: /dopamine/i.test(tx) ? "Haloperidol (blocks D2 receptors)" : "Receptor blocker", text: `It sits in the receptors without switching them on. The ${tx} is released but finds its place taken.`, answer: "down" });
  if (/acetylcholine/i.test(tx)) out.push({ id: "botox", name: "Botulinum toxin", text: "It cuts the proteins the vesicles need to open. Calcium still enters, but nothing is released. This is why it relaxes muscles.", answer: "down" });
  return out;
}
