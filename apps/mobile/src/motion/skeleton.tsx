import * as React from "react";
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useTheme } from "@/theme";
import { useMotionActive } from "./active";
import { presets } from "./enter";
import { curves, dur, shift } from "./tokens";

const BAND = 140;

/**
 * A soft light band that sweeps across a skeleton shape, left to right,
 * every 1.3s. Transform only, on the UI thread. Every skeleton mounted in
 * the same frame sweeps in step, so a whole screen shimmers as one.
 * It rests while its screen is under another one or the app is in the
 * background. Nothing moves with Reduce Motion.
 */
export function Shimmer() {
  const c = useTheme();
  const reduce = useReducedMotion();
  const w = useSharedValue(0);
  const t = useSharedValue(0);
  // The sweep runs only while its screen is in front and the app is open.
  const active = useMotionActive();
  React.useEffect(() => {
    if (reduce || !active) return;
    t.set(0);
    t.set(withRepeat(withDelay(200, withTiming(1, { duration: dur.shimmer, easing: Easing.inOut(Easing.quad) })), -1, false));
    return () => cancelAnimation(t);
  }, [reduce, active, t]);
  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: -BAND + t.value * (w.value + BAND * 2) }],
  }));
  if (reduce) return null;
  const hi = c.shimmer;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }} onLayout={(e: LayoutChangeEvent) => w.set(e.nativeEvent.layout.width)}>
      <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, width: BAND }, band]}>
        <Svg width={BAND} height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={hi} stopOpacity={0} />
              <Stop offset="0.5" stopColor={hi} stopOpacity={1} />
              <Stop offset="1" stopColor={hi} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={BAND} height="100%" fill="url(#sh)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

/**
 * The gap of the column a `Loaded` sits in (a `Screen`, a `Section`, a `Swap`). Loaded
 * content often is several parts side by side in that column; `Reveal` wraps
 * them in one view, so it keeps the same gap or the parts would touch.
 */
export const FlowGap = React.createContext<number | undefined>(undefined);

/** True inside `LoadSwap`, which has already waited the 120ms. */
const Gated = React.createContext(false);

/**
 * Wraps a skeleton so it only shows when loading takes longer than 120ms
 * (a fast load never flashes grey), then fades in. Inside `LoadSwap` /
 * `Loaded` the wait has already happened, so it just fades in.
 */
export function SkeletonIn({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const gated = React.useContext(Gated);
  return (
    <Animated.View entering={reduce ? undefined : presets.fade(gated ? 0 : dur.skeletonDelay)} style={style}>
      {children}
    </Animated.View>
  );
}

/**
 * Wraps loaded content so it settles in where the skeleton was: a fade with
 * a 6px rise (260ms, on the UI thread, also on web). Only the first
 * appearance animates. Reduce Motion: shown at once.
 */
export function Reveal({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const v = useSharedValue(reduce ? 1 : 0);
  React.useEffect(() => {
    if (!reduce) v.set(withTiming(1, { duration: dur.enter, easing: curves.out }));
  }, [reduce, v]);
  const anim = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * shift.reveal }] }));
  const gap = React.useContext(FlowGap);
  return (
    <Animated.View style={[gap === undefined ? null : { gap }, style, anim]}>
      <FlowGap.Provider value={undefined}>{children}</FlowGap.Provider>
    </Animated.View>
  );
}

export type LoadPhase = "wait" | "skeleton" | "content";

/**
 * When to show a skeleton: nothing for the first 120ms (a quick load never
 * flashes grey); once it shows, it stays at least 380ms (no grey blink);
 * then the content. `revealed` is true when the content followed a wait, so
 * it should settle in with `Reveal`; saved data shows at once, still.
 */
export function useLoadGate(ready: boolean): { phase: LoadPhase; revealed: boolean; /** Content was here a moment ago (another filter, batch or week was picked): hold its place while waiting. */ again: boolean } {
  const [st, setSt] = React.useState<{ phase: LoadPhase; at: number; revealed: boolean; again?: boolean }>({ phase: ready ? "content" : "wait", at: 0, revealed: false });
  // Ready before the skeleton was due: straight to content (adjusted while rendering).
  if (ready && st.phase === "wait") setSt({ phase: "content", at: 0, revealed: true });
  if (!ready && st.phase === "content") setSt({ phase: "wait", at: 0, revealed: false, again: true });
  React.useEffect(() => {
    if (st.phase === "wait" && !ready) {
      const t = setTimeout(() => setSt({ phase: "skeleton", at: Date.now(), revealed: false }), dur.skeletonDelay);
      return () => clearTimeout(t);
    }
    if (st.phase === "skeleton" && ready) {
      const t = setTimeout(() => setSt({ phase: "content", at: 0, revealed: true }), Math.max(0, st.at + dur.skeletonMin - Date.now()));
      return () => clearTimeout(t);
    }
  }, [ready, st]);
  return { phase: st.phase, revealed: st.revealed, again: !!st.again };
}

/**
 * Loading to content in one part: nothing for 120ms, then the skeleton for
 * at least 380ms, then the content rises 6px into place. `Loaded` uses it.
 * When content gives way to loading again (a filter changed), the skeleton takes
 * its place at once, still unseen for the 120ms, so the page never folds up and jumps.
 *
 *   <LoadSwap ready={!!q.data} skeleton={<LectureSkeleton />}>{q.data ? <Lecture d={q.data} /> : null}</LoadSwap>
 */
export function LoadSwap({ ready, skeleton, children }: { ready: boolean; skeleton: React.ReactNode; children?: React.ReactNode }) {
  const { phase, revealed, again } = useLoadGate(ready);
  if (phase === "wait") {
    return again ? (
      <View style={{ opacity: 0 }} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden testID="hold-place">
        <Gated.Provider value>{skeleton}</Gated.Provider>
      </View>
    ) : null;
  }
  if (phase === "skeleton") return <Gated.Provider value>{skeleton}</Gated.Provider>;
  return revealed ? <Reveal>{children}</Reveal> : <>{children}</>;
}
