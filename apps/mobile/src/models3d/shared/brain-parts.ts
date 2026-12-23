/* Copied from src/lib/models/brain-parts.ts by scripts/models/build-app-page.mjs. Change it there. */
import type { RegionId } from "./brain-info";

/**
 * Names, and what goes wrong when a part is hurt, for every part of the 3D
 * brain. One list for the lesson brain maps, the medicine pages and the app.
 */
export const BRAIN_PART: Partial<Record<RegionId, { name: string; hurt: string }>> = {
  frontal: { name: "Frontal lobe", hurt: "Personality and judgement change more than intelligence: impulsive, poor at planning, or flat and without drive." },
  prefrontal: { name: "Prefrontal cortex", hurt: "Planning, self-control and holding a goal in mind get worse. The person may act on impulse or lose drive." },
  motor: { name: "Motor cortex", hurt: "Weakness or paralysis on the opposite side of the body." },
  sensory: { name: "Somatosensory cortex", hurt: "The opposite side of the body feels numb, or the person cannot tell what an object is by touch." },
  parietal: { name: "Parietal lobe", hurt: "Damage on the right often makes a person ignore the left side of space. Damage on the left can upset reading, writing, maths and telling left from right." },
  occipital: { name: "Occipital lobe", hurt: "Part of the view goes missing in both eyes, on the side opposite the damage. Damage on both sides can cause blindness with healthy eyes." },
  temporal: { name: "Temporal lobe", hurt: "Trouble understanding sounds and words, recognising faces or things, or storing new memories." },
  broca: { name: "Broca's area", hurt: "Broca's aphasia: speech is slow, effortful and broken, but understanding is fairly good." },
  wernicke: { name: "Wernicke's area", hurt: "Wernicke's aphasia: speech flows easily but makes little sense, and understanding is poor." },
  cingulate: { name: "Cingulate cortex", hurt: "Damage at the front can take away drive: the person speaks and moves very little." },
  insula: { name: "Insula", hurt: "Awareness of the body's inner signals, such as taste, pain and disgust, can change." },
  cerebellum: { name: "Cerebellum", hurt: "Movement becomes clumsy and shaky on the same side of the body, with a wide, unsteady walk and slurred speech." },
  brainstem: { name: "Brainstem", hurt: "It can be fatal, or cause coma or locked-in syndrome, because breathing, heart rate and waking are run from here." },
  thalamus: { name: "Thalamus", hurt: "Numbness on the opposite side of the body, sometimes with burning pain. Damage near the middle can cause severe memory loss." },
  hypothalamus: { name: "Hypothalamus", hurt: "Hunger, thirst, temperature, sleep and hormones go out of balance." },
  amygdala: { name: "Amygdala", hurt: "Damage on both sides takes away fear and the ability to read fear in faces." },
  hippocampus: { name: "Hippocampus", hurt: "Damage on both sides stops new lasting memories. Old memories and skills mostly stay." },
  "basal-ganglia": { name: "Basal ganglia", hurt: "Movements become too slow and stiff (Parkinson's disease) or jerky and unwanted (Huntington's disease)." },
  accumbens: { name: "Nucleus accumbens", hurt: "The pull of rewards changes: wanting and motivation can fade." },
  "corpus-callosum": { name: "Corpus callosum", hurt: "The two halves can no longer share what they know (split brain)." },
  pituitary: { name: "Pituitary gland", hurt: "Too much or too little of the hormones that drive other glands, such as the thyroid and adrenals." },
  pineal: { name: "Pineal gland", hurt: "Less melatonin at night, which can upset sleep timing." },
  ventricles: { name: "Ventricles", hurt: "If the fluid cannot drain, they swell and press on the brain (hydrocephalus)." },
};

/** The parts a lesson's brain map can name, in the order they are numbered when the lesson does not say. */
export const LESSON_PARTS: RegionId[] = ["frontal", "prefrontal", "motor", "sensory", "parietal", "occipital", "temporal", "broca", "wernicke", "cerebellum", "brainstem", "corpus-callosum", "thalamus", "hypothalamus", "basal-ganglia", "amygdala", "hippocampus", "cingulate", "insula", "accumbens", "pituitary", "pineal", "ventricles"];
/** Parts hidden under the surface: the outside turns to glass for them. */
const DEEP = new Set<string>(["thalamus", "hypothalamus", "amygdala", "hippocampus", "basal-ganglia", "accumbens", "insula", "pituitary", "pineal", "ventricles", "corpus-callosum"]);
export const isDeep = (id: string) => DEEP.has(id);
/** The view that shows a part best. */
export const bestView = (id: string | null): "side" | "inside" | "middle" => (id === "corpus-callosum" || id === "cingulate" ? "middle" : id && isDeep(id) ? "inside" : "side");
export const partsInPlay = (d: { focus?: string[]; notes?: Record<string, string> }): RegionId[] => (d.focus?.length ? d.focus : LESSON_PARTS.filter((id) => d.notes?.[id])).filter((id): id is RegionId => (LESSON_PARTS as string[]).includes(id));
export const partName = (id: string) => BRAIN_PART[id as RegionId]?.name ?? id;
