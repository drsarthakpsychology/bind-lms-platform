/* Copied from src/components/models3d/core/states.ts by scripts/models/build-app-page.mjs. Change it there. */
/**
 * What a page can ask of each 3D model, in plain types. No three.js, so page
 * shells, the shared word lists and the app all use these.
 */
import type { BrainViewId, RegionId } from "./brain-info";

export type Vec = [number, number, number];
export type View = { id: string; name: string; pos: Vec; target?: Vec };

/* ----- brain */
export type BrainLook = {
  /** Parts in play: tinted, numbered and tappable. */
  focus: RegionId[];
  pick: RegionId | null;
  view: BrainViewId;
  /** The picked part keeps its own colour and glows a little, instead of turning blue. */
  ownColor?: boolean;
  hurt?: boolean;
  /** Any part may be tapped, not only those in play. */
  tapAll?: boolean;
  /** Always see-through (pathways). */
  clear?: boolean;
  marks?: boolean;
  /** The picked part's name, written on the model. */
  name?: string;
  /** Tracts drawn inside the brain, with something flowing along them. */
  tracts?: Tract[];
  /** A signal making its trip once, and the paths it has already lit. */
  trip?: { key: string; pts: Vec[]; ms: number; color: string } | null;
  trail?: { pts: Vec[]; color: string }[];
  /** Cuts the solid brain: keeps what lies below, behind or to the right of `at`. */
  cut?: { plane: "axial" | "coronal" | "sagittal"; at: number };
  /** Shows the eyes and the nerves behind them. */
  eyes?: boolean;
  /** A clear head round the brain, with things resting on it. */
  head?: { c: Vec; r: Vec; coil?: Vec; pads?: Vec[]; pulse?: number };
};

/** `flow`: 1 normal, less when a medicine lowers it. `bar`: the colour of a bar across the tract, where it is blocked. */
export type Tract = { id: string; pts: Vec[]; color: string; on: boolean; flow: number; bar?: string; /** Where it ends. */ name?: string; /** Where it starts. */ start?: string };

/* ----- neuron */
export type NeuronPart = "dendrites" | "soma" | "hillock" | "axon" | "myelin" | "node" | "endings";
export type NeuronState = {
  myelin: boolean;
  /** Goes up by one each time the student fires it. */
  shot: number;
  /** How many signals one push gives, and the pause between them in ms. Each one is the same size. */
  count?: number;
  gap?: number;
  /** The push was too small: a blip that dies out near the cell body. */
  weak?: boolean;
  pick?: NeuronPart | null;
  names?: boolean;
  view?: "whole" | "body" | "endings";
  /** A page with its own running neuron hands over where the signal is, frame by frame. */
  drive?: () => { fs: number[]; push: number; release: number };
  active?: boolean;
};

/* ----- synapse */
export type SynapseStep = "rest" | "signal" | "calcium" | "release" | "bind" | "reuptake" | "breakdown";
export type SynapseDrug = "none" | "ssri" | "maoi" | "amph" | "botox" | "antag";
export type SynapseState = {
  step: SynapseStep;
  drug: SynapseDrug;
  /** Goes up when the same step should play again. */
  run?: number;
  /** A steady picture instead of a step: how full the gap is (0 to 1) and how many receptors are on the next cell. */
  steady?: { gap: number; receptors: number };
  tx?: string;
  /** This messenger is broken down by MAO inside the ending. */
  mao?: boolean;
  /** A second messenger with its own pump (an SNRI blocks both). */
  tx2?: string;
  names?: boolean;
  view?: "whole" | "gap";
};

/* ----- receptor */
export type Ligand = "none" | "full" | "partial" | "antagonist" | "inverse";
export type ReceptorBuild = "coupled" | "pentamer" | "tetramer";
export type SecondLook = "booster" | "blocker" | "inverse" | "barbiturate";
export type ReceptorState = {
  build: ReceptorBuild;
  /** What sits in the main site, and its name on the picture. */
  ligand: Ligand;
  ligandName?: string;
  /** 0 to 1, how strongly it is switched on (a channel: how much it is open). */
  signal: number;
  /** What sits in a site of its own beside the main one. */
  second?: { look: SecondLook; name: string } | null;
  /** What stops up the pore. */
  plug?: { look: "magnesium" | "drug"; name: string } | null;
  /** How much of the body's own messenger is around, 0 to 1. */
  crowd?: number;
  /** What flows through a channel. */
  ion?: string;
  names?: boolean;
  view?: "side" | "top";
};
