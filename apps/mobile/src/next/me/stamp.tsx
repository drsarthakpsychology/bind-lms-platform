import * as React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { useLook } from "@/next/kit";
import { font, SPRING } from "@/next/kit/tokens";

/** The same small unevenness for the same stamp, every time. */
const rnd = (seed: number, k: number): number => (((Math.sin(seed * 91.7 + k * 47.3) * 43758.5) % 1) + 1) % 1;
const seedOf = (s: string): number => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);

/** A ring that was pressed by hand: not quite round, thicker on one side. */
function ring(seed: number, r: number, points = 28, scallop = 0): string {
  const p = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * 2 * Math.PI;
    const k = r + (rnd(seed, i) - 0.5) * 0.9 + (scallop ? (i % 2 ? scallop : -scallop) : 0);
    return [50 + Math.cos(a) * k, 50 + Math.sin(a) * k] as const;
  });
  const mid = (a: readonly [number, number], b: readonly [number, number]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${mid(p[points - 1]!, p[0]!)}${p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, p[(i + 1) % points]!)}`).join("")}Z`;
}
function box(seed: number, g: number): string {
  const j = (k: number) => (rnd(seed, k) - 0.5) * 1.4;
  const [a, b] = [g, 100 - g];
  return `M${a + 6} ${a + j(1)}L${b - 6} ${a + j(2)}Q${b} ${a} ${b + j(3)} ${a + 6}L${b + j(4)} ${b - 6}Q${b} ${b} ${b - 6} ${b + j(5)}L${a + 6} ${b + j(6)}Q${a} ${b} ${a + j(7)} ${b - 6}L${a + j(8)} ${a + 6}Q${a} ${a} ${a + 6} ${a}Z`;
}

const landed = new Set<string>();
export type InkStampProps = {
  id: string;
  /** Round for cases, `flower` for badges, `box` for the first day and the certificate. */
  shape?: "round" | "flower" | "box";
  top?: string;
  big: string;
  bottom?: string;
  size: number;
  state?: "done" | "sent" | "next" | "todo";
  colour?: string;
  /** Its place in the row, for landing one after another. */
  i?: number;
};
/**
 * An ink stamp. Done ones are pressed onto the paper a little crooked, with small gaps where the ink did not take.
 * Those still to come are only a dashed place. It lands once for each opening of the app, then stays still.
 */
export const InkStamp = React.memo(function InkStamp({ id, shape = "round", top, big, bottom, size, state = "done", colour, i = 0 }: InkStampProps) {
  const { c, calm } = useLook();
  const seed = seedOf(id);
  const done = state === "done";
  const ink = done ? (colour ?? c.word) : state === "todo" ? c.soft : c.word;
  const [play] = React.useState(() => done && !calm && !landed.has(id));
  const v = useSharedValue(play ? 0 : 1);
  React.useEffect(() => {
    landed.add(id);
    if (play) v.set(withDelay(240 + Math.min(i, 9) * 90, withTiming(1, { duration: 260, easing: SPRING })));
  }, [id, play, i, v]);
  const move = useAnimatedStyle(() => ({ opacity: Math.min(1, v.value * 2), transform: [{ scale: 1.7 - 0.7 * v.value }] }));
  const turn = done ? (rnd(seed, 3) - 0.5) * 22 : 0;
  const outer = shape === "box" ? box(seed, 6) : shape === "flower" ? ring(seed, 44, 32, 2.6) : ring(seed, 45);
  const inner = shape === "box" ? box(seed + 1, 12) : ring(seed + 1, shape === "flower" ? 36 : 38.5);
  const len = big.length;
  const bigSize = len <= 1 ? 42 : len <= 2 ? 34 : len <= 4 ? 25 : len <= 7 ? 16 : len <= 9 ? 13 : 11;
  const y = top && bottom ? 48 + bigSize * 0.41 : top ? 70 : bottom ? 56 : 50 + bigSize * 0.36;
  const w = state === "next" ? 4.4 : done ? 4 : 2.6;
  return (
    <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" style={[{ width: size, height: size }, move]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <G transform={`rotate(${turn} 50 50)`} opacity={done ? 0.94 : 1}>
          <Path d={outer} fill="none" stroke={ink} strokeWidth={w} strokeDasharray={state === "todo" || state === "sent" ? "7 6" : undefined} opacity={state === "todo" ? 0.6 : 1} />
          {done ? <Path d={inner} fill="none" stroke={ink} strokeWidth={1.4} /> : null}
          {top ? (
            <SvgText x={50} y={big.length > 4 ? 40 : 28} fill={ink} fontFamily={font.stamp} fontSize={10.5} letterSpacing={0.4} textAnchor="middle">
              {top}
            </SvgText>
          ) : null}
          <SvgText x={50} y={y} fill={ink} fontFamily={font.stamp} fontSize={bigSize} letterSpacing={-0.02 * bigSize} textAnchor="middle">
            {big}
          </SvgText>
          {bottom ? (
            <SvgText x={50} y={big.length > 4 ? 72 : 77} fill={ink} fontFamily={font.bold} fontSize={11.5} textAnchor="middle">
              {bottom}
            </SvgText>
          ) : null}
          {done ? Array.from({ length: 15 }, (_, k) => <Circle key={k} cx={10 + rnd(seed, 20 + k) * 80} cy={10 + rnd(seed, 50 + k) * 80} r={0.5 + rnd(seed, 80 + k) * 1.1} fill={c.card} />) : null}
        </G>
      </Svg>
    </Animated.View>
  );
});

/** Stamps side by side, as many as fit, each with its own words for the screen reader. */
export function StampGrid({ children, size, gap = 6 }: { children: React.ReactNode; size: number; gap?: number }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap, rowGap: Math.max(gap, size * 0.07) }}>{children}</View>;
}
