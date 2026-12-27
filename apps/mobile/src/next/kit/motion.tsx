import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useLook } from "./look";
import { GLIDE, ms, OUT, SPRING } from "./tokens";

/**
 * Parts arrive one after another with a small bounce. With less movement they only fade.
 * It plays once, when the part is first drawn; a part that is drawn again does not move.
 */
export function Arrive({ i = 0, children, style, from = 20, off }: { i?: number; children?: React.ReactNode; style?: StyleProp<ViewStyle>; /** How far below it starts. */ from?: number; /** Already on screen: no movement. */ off?: boolean }) {
  const { calm } = useLook();
  const [still] = React.useState(() => !!off);
  const v = useSharedValue(still ? 1 : 0);
  const fade = useSharedValue(still ? 1 : 0);
  React.useEffect(() => {
    if (still) return;
    const wait = calm ? 0 : Math.min(i, 5) * ms.step;
    v.set(calm ? 1 : withDelay(wait, withTiming(1, { duration: ms.arrive, easing: SPRING })));
    fade.set(withDelay(wait, withTiming(1, { duration: ms.fade, easing: OUT })));
    // Played once, for the first drawing only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ translateY: (1 - v.value) * from }] }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

/** Plays again whenever `on` changes to a new value: a new word on the button, a number that moved. */
export function Pop({ on, children, kind = "rise", style }: { on: string | number; children?: React.ReactNode; kind?: "rise" | "grow"; style?: StyleProp<ViewStyle> }) {
  const { calm } = useLook();
  const v = useSharedValue(1);
  const was = React.useRef(on);
  React.useEffect(() => {
    if (was.current === on) return;
    was.current = on;
    v.set(0);
    v.set(withTiming(1, { duration: calm ? ms.fade : 240, easing: calm ? OUT : SPRING }));
  }, [on, calm, v]);
  const s = useAnimatedStyle(() => ({
    opacity: Math.min(1, v.value * 2.5),
    transform: calm ? [] : kind === "grow" ? [{ scale: 0.86 + 0.14 * v.value }] : [{ translateY: (1 - v.value) * 14 }],
  }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

/** What comes and goes (a bar, a panel's scrim). Stays drawn until the going is over. */
export function useShown(open: boolean, inMs: number = ms.sheet, outMs: number = ms.small): { shown: boolean; v: SharedValue<number> } {
  const { calm } = useLook();
  const v = useSharedValue(0);
  const [kept, setKept] = React.useState(open);
  if (open && !kept) setKept(true);
  React.useEffect(() => {
    if (open) v.set(withTiming(1, { duration: calm ? ms.fade : inMs, easing: GLIDE }));
    else {
      v.set(withTiming(0, { duration: calm ? ms.fade : outMs, easing: OUT }));
      // A timer, not the end of the movement: a dropped frame must never leave a closed panel over the page.
      const t = setTimeout(() => setKept(false), (calm ? ms.fade : outMs) + 20);
      return () => clearTimeout(t);
    }
  }, [open, calm, inMs, outMs, v]);
  return { shown: open || kept, v };
}

const COLOURS = ["#1f35e0", "#c9f04d", "#fbfaf5", "#8e9bff"];
type Bit = { a: number; d: number; w: number; h: number; c: string; t: number };
/** Pieces of paper fly from the middle of the place it stands in. Rare wins only. `fire` grows by one for each. */
export function Burst({ fire, n = 22 }: { fire: number; n?: number }) {
  const { calm, weak } = useLook();
  const [bits, setBits] = React.useState<{ key: number; list: Bit[] } | null>(null);
  const was = React.useRef(0);
  React.useEffect(() => {
    if (fire === was.current) return;
    was.current = fire;
    if (!fire || calm || weak) return;
    // Thrown once per win: chance belongs in the event, not in the drawing.
    const list = Array.from({ length: n }, (_, i) => ({ a: Math.random() * 6.28, d: 60 + Math.random() * 120, w: 6 + Math.random() * 9, h: 5 + Math.random() * 7, c: COLOURS[i % COLOURS.length]!, t: 700 + Math.random() * 400 }));
    const a = setTimeout(() => setBits({ key: fire, list }), 0);
    const t = setTimeout(() => setBits(null), 1200);
    return () => {
      clearTimeout(a);
      clearTimeout(t);
    };
  }, [fire, calm, weak, n]);
  if (!bits) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, zIndex: 9 }}>
      {bits.list.map((b, i) => (
        <OneBit key={`${bits.key}-${i}`} b={b} />
      ))}
    </View>
  );
}
function OneBit({ b }: { b: Bit }) {
  const v = useSharedValue(0);
  React.useEffect(() => {
    v.set(withTiming(1, { duration: b.t, easing: Easing.bezier(0.15, 0.7, 0.3, 1) }));
  }, [b.t, v]);
  const s = useAnimatedStyle(() => ({ opacity: 1 - v.value, transform: [{ translateX: Math.cos(b.a) * b.d * v.value }, { translateY: (Math.sin(b.a) * b.d + 70) * v.value }, { rotate: `${b.a * 200 * v.value}deg` }] }));
  return <Animated.View style={[{ position: "absolute", width: b.w, height: b.h, backgroundColor: b.c }, s]} />;
}

export { scheduleOnRN };
