import * as React from "react";
import { View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { Room, useLook, useRoom } from "./look";

/** Things below each other. 12 between parts, 24 between groups. */
export function Stack({ children, gap = 12, style }: { children?: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ gap }, style]}>{children}</View>;
}
export const Gap = ({ size = 12 }: { size?: number }) => <View style={{ height: size }} />;

/** How many of `n` things of at least `min` rem stand side by side in `room`: all of them, or one (never a lonely one in a second row, except pairs of four). */
export function columnsFor(n: number, room: number, min: number, rem: number, gap: number): number {
  const fits = Math.max(1, Math.floor((room + gap) / (min * rem + gap)));
  if (fits >= n) return n;
  return n % 2 === 0 && fits >= 2 ? 2 : 1;
}

/**
 * Two or three things side by side, and one below another as soon as the words are too large for it.
 * This is the only way things stand side by side in a screen, so large text can never push them over each other.
 */
export function Beside({ children, min = 7.4, gap = 8, grow, tight, style }: { children?: React.ReactNode; min?: number; gap?: number; grow?: number[]; tight?: boolean; style?: StyleProp<ViewStyle> }) {
  const { rem } = useLook();
  const room = useRoom();
  const kids = React.Children.toArray(children).filter(Boolean);
  if (!kids.length) return null;
  const cols = tight ? kids.length : columnsFor(kids.length, room, min, rem, gap);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < kids.length; i += cols) rows.push(kids.slice(i, i + cols));
  const sum = grow && cols === kids.length ? grow.reduce((a, b) => a + b, 0) : cols;
  return (
    <View style={[{ gap }, style]}>
      {rows.map((r, k) => (
        <View key={k} style={{ flexDirection: "row", gap, alignItems: "stretch" }}>
          {r.map((kid, i) => {
            const part = grow && cols === kids.length ? (grow[i] ?? 1) : 1;
            return (
              <View key={i} style={{ flex: part, minWidth: 0 }}>
                <Room width={((room - gap * (cols - 1)) * part) / sum}>{kid}</Room>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** The page fades out behind the floating bar and the fixed button. */
export function Fade({ height, colour, style }: { height: DimensionValue; colour: string; style?: StyleProp<ViewStyle> }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View pointerEvents="none" aria-hidden style={[{ height }, style]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colour} stopOpacity={0} />
            <Stop offset="1" stopColor={colour} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
