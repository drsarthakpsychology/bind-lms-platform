import * as React from "react";
import { Image, Pressable, View } from "react-native";

import { T } from "@/ds/text";
import { fixed } from "@/theme";
import { BRAIN_SPOTS } from "./shared/brain-spots";

/** Pictures of the 3D models, made by scripts/models/build-stills.mjs: shown while a model loads and where 3D cannot run. */
const STILL = {
  "brain-inside": require("../../assets/models/still-brain-inside.webp") as number,
  "brain-side": require("../../assets/models/still-brain-side.webp") as number,
  "gaba-open": require("../../assets/models/still-gaba-open.webp") as number,
  "gaba-shut": require("../../assets/models/still-gaba-shut.webp") as number,
  "neuron-bare": require("../../assets/models/still-neuron-bare.webp") as number,
  "neuron-myelin": require("../../assets/models/still-neuron-myelin.webp") as number,
  "nmda-open": require("../../assets/models/still-nmda-open.webp") as number,
  "nmda-shut": require("../../assets/models/still-nmda-shut.webp") as number,
  "path-mesocortical": require("../../assets/models/still-path-mesocortical.webp") as number,
  "path-mesolimbic": require("../../assets/models/still-path-mesolimbic.webp") as number,
  "path-nigrostriatal": require("../../assets/models/still-path-nigrostriatal.webp") as number,
  "path-tuberoinfundibular": require("../../assets/models/still-path-tuberoinfundibular.webp") as number,
  "receptor-blocked": require("../../assets/models/still-receptor-blocked.webp") as number,
  "receptor-off": require("../../assets/models/still-receptor-off.webp") as number,
  "receptor-on": require("../../assets/models/still-receptor-on.webp") as number,
  "synapse-bind": require("../../assets/models/still-synapse-bind.webp") as number,
  "synapse-breakdown": require("../../assets/models/still-synapse-breakdown.webp") as number,
  "synapse-calcium": require("../../assets/models/still-synapse-calcium.webp") as number,
  "synapse-release": require("../../assets/models/still-synapse-release.webp") as number,
  "synapse-reuptake": require("../../assets/models/still-synapse-reuptake.webp") as number,
  "synapse-signal": require("../../assets/models/still-synapse-signal.webp") as number,
};
export type StillName = keyof typeof STILL;

export function Still({ name, label }: { name: StillName; label: string }) {
  return <Image source={STILL[name]} accessibilityLabel={label} accessible style={{ width: "100%", aspectRatio: name.startsWith("neuron") ? 360 / 230 : 360 / 310, borderRadius: 10, backgroundColor: "#ffffff" }} resizeMode="contain" />;
}

/** The brain as a picture, with a number on each part in play. */
export function BrainStill({ focus, pick, inside, onPick, label }: { focus: string[]; pick: string | null; inside: boolean; onPick: (id: string) => void; label: string }) {
  return (
    <View testID="brain-still">
      <Still name={inside ? "brain-inside" : "brain-side"} label={label} />
      {focus.map((id, k) => {
        const at = BRAIN_SPOTS[id];
        if (!at) return null;
        const on = id === pick;
        return (
          <Pressable key={id} onPress={() => onPick(id)} hitSlop={8} importantForAccessibility="no" style={{ position: "absolute", left: `${at[0]}%`, top: `${at[1]}%`, marginLeft: -12, marginTop: -12, width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: "center", justifyContent: "center", borderColor: on ? "#ffffff" : "#111111", backgroundColor: on ? fixed.blue : "#cdf24b", zIndex: on ? 2 : 1 }}>
            <T v="caption" style={{ color: on ? "#ffffff" : "#111111" }}>
              {String(k + 1)}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
