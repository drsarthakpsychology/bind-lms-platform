import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { useTick, type Ticker } from "@/practise/ticker";
import { font, Huge, T, useGround, useLook } from "./kit";

export const mmss = (ms: number): string => {
  const s = Number.isFinite(ms) ? Math.max(0, Math.round(ms / 1000)) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

/** A bar that empties. It moves on the drawing thread; only its width changes. */
export function TimeBar({ share, label }: { share: number; label: string }) {
  const { c, calm } = useLook();
  const blue = useGround() === "blue";
  const v = useSharedValue(share);
  React.useEffect(() => {
    v.set(calm ? share : withTiming(share, { duration: 260 }));
  }, [share, calm, v]);
  const s = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0, Math.min(1, v.value)) }] }));
  const low = share < 0.18;
  return (
    <View accessible accessibilityRole="timer" accessibilityLabel={label} style={{ height: 10, borderRadius: 3, overflow: "hidden", backgroundColor: blue ? "rgba(255,255,255,0.25)" : c.rest }}>
      <Animated.View style={[{ height: 10, borderRadius: 3, transformOrigin: "left", backgroundColor: blue ? (low ? c.lime : "#ffffff") : low ? c.amber : c.blue }, s]} />
    </View>
  );
}
/** The bar of a running clock: it alone is drawn again as the time goes. */
export function RunningBar({ left, of }: { left: Ticker; of: number }) {
  const l = useTick(left, (x) => Math.round(x / 250) * 250);
  return <TimeBar share={l / of} label={`${Math.ceil(l / 1000)} seconds left`} />;
}
export function Seconds({ left }: { left: Ticker }) {
  const s = useTick(left, (x) => Math.ceil(x / 1000));
  return <T v="num">{`${s}s`}</T>;
}
export function CountDown({ n }: { n: number }) {
  return (
    <View accessibilityLiveRegion="assertive">
      <Huge>{n > 0 ? String(n) : "Go"}</Huge>
    </View>
  );
}
/** A clock that counts up. */
export function Elapsed({ t, at }: { t: Ticker; at: (now: number) => number }) {
  const text = useTick(t, (n) => mmss(at(n)));
  return (
    <T v="bold" accessibilityRole="timer" style={{ fontFamily: font.number }}>
      {text}
    </T>
  );
}
