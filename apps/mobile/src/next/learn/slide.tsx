import * as React from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

import { useLook } from "@/next/kit";
import { target } from "@/next/kit/tokens";

/**
 * A line to drag along: the place in a lecture, a guess. The finger's place lives in a shared value, so nothing is
 * drawn again while it moves; `onChange` hears the end, `onMove` every step.
 */
export function Slide({ at, onChange, onMove, label, said, step = 0.05, colours, off, testID }: { /** 0 to 1. */ at: number; onChange: (at: number) => void; onMove?: (at: number) => void; label: string; said: string; step?: number; colours?: { track: string; full: string; knob: string }; off?: boolean; testID?: string }) {
  const { c } = useLook();
  const look = colours ?? { track: c.rest, full: c.word, knob: c.word };
  const w = useSharedValue(1);
  const x = useSharedValue(at);
  const width = React.useRef(1);
  const held = React.useRef(false);
  const place = (px: number) => Math.max(0, Math.min(1, px / width.current));
  React.useEffect(() => {
    if (!held.current) x.set(Number.isFinite(at) ? Math.max(0, Math.min(1, at)) : 0);
  }, [at, x]);
  const full = useAnimatedStyle(() => ({ width: x.value * w.value }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * w.value - 9 }] }));
  const go = (px: number) => {
    const p = place(px);
    x.set(p);
    onMove?.(p);
  };
  return (
    <View
      onLayout={(e: LayoutChangeEvent) => {
        width.current = e.nativeEvent.layout.width || 1;
        w.set(width.current);
      }}
      onStartShouldSetResponder={() => !off}
      onMoveShouldSetResponder={() => !off}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        held.current = true;
        go(e.nativeEvent.locationX);
      }}
      onResponderMove={(e) => go(e.nativeEvent.locationX)}
      onResponderRelease={(e) => {
        held.current = false;
        onChange(place(e.nativeEvent.locationX));
      }}
      onResponderTerminate={() => {
        held.current = false;
        x.set(at);
      }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: said }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => onChange(Math.max(0, Math.min(1, at + (e.nativeEvent.actionName === "increment" ? step : -step))))}
      testID={testID}
      style={{ height: target, flex: 1, justifyContent: "center" }}
    >
      <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: look.track }}>
        <Animated.View style={[{ position: "absolute", left: 0, top: 0, height: 6, borderRadius: 3, backgroundColor: look.full }, full]} />
        <Animated.View style={[{ position: "absolute", left: 0, top: -7, width: 18, height: 20, borderRadius: 5, backgroundColor: look.knob }, knob]} />
      </View>
    </View>
  );
}
