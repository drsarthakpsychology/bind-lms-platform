import * as React from "react";
import { type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { useOffline } from "@/api/online";
import { T } from "@/ds/text";
import { space, useTheme } from "@/theme";
import { useMotionActive } from "./active";
import { presets } from "./enter";
import { Sprite, sprites } from "./sprite";
import { curves, dur } from "./tokens";

/** The line a wait shows once it has run past `dur.waitLate`. */
export const STILL_TRYING = "Still trying";
/** The line a wait shows while the phone is offline. */
export const OFFLINE_LINE = "You are offline. This opens when you are back online.";

/** True once `on` has stayed true for `after` ms (a wait long enough for the brand wait). */
export function useSlow(on: boolean, after: number = dur.waitHint): boolean {
  const [slow, setSlow] = React.useState(false);
  if (!on && slow) setSlow(false);
  React.useEffect(() => {
    if (!on || after <= 0) return;
    const id = setTimeout(() => setSlow(true), after);
    return () => clearTimeout(id);
  }, [on, after]);
  return on && (after <= 0 || slow);
}

export type WaitProps = {
  /** One plain line that names what is happening ("Getting your lecture ready"). Leave out for the mark alone (buffering). */
  label?: string;
  /** inline: mark and line in a row (under a button, in a card). stage: centred in its box, bigger (player, launch). */
  size?: "inline" | "stage";
  /** Show nothing until the wait has run this long (ms). 0 (default) shows at once; pass `dur.waitHint` to let short waits pass unseen. */
  after?: number;
  /** The line after `dur.waitLate`. Default "Still trying". `false` keeps the label (waits that are long by nature: marking, an upload with a bar). */
  late?: string | false;
  /** On the blue field (launch, gates): lime mark, light words. */
  field?: boolean;
  /** The mark's colour, when neither default fits. */
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * The brand wait, for waits over a second that the student cannot shorten
 * (launch, a lecture getting ready, marking, sending). The pixel arrows run
 * left to right while the whole mark breathes slowly (`dur.breath`), with one
 * plain line under or beside it. After `dur.waitLate` the line becomes
 * "Still trying"; offline it says so. Loops only while its screen is in
 * front. Reduce Motion: a still mark, the same words. Screen readers hear the
 * line as a progress bar.
 *
 *   <Wait label="Marking your paper" after={dur.waitHint} late={false} />
 *   <Wait size="stage" label="Getting your lecture ready" field />
 *   {busy ? <Wait after={dur.waitHint} label="Reading your paragraph" /> : null}
 */
export function Wait({ label, size = "inline", after = 0, late = STILL_TRYING, field, color, style, testID = "wait" }: WaitProps) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const active = useMotionActive();
  const offline = useOffline();
  const shown = useSlow(true, after);
  const isLate = useSlow(late !== false, Math.max(0, dur.waitLate - after));
  const breath = useSharedValue(1);
  const stage = size === "stage";
  React.useEffect(() => {
    if (!shown || reduce || !active) {
      breath.set(1);
      return;
    }
    // One in-and-out takes `dur.breath`: half out, half back in.
    breath.set(0);
    breath.set(withRepeat(withTiming(1, { duration: dur.breath / 2, easing: curves.inOut }), -1, true));
    return () => cancelAnimation(breath);
  }, [shown, reduce, active, breath]);
  const breathing = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * breath.value, transform: [{ scale: (stage ? 0.94 : 0.97) + (stage ? 0.06 : 0.03) * breath.value }] }));
  if (!shown) return null;
  const line = offline ? OFFLINE_LINE : isLate && late !== false ? late : label;
  const mark = color ?? (field ? c.lime : c.dark ? c.primary : c.brand);
  const words = line ? (
    <T v="small" tone={field ? undefined : "muted"} center={stage} style={field ? { color: c.onField } : undefined} accessibilityLiveRegion="polite" testID={`${testID}-line`}>
      {line}
    </T>
  ) : null;
  return (
    <Animated.View
      entering={reduce ? undefined : presets.fadeState()}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={line ?? "Loading"}
      accessibilityState={{ busy: true }}
      testID={testID}
      style={[stage ? { flex: 1, alignSelf: "stretch", alignItems: "center", justifyContent: "center", gap: space[4], padding: space[5] } : { flexDirection: "row", alignItems: "center", gap: space[2] + 2 }, style]}
    >
      <Animated.View style={breathing}>
        <Sprite frames={sprites.loader} cell={stage ? 10 : 6} gap={stage ? 3 : 2} frameMs={stage ? 160 : 130} loops={-1} color={mark} testID={`${testID}-mark`} />
      </Animated.View>
      {words}
    </Animated.View>
  );
}

/** Kept for older screens: the inline brand wait with its line, never "Still trying". New code uses `Wait`. */
export function PixelLoader({ label, color, testID }: { label: string; color?: string; testID?: string }) {
  return <Wait label={label} color={color} late={false} testID={testID ?? "pixel-loader"} />;
}
