/**
 * Tests only. The same widget map as `widget-map.tsx`, with plain imports, so
 * tests that draw every widget at once get the real component straight away
 * instead of a placeholder. Never import this from app code.
 * Use: vi.mock("@/components/study/widget-map", () => import("@/components/study/widget-map-eager"));
 */
import type * as React from "react";
import type { WidgetKind } from "@/lib/study/types";
import * as visuals from "./visuals";
import { BrainMap } from "./brain-map";
import { Neuron } from "./neuron-widget";
import { Pathways } from "./pathways-widget";
import { Receptor } from "./receptor-widget";
import { Release, Synapse } from "./synapse-widget";
import * as a1 from "./animations";
import * as a2 from "./animations2";
import * as a3 from "./animations3";
import * as a4 from "./animations4";
import { NervousSystem } from "./scenes/nervous-system";
import { BrainExplorer } from "./scenes/brain-explorer";
import { ActionPotential } from "./scenes/action-potential";
import { SynapseScene } from "./scenes/synapse-scene";
import { Genogram } from "./scenes/genogram";
import { HpaLoop } from "./scenes/hpa-loop";
import { BrainSlicer } from "./scenes/brain-slicer";
import { AmesRoom } from "./scenes/ames-room";
import { Figure } from "./figures/figure";

type Loose = React.ComponentType<{ d: never }>;
const L = (c: unknown) => c as Loose;

export function placeholderRem(): number {
  return 0;
}

export const HEAVY_WIDGETS: Partial<Record<WidgetKind, Loose>> = {
  flow: L(visuals.Flow), curve: L(visuals.Curve), layers: L(visuals.Layers), brainmap: L(BrainMap),
  journey: L(a1.Journey), neuron: L(Neuron), pathways: L(Pathways), receptor: L(Receptor),
  conditioning: L(a2.Conditioning), memoryflow: L(a2.MemoryFlow), stress: L(a2.StressResponse), timeline: L(a2.Timeline), compare: L(a2.Compare),
  attention: L(a3.Attention), dissonance: L(a3.Dissonance), conservation: L(a3.Conservation), experiment: L(a3.Experiment), illusion: L(a3.Illusion),
  release: L(Release), synapse: L(Synapse), thoughtrecord: L(a4.ThoughtRecord), hypnogram: L(a4.Hypnogram), strange: L(a4.Strange),
  nervoussystem: L(NervousSystem), brainexplorer: L(BrainExplorer), actionpotential: L(ActionPotential), synapse3d: L(SynapseScene),
  genogram: L(Genogram), hpaloop: L(HpaLoop), brainslicer: L(BrainSlicer), amesroom: L(AmesRoom), figure: L(Figure),
};
