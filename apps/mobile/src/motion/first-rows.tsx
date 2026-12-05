import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { staggerDelay } from "./enter";
import { useMotionTier } from "./tier";
import { curves, dur, stagger } from "./tokens";

/** Rows that mount later than this after the first row are drawn still (they were scrolled to, or came from a filter). */
export const FIRST_ROWS_MS = 600;

/** One per list: tells a row how long ago the list's first row appeared. */
export type RowClock = { since: () => number };
export function makeRowClock(): RowClock {
  let first = 0;
  return {
    since() {
      const now = Date.now();
      if (!first) first = now;
      return now - first;
    },
  };
}

/** Should the row at `index`, mounting `since` ms after the list's first row, rise in? */
export function playsRowIn(index: number, since: number, reduce: boolean): boolean {
  return !reduce && index >= 0 && index < stagger.max && since < FIRST_ROWS_MS;
}

function Rise({ index, low, style, children }: { index: number; low: boolean; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const p = useSharedValue(0);
  React.useEffect(() => {
    p.set(withDelay(staggerDelay(index), withTiming(1, { duration: low ? dur.state : dur.enter, easing: curves.out })));
    // Once, when the row first mounts. A recycled row keeps its finished value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: low ? 0 : (1 - p.value) * stagger.rise }] }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

/**
 * The first screenful of a virtual list (FlashList) rising in, 40ms apart,
 * without fighting the list: no `entering` (a recycled cell would replay it),
 * one opacity and one translateY from one shared value on the UI thread, and
 * only for the first 8 rows that mount within 600ms of the list's first row.
 * Every other row, and every row a cell is recycled into, is a plain View.
 * The row can be pressed from its first frame. Low-end Android: a fade only.
 * Reduce Motion: plain Views.
 *
 *   const [clock] = React.useState(makeRowClock);
 *   renderItem={({ item, index }) => <RowIn index={index} clock={clock}>{row}</RowIn>}
 */
export function RowIn({ index, clock, style, children }: { index: number; clock: RowClock; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const tier = useMotionTier();
  // Decided once, when the cell mounts: a cell never switches between the two shapes.
  const [play] = React.useState(() => playsRowIn(index, clock.since(), reduce));
  if (!play) return <View style={style}>{children}</View>;
  return (
    <Rise index={index} low={tier.low} style={style}>
      {children}
    </Rise>
  );
}
