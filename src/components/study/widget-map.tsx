"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { WidgetKind } from "@/lib/study/types";

/**
 * The heavy widgets (diagrams, animations, 3D scenes, figures), one on-demand
 * entry per kind. A section that uses none of them downloads none of this
 * code. Each entry shows a placeholder that holds the widget's usual height,
 * so the page does not jump when the code arrives. The placeholder is still:
 * nothing moves, so Reduce Motion needs no special case here.
 *
 * Widget props are loose on purpose: `Widget` in `widgets.tsx` has already
 * matched the kind to its data shape.
 */

type Loose = React.ComponentType<{ d: never }>;

/** Rough resting height of each kind, in rem (small screen). */
const HEIGHT_REM: Partial<Record<WidgetKind, number>> & { default: number } = {
  default: 18,
  flow: 16,
  curve: 20,
  layers: 20,
  brainmap: 34,
  journey: 20,
  neuron: 34,
  pathways: 40,
  receptor: 42,
  conditioning: 22,
  memoryflow: 20,
  stress: 22,
  timeline: 18,
  compare: 20,
  attention: 20,
  dissonance: 20,
  conservation: 20,
  experiment: 20,
  release: 40,
  synapse: 32,
  thoughtrecord: 24,
  hypnogram: 18,
  strange: 20,
  illusion: 20,
  nervoussystem: 26,
  brainexplorer: 26,
  actionpotential: 26,
  synapse3d: 26,
  genogram: 22,
  hpaloop: 24,
  brainslicer: 26,
  amesroom: 26,
  figure: 20,
};

export function placeholderRem(kind: WidgetKind): number {
  return HEIGHT_REM[kind] ?? HEIGHT_REM.default;
}

function Placeholder({ kind }: { kind: WidgetKind }) {
  return (
    <div
      data-widget-placeholder={kind}
      role="status"
      className="rounded-2xl border-2 border-dashed border-foreground/30 bg-card"
      style={{ minHeight: `${placeholderRem(kind)}rem` }}
    >
      <span className="sr-only">Loading</span>
    </div>
  );
}

const loadingFor = (kind: WidgetKind) =>
  function WidgetLoading() {
    return <Placeholder kind={kind} />;
  };

export const HEAVY_WIDGETS: Partial<Record<WidgetKind, Loose>> = {
  flow: dynamic(() => import("./visuals").then((m) => m.Flow), { loading: loadingFor("flow") }) as unknown as Loose,
  curve: dynamic(() => import("./visuals").then((m) => m.Curve), { loading: loadingFor("curve") }) as unknown as Loose,
  layers: dynamic(() => import("./visuals").then((m) => m.Layers), { loading: loadingFor("layers") }) as unknown as Loose,
  brainmap: dynamic(() => import("./brain-map").then((m) => m.BrainMap), { loading: loadingFor("brainmap") }) as unknown as Loose,
  journey: dynamic(() => import("./animations").then((m) => m.Journey), { loading: loadingFor("journey") }) as unknown as Loose,
  neuron: dynamic(() => import("./neuron-widget").then((m) => m.Neuron), { loading: loadingFor("neuron") }) as unknown as Loose,
  pathways: dynamic(() => import("./pathways-widget").then((m) => m.Pathways), { loading: loadingFor("pathways") }) as unknown as Loose,
  receptor: dynamic(() => import("./receptor-widget").then((m) => m.Receptor), { loading: loadingFor("receptor") }) as unknown as Loose,
  conditioning: dynamic(() => import("./animations2").then((m) => m.Conditioning), { loading: loadingFor("conditioning") }) as unknown as Loose,
  memoryflow: dynamic(() => import("./animations2").then((m) => m.MemoryFlow), { loading: loadingFor("memoryflow") }) as unknown as Loose,
  stress: dynamic(() => import("./animations2").then((m) => m.StressResponse), { loading: loadingFor("stress") }) as unknown as Loose,
  timeline: dynamic(() => import("./animations2").then((m) => m.Timeline), { loading: loadingFor("timeline") }) as unknown as Loose,
  compare: dynamic(() => import("./animations2").then((m) => m.Compare), { loading: loadingFor("compare") }) as unknown as Loose,
  attention: dynamic(() => import("./animations3").then((m) => m.Attention), { loading: loadingFor("attention") }) as unknown as Loose,
  dissonance: dynamic(() => import("./animations3").then((m) => m.Dissonance), { loading: loadingFor("dissonance") }) as unknown as Loose,
  conservation: dynamic(() => import("./animations3").then((m) => m.Conservation), { loading: loadingFor("conservation") }) as unknown as Loose,
  experiment: dynamic(() => import("./animations3").then((m) => m.Experiment), { loading: loadingFor("experiment") }) as unknown as Loose,
  illusion: dynamic(() => import("./animations3").then((m) => m.Illusion), { loading: loadingFor("illusion") }) as unknown as Loose,
  release: dynamic(() => import("./synapse-widget").then((m) => m.Release), { loading: loadingFor("release") }) as unknown as Loose,
  synapse: dynamic(() => import("./synapse-widget").then((m) => m.Synapse), { loading: loadingFor("synapse") }) as unknown as Loose,
  thoughtrecord: dynamic(() => import("./animations4").then((m) => m.ThoughtRecord), { loading: loadingFor("thoughtrecord") }) as unknown as Loose,
  hypnogram: dynamic(() => import("./animations4").then((m) => m.Hypnogram), { loading: loadingFor("hypnogram") }) as unknown as Loose,
  strange: dynamic(() => import("./animations4").then((m) => m.Strange), { loading: loadingFor("strange") }) as unknown as Loose,
  nervoussystem: dynamic(() => import("./scenes/nervous-system").then((m) => m.NervousSystem), { loading: loadingFor("nervoussystem") }) as unknown as Loose,
  brainexplorer: dynamic(() => import("./scenes/brain-explorer").then((m) => m.BrainExplorer), { loading: loadingFor("brainexplorer") }) as unknown as Loose,
  actionpotential: dynamic(() => import("./scenes/action-potential").then((m) => m.ActionPotential), { loading: loadingFor("actionpotential") }) as unknown as Loose,
  synapse3d: dynamic(() => import("./scenes/synapse-scene").then((m) => m.SynapseScene), { loading: loadingFor("synapse3d") }) as unknown as Loose,
  genogram: dynamic(() => import("./scenes/genogram").then((m) => m.Genogram), { loading: loadingFor("genogram") }) as unknown as Loose,
  hpaloop: dynamic(() => import("./scenes/hpa-loop").then((m) => m.HpaLoop), { loading: loadingFor("hpaloop") }) as unknown as Loose,
  brainslicer: dynamic(() => import("./scenes/brain-slicer").then((m) => m.BrainSlicer), { loading: loadingFor("brainslicer") }) as unknown as Loose,
  amesroom: dynamic(() => import("./scenes/ames-room").then((m) => m.AmesRoom), { loading: loadingFor("amesroom") }) as unknown as Loose,
  figure: dynamic(() => import("./figures/figure").then((m) => m.Figure), { loading: loadingFor("figure") }) as unknown as Loose,
};
