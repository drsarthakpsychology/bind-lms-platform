import * as React from "react";
import { View } from "react-native";

import type { BrainSlicerData, PathwaysData } from "@/api/contract";
import { Button } from "@/ds/button";
import { Chips } from "@/ds/parts";
import { Slider } from "@/ds/slider";
import { T } from "@/ds/text";
import { haptic } from "@/lib/haptics";
import { Model3D } from "@/models3d/model";
import type { RegionId } from "@/models3d/shared/brain-info";
import { DOPAMINE_3D } from "@/models3d/shared/brain-paths";
import { DA_PATHS, DOPAMINE_DRUGS, pathsLook, pathwaySay, type DopamineDrug, type PathId } from "@/models3d/shared/dopamine";
import type { BrainLook } from "@/models3d/shared/states";
import { CURRENT_3D, HEAD_3D, PADS_3D, SPOTS, SPOT_IDS, type Placement, type Spot } from "@/models3d/shared/stimulation";
import { space } from "@/theme";
import { StepText } from "./engine";
import { WidgetFrame } from "./frame";
import { PLANES, PathwaysArt, SlicerArt, TREAT } from "./scenes";

/** The dopamine paths and the slicer on the shared 3D brain, with the website's words. */

export function PathwaysWidget({ d }: { d: PathwaysData }) {
  const [drug, setDrug] = React.useState<DopamineDrug>(d.start ?? "none");
  const [pick, setPick] = React.useState<PathId>("mesolimbic");
  const [guess, setGuess] = React.useState<PathId | null>(null);
  const sel = DA_PATHS.find((p) => p.id === pick)!;
  // a medicine page opens on its own medicine; a lesson asks first
  const ask = !d.start && guess === null;
  const names = DA_PATHS.map((p) => ({ id: p.id as PathId, name: p.name }));
  return (
    <WidgetFrame label="Dopamine pathways" title={d.title ?? "The four dopamine pathways"} caption={d.caption} testID="w-pathways">
      <Model3D kind="brain" state={pathsLook(pick, drug, DOPAMINE_3D)} onPick={(id) => DA_PATHS.some((p) => p.id === id) && setPick(id as PathId)} label={`A see-through brain, front to the left, with the four dopamine paths; ${sel.name} picked`} flat={<PathwaysArt pick={pick} block={drug === "stimulant" || drug === "muscarinic" ? "none" : drug} name={sel.name} />} />
      <Chips label="Pathway" options={names} value={pick} onChange={setPick} />
      <StepText text={`**${sel.name}:** ${sel.role}.${drug === "none" ? "" : ` ${pathwaySay(pick, drug)}`}`} k={`${pick}-${drug}`} />
      {ask ? (
        <View style={{ gap: space[2] }}>
          <T v="bodyStrong">Haloperidol blocks D2 in all four paths. Which path gives stiffness and tremor?</T>
          <Chips label="Your guess" options={names} value={"" as PathId} onChange={(v) => (setGuess(v), setDrug("d2"), setPick("nigrostriatal"))} />
        </View>
      ) : (
        <>
          {guess ? <T v="bodyStrong">{`${guess === "nigrostriatal" ? "Yes, nigrostriatal." : "Not quite: it is the nigrostriatal path."} It ends in the striatum, which runs smooth movement.`}</T> : null}
          <T v="bodyStrong">Medicine</T>
          <Chips label="Medicine" options={DOPAMINE_DRUGS} value={drug} onChange={setDrug} />
        </>
      )}
    </WidgetFrame>
  );
}

type Mode = "slice" | "tms" | "ect";
type Plane = "axial" | "coronal" | "sagittal";
const RANGE: Record<Plane, { min: number; max: number; lo: string; hi: string; start: number }> = {
  axial: { min: -1.2, max: 1, lo: "bottom", hi: "top", start: 0 },
  coronal: { min: -1.4, max: 1.45, lo: "back", hi: "front", start: 0.1 },
  sagittal: { min: -1, max: 1, lo: "right side", hi: "left side", start: 0.1 },
};
const ALL: RegionId[] = ["frontal", "motor", "parietal", "occipital", "temporal", "broca", "wernicke", "cerebellum", "brainstem", "thalamus", "hypothalamus", "amygdala", "hippocampus", "basal-ganglia", "corpus-callosum"];

