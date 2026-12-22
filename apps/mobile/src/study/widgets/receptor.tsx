import * as React from "react";
import { Image, View } from "react-native";

import type { ReceptorData } from "@/api/contract";
import { Chips } from "@/ds/parts";
import { T } from "@/ds/text";
import { Model3D } from "@/models3d/model";
import { GABA_SITE, gabaState, known, ligandText, nmdaState, receptorType, signalOf, type GabaSite, type LigandId, type NmdaDrug } from "@/models3d/shared/receptors";
import type { ReceptorState } from "@/models3d/shared/states";
import { ReceptorArt } from "@/sketch/receptor-art";
import { space, useTheme } from "@/theme";
import { StepText } from "./engine";
import { WidgetFrame } from "./frame";

/**
 * One receptor in the cell membrane, the same rules and words as the website
 * (src/components/study/receptor-widget.tsx). GABA-A and NMDA are channels,
 * so each has its own picture and its own choices.
 */

const STILL = {
  "gaba-open": require("../../../assets/models/still-gaba-open.webp") as number,
  "gaba-shut": require("../../../assets/models/still-gaba-shut.webp") as number,
  "nmda-open": require("../../../assets/models/still-nmda-open.webp") as number,
  "nmda-shut": require("../../../assets/models/still-nmda-shut.webp") as number,
};

function Still({ kind, open, label }: { kind: "gaba" | "nmda"; open: boolean; label: string }) {
  return <Image source={STILL[`${kind}-${open ? "open" : "shut"}`]} accessibilityLabel={label} style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: "#ffffff" }} resizeMode="contain" />;
}

function Meter({ name, value }: { name: string; value: number }) {
  const c = useTheme();
  const word = value > 0.95 ? "full" : value > 0.6 ? "strong" : value > 0.35 ? "medium" : value > 0.1 ? "weak" : "off";
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={name} accessibilityValue={{ text: word }} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
      <T v="small">{name}</T>
      <View style={{ flex: 1, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: c.ink, overflow: "hidden" }}>
        <View style={{ width: `${Math.round(value * 100)}%`, height: "100%", backgroundColor: c.brand }} />
      </View>
      <T v="small" tone="muted">
        {word}
      </T>
    </View>
  );
}

function Ask({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space[2] }}>
      <T v="bodyStrong">{label}</T>
      {children}
    </View>
  );
}

function Coupled({ receptor, channel }: { receptor: string; channel: boolean }) {
  const [id, setId] = React.useState<LigandId>("none");
  const [level, setLevel] = React.useState<"low" | "high">("high");
  const names = known(receptor);
  const kind: Record<LigandId, string> = { none: "Only the body's own", full: "Full agonist", partial: "Partial agonist", antagonist: "Antagonist", inverse: "Inverse agonist" };
  const drug = id === "none" ? undefined : names[id];
  const signal = signalOf(id, level);
  const state: ReceptorState = { build: channel ? "pentamer" : "coupled", ligand: id === "none" ? (level === "high" ? "full" : "none") : id, ligandName: id === "none" ? names.messenger : (drug ?? kind[id].toLowerCase()), signal, crowd: level === "high" ? 1 : 0.25, ion: "sodium" };
  return (
    <>
      <Model3D kind="receptor" state={state} label={`${kind[id]} at the ${receptor} receptor`} flat={<ReceptorArt id={id === "none" && level === "high" ? "full" : id} receptor={receptor} label={`${kind[id]} at the ${receptor}`} />} />
      <Meter name={channel ? "Channel open" : "Signal"} value={signal} />
      <StepText text={`**${kind[id]}:** ${ligandText(id, level, names.messenger, drug)}`} k={`${id}-${level}`} />
      <Ask label="What sits in the receptor?">
        <Chips label="What sits in the receptor?" options={(["none", "full", "partial", "antagonist", "inverse"] as LigandId[]).map((l) => ({ id: l, name: l !== "none" && names[l] ? `${kind[l]} (${names[l]})` : kind[l] }))} value={id} onChange={setId} />
      </Ask>
      <Ask label={`How much ${names.messenger} is around?`}>
        <Chips label={`How much ${names.messenger} is around?`} options={[{ id: "low" as const, name: "Little" }, { id: "high" as const, name: "Plenty" }]} value={level} onChange={setLevel} />
      </Ask>
    </>
  );
}

function Gaba() {
  const [gaba, setGaba] = React.useState<"on" | "off">("on");
  const [site, setSite] = React.useState<GabaSite>("none");
  const { state, text } = gabaState(gaba === "on", site);
  return (
    <>
      <Model3D kind="receptor" state={state} label={`The GABA-A receptor, a chloride channel made of five parts. ${text}`} flat={<Still kind="gaba" open={state.signal > 0.1} label={text} />} />
      <Meter name="Chloride in" value={state.signal} />
      <StepText text={text} k={`${gaba}-${site}`} />
      <Ask label="Is GABA there?">
        <Chips label="Is GABA there?" options={[{ id: "off" as const, name: "No GABA" }, { id: "on" as const, name: "GABA" }]} value={gaba} onChange={setGaba} />
      </Ask>
      <Ask label="What sits in the other places?">
        <Chips label="What sits in the other places?" options={GABA_SITE} value={site} onChange={setSite} />
      </Ask>
    </>
  );
}

function Nmda() {
  const [glu, setGlu] = React.useState<"on" | "off">("on");
  const [cell, setCell] = React.useState<"rest" | "excited">("rest");
  const [drug, setDrug] = React.useState<NmdaDrug>("none");
  const { state, text } = nmdaState(glu === "on", cell === "excited", drug);
  return (
    <>
      <Model3D kind="receptor" state={state} label={`The NMDA receptor, a calcium channel made of four parts. ${text}`} flat={<Still kind="nmda" open={state.signal > 0.1} label={text} />} />
      <Meter name="Calcium in" value={state.signal} />
      <StepText text={text} k={`${glu}-${cell}-${drug}`} />
      <Ask label="Is glutamate there?">
        <Chips label="Is glutamate there?" options={[{ id: "off" as const, name: "No glutamate" }, { id: "on" as const, name: "Glutamate" }]} value={glu} onChange={setGlu} />
      </Ask>
      <Ask label="The cell is">
        <Chips label="The cell is" options={[{ id: "rest" as const, name: "At rest" }, { id: "excited" as const, name: "Already excited" }]} value={cell} onChange={setCell} />
      </Ask>
      <Ask label="Medicine">
        <Chips label="Medicine" options={[{ id: "none" as const, name: "None" }, { id: "ketamine" as const, name: "Ketamine" }, { id: "memantine" as const, name: "Memantine" }]} value={drug} onChange={setDrug} />
      </Ask>
    </>
  );
}

export function ReceptorWidget({ d }: { d: ReceptorData }) {
  const receptor = d.receptor ?? "receptor";
  const type = receptorType(receptor);
  return (
    <WidgetFrame label="At the receptor" title={d.title ?? `What binds to the ${receptor}?`} caption={d.caption} testID="w-receptor">
      {type === "gaba" ? <Gaba /> : type === "nmda" ? <Nmda /> : <Coupled receptor={receptor} channel={type !== "coupled"} />}
    </WidgetFrame>
  );
}
