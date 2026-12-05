import * as React from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";

import { T } from "@/ds/text";
import { haptic } from "@/lib/haptics";
import { fonts, useTheme } from "@/theme";
import { useFirstActive } from "./active";
import { useMotionTier } from "./tier";
import { curves, dur, springs } from "./tokens";

/**
 * The VIBHA marks in motion (the website's Rule and Stamp, landing-primitives):
 *
 *   ClosingRule   a 2px rule draws itself left to right and ends in a lime
 *                 square that pops on. Closes a result: a test, a set, a module.
 *   StampMark     a rubber stamp (lime, double ink ring, a hard offset shadow)
 *                 pressed onto the page at a tilt: "WATCHED", "FULL MARKS".
 *
 * Both are decoration over a result that is already written in words: they
 * take no touches, play once (or again when `fire` goes up), wait until their
 * screen is in front, and are simply there with Reduce Motion.
 */

/** The rule's run: the line takes the first 80%, the square lands at the end. */
const RULE_MS = dur.burst;

export function ClosingRule({ fire = 1, delay = 0, tone = "ink", testID = "closing-rule" }: { /** 0 keeps it drawn and still; each new value draws it again. */ fire?: number; delay?: number; /** "field": white, for the blue field. */ tone?: "ink" | "field"; testID?: string }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const tier = useMotionTier();
  const seen = useFirstActive();
  const still = reduce || fire <= 0;
  const w = useSharedValue(0);
  const p = useSharedValue(still ? 1 : 0);
  const sq = useSharedValue(still ? 1 : 0);
  React.useEffect(() => {
    if (still) {
      p.set(1);
      sq.set(1);
      return;
    }
    if (!seen) return;
    p.set(0);
    sq.set(0);
    p.set(withDelay(delay, withTiming(1, { duration: RULE_MS * 0.8, easing: curves.out })));
    // Low-end Android: the square fades on, no spring.
    sq.set(withDelay(delay + RULE_MS * 0.6, tier.low ? withTiming(1, { duration: dur.state, easing: curves.out }) : withSpring(1, springs.bouncy)));
  }, [fire, still, seen, delay, tier.low, p, sq]);
  const line = useAnimatedStyle(() => ({ opacity: w.value > 0 ? 1 : 0, transform: [{ translateX: -(1 - p.value) * w.value }] }));
  const square = useAnimatedStyle(() => ({ opacity: Math.min(1, sq.value * 2), transform: [{ scale: 0.9 + 0.1 * sq.value }] }));
  const ink = tone === "field" ? c.onField : c.ink;
  return (
    <View testID={testID} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", alignItems: "center", alignSelf: "stretch" }}>
      <View onLayout={(e: LayoutChangeEvent) => w.set(e.nativeEvent.layout.width)} style={{ flex: 1, height: 2, overflow: "hidden" }}>
        <Animated.View style={[{ width: "100%", height: 2, backgroundColor: ink }, line]} />
      </View>
      <Animated.View style={[{ width: 10, height: 10, backgroundColor: c.lime, borderWidth: 2, borderColor: ink }, square]} />
    </View>
  );
}

/** How far the stamp's hard shadow sits from it (px, zero blur). */
const SHADOW = 3;

export function StampMark({ label, fire = 1, delay = 0, rotate = -4, feel, tone = "ink", decorative, testID = "stamp-mark" }: { label: string; /** The words beside it already say this: screen readers skip the stamp. */ decorative?: boolean; /** 0 shows it pressed and still; each new value lands it again. */ fire?: number; delay?: number; rotate?: number; /** A haptic as it lands. Leave out when the screen already gave one for the same result. */ feel?: "success"; /** "field": a white ring and shadow, for the blue field. */ tone?: "ink" | "field"; testID?: string }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const tier = useMotionTier();
  const seen = useFirstActive();
  const still = reduce || fire <= 0;
  const s = useSharedValue(still ? 1 : 1.35);
  const o = useSharedValue(still ? 1 : 0);
  const [startedStill] = React.useState(still);
  React.useEffect(() => {
    if (still) {
      s.set(1);
      o.set(1);
      return;
    }
    if (!seen) return;
    s.set(1.35);
    // A stamp that was already on the page is pressed again: it never blinks out first.
    o.set(startedStill ? 0.4 : 0);
    // Low-end Android: it fades on in place.
    s.set(tier.low ? 1 : withDelay(delay, withSpring(1, springs.bouncy)));
    o.set(withDelay(delay, withTiming(1, { duration: tier.low ? dur.state : dur.press, easing: curves.out })));
  }, [fire, still, seen, delay, tier.low, startedStill, s, o]);
  // The haptic lands with the stamp. A haptic is a JS call either way; cancelled if the stamp goes first.
  React.useEffect(() => {
    if (!feel || fire <= 0 || !seen) return;
    if (reduce || delay <= 0) {
      haptic.success();
      return;
    }
    const id = setTimeout(() => haptic.success(), delay);
    return () => clearTimeout(id);
  }, [feel, fire, seen, reduce, delay]);
  const style = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ rotate: `${rotate}deg` }, { scale: s.value }] }));
  const ring = tone === "field" ? c.onField : c.ink;
  return (
    <Animated.View testID={testID} pointerEvents="none" accessible={!decorative} accessibilityRole={decorative ? undefined : "text"} accessibilityLabel={decorative ? undefined : label} accessibilityElementsHidden={decorative} importantForAccessibility={decorative ? "no-hide-descendants" : "auto"} style={[{ alignSelf: "flex-start", paddingRight: SHADOW, paddingBottom: SHADOW }, style]}>
      <View style={{ position: "absolute", left: SHADOW, top: SHADOW, right: 0, bottom: 0, borderRadius: 6, backgroundColor: ring }} />
      <View style={{ borderRadius: 6, borderWidth: 2, borderColor: c.onLime, backgroundColor: c.lime, padding: 2 }}>
        <View style={{ borderRadius: 3, borderWidth: 1, borderColor: c.onLime, paddingVertical: 3, paddingHorizontal: 8 }}>
          <T maxFontSizeMultiplier={1.3} numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 1.2, color: c.onLime }}>
            {label.toUpperCase()}
          </T>
        </View>
      </View>
    </Animated.View>
  );
}
