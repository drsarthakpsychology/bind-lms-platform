import type { WidgetKind } from "@/lib/study/types";

/**
 * Study widget kinds drawn with the hand-drawn sketch kit (src/components/sketch).
 * The label test checks every diagram of these kinds; see
 * DIAGRAM_INVENTORY_2026_11.md (git history) for what each widget is and why
 * the others keep their own look.
 * brainmap, receptor, pathways, neuron, synapse and release are 3D models with
 * still pictures of the same models (src/components/models3d).
 */
export const SKETCHED: readonly WidgetKind[] = ["flow", "layers", "curve", "journey", "conditioning", "memoryflow", "stress", "hypnogram", "strange", "attention", "dissonance", "conservation", "compare", "synapse3d", "actionpotential", "hpaloop", "nervoussystem", "brainexplorer", "genogram", "brainslicer", "amesroom"];
