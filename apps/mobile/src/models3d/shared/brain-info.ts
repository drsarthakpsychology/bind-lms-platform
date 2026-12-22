/* Copied from src/components/models3d/core/brain-info.ts by scripts/models/build-app-page.mjs. Change it there. */
/** Names, colours and views of the 3D brain. No three.js here: page shells import it freely. */
import type { View } from "./states";

/** Parts as pages name them (the ids authors use in `brainmap` data, and a few more). */
export type RegionId =
  | "frontal" | "prefrontal" | "motor" | "sensory" | "parietal" | "occipital" | "temporal" | "broca" | "wernicke" | "cingulate" | "insula"
  | "cerebellum" | "brainstem" | "midbrain" | "pons" | "medulla" | "thalamus" | "hypothalamus" | "amygdala" | "hippocampus" | "basal-ganglia" | "accumbens" | "vta" | "nigra"
  | "corpus-callosum" | "pituitary" | "pineal" | "ventricles";

/** Parts hidden inside: the outside turns to glass to show them. */
const INSIDE = new Set<RegionId>(["thalamus", "hypothalamus", "amygdala", "hippocampus", "basal-ganglia", "accumbens", "vta", "nigra", "corpus-callosum", "pituitary", "pineal", "ventricles", "insula"]);
export const isInside = (id: RegionId) => INSIDE.has(id);

export type BrainViewId = "side" | "middle" | "inside" | "top" | "below" | "front" | "back" | "cut" | "corner" | "head" | "paths";
export const BRAIN_VIEWS: Record<BrainViewId, View & { say: string }> = {
  side: { id: "side", name: "Side", pos: [-0.9, 0.55, 6.1], target: [0, -0.06, 0], say: "The left side. The front of the brain points left." },
  middle: { id: "middle", name: "Cut in half", pos: [-0.25, 0.3, 6.2], target: [0, -0.06, 0], say: "The left half is taken away, so you see the inner face of the right half. The front points left." },
  inside: { id: "inside", name: "See inside", pos: [-2.9, 1.35, 5.3], target: [0, -0.1, 0], say: "The outside is clear, so the deep parts show. The front points left." },
  top: { id: "top", name: "Top", pos: [0, 6.3, 0.35], target: [0, 0, 0], say: "From above. The front points left." },
  below: { id: "below", name: "Below", pos: [0, -6.2, 0.9], target: [0, 0, 0], say: "From below. The front points left." },
  front: { id: "front", name: "Front", pos: [-6.3, 0.35, 0.5], target: [0, 0, 0], say: "From the front, as if you faced the person." },
  cut: { id: "cut", name: "Front cut", pos: [-5.0, 0.8, 1.6], target: [0, -0.12, 0], say: "The front half is cut away from ear to ear, so you look at the slice from the front." },
  corner: { id: "corner", name: "Corner", pos: [-3.5, 2.7, 5.0], target: [0, -0.1, 0], say: "Seen from the front left, a little above." },
  head: { id: "head", name: "Head", pos: [-4.4, 2.7, 4.6], target: [0, 0.02, 0], say: "The head seen from the front left, a little above." },
  paths: { id: "paths", name: "Paths", pos: [-2.3, 0.75, 3.7], target: [-0.52, -0.1, 0.1], say: "Close to the middle of the brain. The front points left." },
  back: { id: "back", name: "Back", pos: [6.3, 0.35, 0.5], target: [0, 0, 0], say: "From the back." },
};

/** The view that shows each part best. */
export const BEST_VIEW: Record<RegionId, BrainViewId> = {
  frontal: "side", prefrontal: "side", motor: "side", sensory: "side", parietal: "side", occipital: "side", temporal: "side", broca: "side", wernicke: "side", cerebellum: "side", brainstem: "side", pons: "side", medulla: "side",
  cingulate: "middle", "corpus-callosum": "middle", midbrain: "middle",
  insula: "inside", thalamus: "inside", hypothalamus: "inside", amygdala: "inside", hippocampus: "inside", "basal-ganglia": "inside", accumbens: "inside", vta: "inside", nigra: "inside", pituitary: "inside", pineal: "inside", ventricles: "inside",
};

/** One colour per part, the same on every page. */
export const REGION_COLOR: Record<RegionId, string> = {
  frontal: "#f2a48f", prefrontal: "#f2a48f", motor: "#f2cf63", sensory: "#8fcf9a", parietal: "#a9d08c", occipital: "#94bdf0", temporal: "#c3a4e6", broca: "#e8745c", wernicke: "#8f78d8", cingulate: "#f0b27a", insula: "#e59ac0",
  cerebellum: "#e6b47e", brainstem: "#c8ab8b", midbrain: "#d9b56f", pons: "#c79a7a", medulla: "#b9a58f", thalamus: "#5fc2b8", hypothalamus: "#f2994a", amygdala: "#e2566c", hippocampus: "#5b9be0", "basal-ganglia": "#93c451", accumbens: "#d2609f", vta: "#7a4fc0", nigra: "#3b3436",
  "corpus-callosum": "#e9d9a8", pituitary: "#e88a3c", pineal: "#b66fd0", ventricles: "#8fc3ec",
};
