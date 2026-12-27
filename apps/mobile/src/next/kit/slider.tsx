import * as React from "react";
import { View, type GestureResponderEvent } from "react-native";

import { haptic } from "@/lib/haptics";
import { lifted } from "./card";
import { useEdgeBack } from "./edge";
import { useLook, useRoom } from "./look";
import { T } from "./text";
import { radius } from "./tokens";

/** Slide to a value. The whole band can be touched; the screen reader moves it step by step. */
export function Slider({ label, value, min, max, step = 1, onChange, words, ends, bare, testID }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; /** The value in words. */ words?: (n: number) => string; /** What stands at the left and at the right. */ ends?: [string, string]; bare?: boolean; testID?: string }) {
  const l = useLook();
  const { c } = l;
  useEdgeBack();
  const room = useRoom();
  const [wide, setWide] = React.useState(room);
  const knob = 34;
  const say = words ? words(value) : String(value);
  const last = React.useRef(value);
  const to = (n: number) => {
    const v = Math.min(max, Math.max(min, Math.round(n / step) * step));
    const clean = Number(v.toFixed(4));
    if (clean === last.current) return;
    last.current = clean;
    onChange(clean);
  };
  React.useEffect(() => {
    last.current = value;
  }, [value]);
  const at = (e: GestureResponderEvent) => to(min + ((e.nativeEvent.locationX - knob / 2) / Math.max(1, wide - knob)) * (max - min));
  const part = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  return (
    <View style={{ gap: 4 }}>
      {bare ? null : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 }}>
          <T v="bold" style={{ flexShrink: 1 }}>
            {label}
          </T>
          <T v="bold" tone="word">
            {say}
          </T>
        </View>
      )}
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: say }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => to(value + (e.nativeEvent.actionName === "increment" ? 1 : -1) * Math.max(step, (max - min) / 20))}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Once it is held the page must not scroll it away.
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          haptic.select();
          at(e);
        }}
        onResponderMove={at}
        style={{ height: 52, justifyContent: "center" }}
      >
        <View pointerEvents="none" style={{ height: 10, borderRadius: 3, backgroundColor: c.rest, overflow: "hidden" }}>
          <View style={{ height: 10, width: knob / 2 + part * (wide - knob), backgroundColor: c.blue }} />
        </View>
        <View pointerEvents="none" style={[{ position: "absolute", left: part * (wide - knob), width: knob, height: knob, borderRadius: radius, backgroundColor: c.blue, borderWidth: 3, borderColor: l.dark ? c.ink : "#ffffff" }, lifted(l)]} />
      </View>
      {ends ? (
        <View pointerEvents="none" style={{ flexDirection: "row", justifyContent: "space-between", gap: 16 }}>
          <T v="small" style={{ flexShrink: 1 }}>
            {ends[0]}
          </T>
          <T v="small" style={{ flexShrink: 1, textAlign: "right" }}>
            {ends[1]}
          </T>
        </View>
      ) : null}
    </View>
  );
}
