/**
 * The words that stand under the medicine and study drawings, without a look, so today's app and the new one
 * say exactly the same. Moved here unchanged from the drawings themselves.
 */

/** What the medicine does at the synapse. */
export type SynapseAction = "reuptake" | "gaba" | "calcium" | "enzyme" | "nmda" | "glutamate";
export type SynapseSide = "without" | "with";
/** Plain words for each picture, without and with the medicine. */
export const SAY: Record<SynapseAction, Record<SynapseSide, string>> = {
  reuptake: {
    without: "The nerve ending releases its messenger into the gap. Some reaches the receptors on the next cell; the pump soon pulls the rest back in to be reused.",
    with: "The medicine blocks the pump, so the messenger stays in the gap longer and keeps reaching the receptors on the next cell.",
  },
  gaba: {
    without: "GABA is released and opens the GABA-A receptor, a channel that lets chloride into the next cell. Chloride makes that cell less likely to fire.",
    with: "The medicine sits at the benzodiazepine site, a separate spot on the same receptor. Each GABA signal now opens the channel more, so more chloride flows in and the cell is calmer.",
  },
  calcium: {
    without: "When a signal arrives, calcium channels open and calcium rushes into the nerve ending. Calcium makes the vesicles release their glutamate.",
    with: "The medicine binds the alpha-2-delta part of the calcium channel. Less calcium enters an over-active ending, so less glutamate is released.",
  },
  enzyme: {
    without: "Acetylcholine is released into the gap. An enzyme, acetylcholinesterase, quickly splits it, so each message is short.",
    with: "The medicine slows the enzyme, so acetylcholine lasts longer in the gap and a weak signal gets through better.",
  },
  nmda: {
    without: "Too much glutamate holds the NMDA channel open for too long, and calcium floods the next cell. Over time this harms nerve cells.",
    with: "The medicine slips into the NMDA channel only while it is held open too long, and leaves quickly. Normal signals still pass; the flood is cut.",
  },
  glutamate: {
    without: "After long heavy drinking stops, the glutamate system is turned up: too much excitement, with discomfort and craving.",
    with: "The medicine is thought to calm this over-excited glutamate system. Exactly how is unclear.",
  },
};

/** Two pumps blocked at once (serotonin and noradrenaline, or dopamine and noradrenaline). */
export const SAY_TWO: Record<SynapseSide, string> = {
  without: "Two messengers are shown together here; in the brain each has its own nerve endings. Each has its own pump, which soon pulls it back in to be reused.",
  with: "The medicine blocks both pumps, so both messengers stay in the gap longer and keep reaching their receptors.",
};

export type DoseShape = "window" | "targets" | "ceiling";
export const SAY_DOSE: Record<DoseShape, string> = {
  window: "Benefit and harm sit close together on the same scale of blood level, so the level is measured, not guessed. Check the target with the prescriber and the local lab.",
  targets: "Each target has its own dose-response curve: a low dose already reaches the sleep targets; mood needs a higher dose.",
  ceiling: "A full agonist keeps adding effect as the dose rises. A partial agonist levels off: a ceiling.",
};

/** One night, stage by stage, with its minutes. */
export const SLEEP: { stage: "W" | "REM" | "N1" | "N2" | "N3"; mins: number }[] = [
  { stage: "W", mins: 10 }, { stage: "N1", mins: 10 }, { stage: "N2", mins: 25 }, { stage: "N3", mins: 40 }, { stage: "N2", mins: 10 }, { stage: "REM", mins: 10 },
  { stage: "N2", mins: 25 }, { stage: "N3", mins: 30 }, { stage: "N2", mins: 15 }, { stage: "REM", mins: 20 },
  { stage: "N2", mins: 40 }, { stage: "N3", mins: 10 }, { stage: "N2", mins: 20 }, { stage: "REM", mins: 30 },
  { stage: "N2", mins: 45 }, { stage: "REM", mins: 40 }, { stage: "N1", mins: 10 }, { stage: "W", mins: 10 },
];
export const STAGE_TEXT = {
  W: "Awake. Eyes open or just closed, fast mixed brain waves.",
  N1: "Stage N1: the doorway into sleep, a few minutes of drifting. Easy to wake; the sudden 'falling' jerk happens here.",
  N2: "Stage N2: light but real sleep, about half the night. Sleep spindles and K-complexes appear on the EEG; memories start to be filed.",
  N3: "Stage N3: deep, slow-wave sleep. Hardest to wake from; growth hormone is released and the body repairs. Most of it comes in the first half of the night. Sleepwalking and night terrors start here.",
  REM: "REM sleep: the brain is busy and vivid dreams happen, but the muscles are paralysed. REM periods get longer towards morning. Most antidepressants reduce REM; in depression REM comes early.",
} as const;

/** The nervous system, one step at a time. */
export const NERVOUS_STEPS: { id: string; name: string; on: string[]; flow: [string, string][]; text: string }[] = [
  { id: "split", name: "Two parts", on: ["ns", "cns", "pns"], flow: [["ns", "cns"], ["ns", "pns"]], text: "The central nervous system (brain and spinal cord) decides; the peripheral nervous system (all the nerves outside) carries messages in and out." },
  { id: "signal", name: "A signal's route", on: ["cns", "somatic"], flow: [["pns", "somatic"]], text: "Touch a hot pan: sensory nerves carry the message to the spinal cord, which can pull your hand away (a reflex) before the brain has even felt the pain." },
  { id: "somatic", name: "Somatic", on: ["somatic"], flow: [["pns", "somatic"]], text: "The somatic system moves the muscles you control on purpose and carries what you feel from skin, muscles and joints." },
  { id: "auto", name: "Autonomic", on: ["auto"], flow: [["pns", "auto"]], text: "The autonomic system runs the body without asking you: heart, breathing, gut, sweat, pupils." },
  { id: "symp", name: "Fight or flight", on: ["symp"], flow: [["auto", "symp"]], text: "Sympathetic: speeds the heart, widens the airways and pupils, slows digestion. The body of panic is this system firing without a real danger." },
  { id: "para", name: "Rest and digest", on: ["para"], flow: [["auto", "para"]], text: "Parasympathetic: slows the heart and restarts digestion. Slow breathing out switches it on, which is why breathing exercises calm anxiety." },
];

/** Spikes during one held push, for a push from 0 to 100. Nothing below 50. Same rule as the website. */
export const spikesFor = (push: number) => (push < 50 ? 0 : Math.round(1 + ((push - 50) / 50) * 7));

/** What one held push did. Null: nothing was pushed yet. */
export function neuronWords(n: number | null, myelin: boolean): string {
  if (n === null) return "Choose how strong the push is, then hold it.";
  return n
    ? `**${n === 1 ? "1 spike" : `${n} spikes`}.** Every spike is the same size. A stronger push gives more spikes, not bigger ones. ${myelin ? "With myelin each spike jumps from gap to gap, many times faster." : "Without myelin each spike creeps along. This is part of what goes wrong in multiple sclerosis."}`
    : "**No spike.** The push stayed under the firing line, so nothing travels and nothing is released.";
}
