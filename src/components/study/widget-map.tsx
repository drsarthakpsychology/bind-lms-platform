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
  brainmap: 22,
  journey: 20,
  neuron: 22,
  pathways: 22,
  receptor: 22,
  conditioning: 22,
  memoryflow: 20,
  stress: 22,
  timeline: 18,
  compare: 20,
  attention: 20,
  dissonance: 20,
  conservation: 20,
  experiment: 20,
  release: 20,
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
      aria-busy="true"
      aria-hidden
      className="rounded-2xl border-2 border-dashed border-foreground/30 bg-card"
      style={{ minHeight: `${placeholderRem(kind)}rem` }}
    />
  );
}

function entry(kind: WidgetKind, load: () => Promise<Loose>): Loose {
  return dynamic(load, { loading: () => <Placeholder kind={kind} /> }) as unknown as Loose;
}

const pick = <M,>(p: Promise<M>, name: keyof M) => p.then((m) => m[name] as unknown as Loose);

export const HEAVY_WIDGETS: Partial<Record<WidgetKind, Loose>> = {
  flow: entry("flow", () => pick(import("./visuals"), "Flow")),
  curve: entry("curve", () => pick(import("./visuals"), "Curve")),
  layers: entry("layers", () => pick(import("./visuals"), "Layers")),
  brainmap: entry("brainmap", () => pick(import("./visuals"), "BrainMap")),
  journey: entry("journey", () => pick(import("./animations"), "Journey")),
  neuron: entry("neuron", () => pick(import("./animations"), "Neuron")),
  pathways: entry("pathways", () => pick(import("./animations"), "Pathways")),
  receptor: entry("receptor", () => pick(import("./animations"), "Receptor")),
  conditioning: entry("conditioning", () => pick(import("./animations2"), "Conditioning")),
  memoryflow: entry("memoryflow", () => pick(import("./animations2"), "MemoryFlow")),
  stress: entry("stress", () => pick(import("./animations2"), "StressResponse")),
  timeline: entry("timeline", () => pick(import("./animations2"), "Timeline")),
  compare: entry("compare", () => pick(import("./animations2"), "Compare")),
  attention: entry("attention", () => pick(import("./animations3"), "Attention")),
  dissonance: entry("dissonance", () => pick(import("./animations3"), "Dissonance")),
  conservation: entry("conservation", () => pick(import("./animations3"), "Conservation")),
  experiment: entry("experiment", () => pick(import("./animations3"), "Experiment")),
  illusion: entry("illusion", () => pick(import("./animations3"), "Illusion")),
  release: entry("release", () => pick(import("./animations4"), "Release")),
  thoughtrecord: entry("thoughtrecord", () => pick(import("./animations4"), "ThoughtRecord")),
  hypnogram: entry("hypnogram", () => pick(import("./animations4"), "Hypnogram")),
  strange: entry("strange", () => pick(import("./animations4"), "Strange")),
  nervoussystem: entry("nervoussystem", () => pick(import("./scenes/nervous-system"), "NervousSystem")),
  brainexplorer: entry("brainexplorer", () => pick(import("./scenes/brain-explorer"), "BrainExplorer")),
  actionpotential: entry("actionpotential", () => pick(import("./scenes/action-potential"), "ActionPotential")),
  synapse3d: entry("synapse3d", () => pick(import("./scenes/synapse-scene"), "SynapseScene")),
  genogram: entry("genogram", () => pick(import("./scenes/genogram"), "Genogram")),
  hpaloop: entry("hpaloop", () => pick(import("./scenes/hpa-loop"), "HpaLoop")),
  brainslicer: entry("brainslicer", () => pick(import("./scenes/brain-slicer"), "BrainSlicer")),
  amesroom: entry("amesroom", () => pick(import("./scenes/ames-room"), "AmesRoom")),
  figure: entry("figure", () => pick(import("./figures/figure"), "Figure")),
};
