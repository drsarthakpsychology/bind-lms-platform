import * as React from "react";
import { View } from "react-native";

import type { NeuronData } from "@/api/contract";
import { Button } from "@/ds/button";
import { Slider } from "@/ds/slider";
import { T } from "@/ds/text";
import { haptic } from "@/lib/haptics";
import { Model3D } from "@/models3d/model";
import { Still } from "@/models3d/still";
import { C, L, Label, P, SketchSheet } from "@/sketch/ink";
import { space } from "@/theme";
import { StepText } from "./engine";
import { WidgetFrame } from "./frame";

/** Spikes during one held push, for a push from 0 to 100. Nothing below 50. Same rule as the website. */
const spikesFor = (push: number) => (push < 50 ? 0 : Math.round(1 + ((push - 50) / 50) * 7));

/** The voltage during the push: the same spike each time, closer together when the push is stronger. */
function Trace({ push, spikes }: { push: number; spikes: number }) {
  const X = (t: number) => 58 + t * 250;
  const Y = (mv: number) => 12 + ((40 - mv) / 125) * 92;
  const d = [`M${X(0)} ${Y(-70)}`];
  if (!spikes) {
    const top = -70 + (push / 50) * 14;
    d.push(`L${X(0.08)} ${Y(-70)} Q${X(0.14)} ${Y(top)} ${X(0.3)} ${Y(top)} L${X(0.72)} ${Y(top)} Q${X(0.8)} ${Y(-70)} ${X(1)} ${Y(-70)}`);
  } else {
    const gap = 0.74 / spikes;
    for (let i = 0; i < spikes; i++) {
      const t = 0.1 + i * gap;
      d.push(`L${X(t)} ${Y(-62)} L${X(t + 0.014)} ${Y(32)} L${X(t + 0.034)} ${Y(-80)} L${X(t + Math.min(gap * 0.8, 0.09))} ${Y(-70)}`);
    }
    d.push(`L${X(1)} ${Y(-70)}`);
  }
  return (
    <SketchSheet name="neuron-trace" w={320} h={118} label={spikes ? `${spikes} spikes, all the same height` : "A small bump that stays below the firing line"}>
      <L k="thr" x1={58} x2={308} y1={Y(-55)} y2={Y(-55)} stroke={C.red} sw={1.4} single dash="5 4" />
      <Label x={306} y={Y(-55) - 5} size={12} anchor="end" color={C.red}>
        firing line
      </Label>
      <P k={`trace-${spikes}-${spikes ? 0 : push}`} d={d.join(" ")} stroke={C.blue} sw={2.2} single rough={0.2} />
    </SketchSheet>
  );
}

/** A neuron and one button that fires it, for pages that explain the spike itself. */
export function FiringNeuron({ myelin }: { myelin: boolean }) {
  const [shot, setShot] = React.useState(0);
  return (
    <View style={{ gap: space[3] }}>
      <Model3D kind="neuron" height={220} state={{ myelin, shot }} label="A neuron: dendrites, cell body, axon and endings" flat={<Still name={myelin ? "neuron-myelin" : "neuron-bare"} label="A neuron" />} />
      <Button kind="quiet" label={shot ? "Fire again" : "Fire the neuron"} onPress={() => (haptic.select(), setShot((s) => s + 1))} testID="ap-fire" />
    </View>
  );
}

export function NeuronWidget({ d }: { d: NeuronData }) {
  const [myelin, setMyelin] = React.useState(d.myelinated ?? true);
  const [push, setPush] = React.useState(30);
  const [held, setHeld] = React.useState<{ push: number; spikes: number; shot: number } | null>(null);
  const n = held?.spikes ?? 0;
  const hold = () => {
    haptic.select();
    setHeld((h) => ({ push, spikes: spikesFor(push), shot: (h?.shot ?? 0) + 1 }));
  };
  const word = (v: number) => (v < 34 ? "weak" : v < 67 ? "medium" : "strong");
  const text = !held
    ? "Choose how strong the push is, then hold it."
    : n
      ? `**${n === 1 ? "1 spike" : `${n} spikes`}.** Every spike is the same size. A stronger push gives more spikes, not bigger ones. ${myelin ? "With myelin each spike jumps from gap to gap, many times faster." : "Without myelin each spike creeps along. This is part of what goes wrong in multiple sclerosis."}`
      : "**No spike.** The push stayed under the firing line, so nothing travels and nothing is released.";
  return (
    <WidgetFrame label="How a neuron fires" title={d.title} caption={d.caption} testID="w-neuron">
      <Model3D kind="neuron" height={220} state={{ myelin, shot: held?.shot ?? 0, weak: !n, count: Math.max(1, n), gap: 3200 / Math.max(1, n) }} label={`A neuron ${myelin ? "with" : "without"} myelin`} flat={<Still name={myelin ? "neuron-myelin" : "neuron-bare"} label="A neuron" />} />
      <View style={{ gap: space[1] }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <T v="small">How strong is the push?</T>
          <T v="small" tone="muted">
            {word(push)}
          </T>
        </View>
        <Slider value={push} min={0} max={100} onChange={setPush} label="How strong is the push?" format={word} />
      </View>
      <View style={{ flexDirection: "row", gap: space[3] }}>
        <Button full={false} label="Hold the push" onPress={hold} testID="neuron-fire" style={{ flex: 1 }} />
        <Button kind="quiet" full={false} label={myelin ? "Myelin on" : "Myelin off"} onPress={() => setMyelin((m) => !m)} style={{ flex: 1 }} />
      </View>
      {held ? <Trace push={held.push} spikes={held.spikes} /> : null}
      <StepText text={text} k={`${held?.shot ?? 0}-${myelin}`} />
    </WidgetFrame>
  );
}