export function BrainSlicerWidget({ d }: { d: BrainSlicerData }) {
  const [mode, setMode] = React.useState<Mode>(d.start ?? "slice");
  const [plane, setPlane] = React.useState<Plane>("coronal");
  const [at, setAt] = React.useState(RANGE.coronal.start);
  const [spot, setSpot] = React.useState<Spot>("prefrontal");
  const [pulse, setPulse] = React.useState(0);
  const [place, setPlace] = React.useState<Placement>("bt");
  const r = RANGE[plane];
  const look: BrainLook =
    mode === "slice"
      ? { focus: ALL, pick: null, view: "corner", cut: { plane, at } }
      : mode === "tms"
        ? { focus: SPOT_IDS as RegionId[], pick: spot, view: "head", ownColor: true, name: SPOTS[spot].name, head: { ...HEAD_3D, coil: SPOTS[spot].at, pulse } }
        : { focus: ["hippocampus"], pick: null, view: "head", clear: true, head: { ...HEAD_3D, pads: PADS_3D[place] }, tracts: [{ id: "current", pts: CURRENT_3D[place], color: "#c4271b", on: true, flow: 1, name: "main current path" }] };
  const words = (id: string) => [...PLANES, ...TREAT].find((x) => x.id === id);
  const now = words(mode === "slice" ? plane : mode);
  return (
    <WidgetFrame label="Slice and treat the brain" title={d.title} caption={d.caption} testID="w-brainslicer">
      <Chips label="Show" options={[{ id: "slice" as Mode, name: "Slices" }, { id: "tms" as Mode, name: "rTMS coil" }, { id: "ect" as Mode, name: "ECT electrodes" }]} value={mode} onChange={setMode} />
      <Model3D kind="brain" state={look} onPick={(id) => mode === "tms" && id in SPOTS && setSpot(id as Spot)} label={now?.name ?? "The brain"} flat={<SlicerArt id={mode === "slice" ? plane : mode} name={now?.name ?? ""} />} />
      {mode === "slice" ? (
        <>
          <Chips label="Slice" options={[{ id: "axial" as Plane, name: "Axial" }, { id: "coronal" as Plane, name: "Coronal" }, { id: "sagittal" as Plane, name: "Sagittal" }]} value={plane} onChange={(p) => (setPlane(p), setAt(RANGE[p].start))} />
          <Slider value={Math.round(((at - r.min) / (r.max - r.min)) * 50)} min={0} max={50} onChange={(v) => setAt(Math.round((r.min + (v / 50) * (r.max - r.min)) * 100) / 100)} label={`Slice position, ${r.lo} to ${r.hi}`} format={(v) => `${v * 2} percent of the way from ${r.lo} to ${r.hi}`} />
        </>
      ) : mode === "tms" ? (
        <>
          <T v="bodyStrong">Where do you rest the coil?</T>
          <Chips label="Place of the coil" options={SPOT_IDS.map((id) => ({ id, name: SPOTS[id].name }))} value={spot} onChange={setSpot} />
          <Button label="Fire a train of pulses" onPress={() => (haptic.select(), setPulse((n) => n + 1))} testID="tms-fire" />
          <StepText text={`**${SPOTS[spot].name}:** ${SPOTS[spot].text}`} k={spot} />
        </>
      ) : (
        <Chips label="Electrodes" options={[{ id: "bt" as Placement, name: "Bitemporal" }, { id: "bf" as Placement, name: "Bifrontal" }, { id: "rul" as Placement, name: "Right unilateral" }]} value={place} onChange={setPlace} />
      )}
      {now ? <StepText text={`**${now.name}:** ${now.text}`} k={now.id} /> : null}
    </WidgetFrame>
  );
}
