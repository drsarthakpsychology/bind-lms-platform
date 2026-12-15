import * as React from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, G, Line, Path, Polygon, Rect } from "react-native-svg";

import { T } from "@/ds";
import { finite } from "@/lib/svg-safe";
import { fonts, layout, useTheme } from "@/theme";
import type { ShapeId, Stim } from "./types";

/**
 * What a trial shows, drawn the website's way (src/components/lab/practical/stimuli.tsx).
 * Stimuli sit on the paper card so ink colours read the same in light and dark.
 */

const STAR = "50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38";

export function ShapeMark({ shape, size, color, strokeWidth = 6 }: { shape: ShapeId; size: number; color: string; strokeWidth?: number }) {
  const common = { fill: "none", stroke: color, strokeWidth, strokeLinejoin: "round" as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {shape === "circle" ? <Circle cx={50} cy={50} r={42} {...common} /> : null}
      {shape === "square" ? <Rect x={9} y={9} width={82} height={82} {...common} /> : null}
      {shape === "triangle" ? <Polygon points="50,8 94,90 6,90" {...common} /> : null}
      {shape === "star" ? <Polygon points={STAR} {...common} /> : null}
    </Svg>
  );
}

/** The grid of rings for signal detection. A gap of -1 is a closed ring; otherwise the gap's angle in degrees. */
export function Rings({ gaps, covered, color }: { gaps: readonly number[]; covered: boolean; color: string }) {
  const cols = 4;
  const rows = Math.ceil(gaps.length / cols);
  const r = 15;
  const c = 2 * Math.PI * r;
  const gap = 9;
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${cols * 56} ${rows * 56}`}>
      {gaps.map((g, i) => {
        const cx = (i % cols) * 56 + 28;
        const cy = Math.floor(i / cols) * 56 + 28;
        if (covered)
          return (
            <G key={i} stroke={color} strokeWidth={3}>
              <Circle cx={cx} cy={cy} r={r} fill="none" />
              <Path d={`M ${cx - 20} ${cy - 20} L ${cx + 20} ${cy + 20} M ${cx + 20} ${cy - 20} L ${cx - 20} ${cy + 20} M ${cx - 22} ${cy} L ${cx + 22} ${cy} M ${cx} ${cy - 22} L ${cx} ${cy + 22}`} />
            </G>
          );
        return <Circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={3} strokeDasharray={g < 0 ? undefined : [c - gap, gap]} rotation={g < 0 ? 0 : finite(g)} origin={`${cx}, ${cy}`} />;
      })}
    </Svg>
  );
}

/** The Müller-Lyer figure: the standard with outward fins on top, the plain line the student sets below. */
export function MullerFigure({ standard, value, color }: { standard: number; value: number; color: string }) {
  const cx = 170;
  const f = 20;
  const v = finite(value, standard);
  const fins = (x: number, dir: 1 | -1) => `M ${x} 45 l ${dir * f} ${-f} M ${x} 45 l ${dir * f} ${f}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 340 150" accessibilityLabel="A line with fins above a plain line. Change the plain line until the two look equal.">
      <G stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round">
        <Line x1={cx - standard / 2} y1={45} x2={cx + standard / 2} y2={45} />
        <Path d={fins(cx - standard / 2, -1)} />
        <Path d={fins(cx + standard / 2, 1)} />
        <Line x1={cx - v / 2} y1={115} x2={cx + v / 2} y2={115} />
      </G>
    </Svg>
  );
}

/** What a screen reader hears for a stimulus (the untimed version). */
export function stimWords(s: Stim): string {
  switch (s.t) {
    case "word":
      return `The word ${s.text}, in ${s.inkName} ink.`;
    case "shape":
      return `The word ${s.text}, inside a ${s.shape}.`;
    case "lamp":
      return s.of === 1 ? "The lamp is lit." : `Lamp ${s.lit + 1} of ${s.of} is lit.`;
    case "rings":
      return s.target >= 0 ? "One ring has a gap." : "No ring has a gap.";
    case "squares":
      return `${s.cells.length} squares: ${s.names.join(", ")}.`;
    default:
      return "";
  }
}

/**
 * The panel a word, shape or ring display sits in, always the same height so
 * nothing jumps. `onDrawn` fires once the stimulus has been laid out on
 * screen (its onLayout), which is when the trial's clock may start.
 */
export function StimPanel({ stim, visible, covered, drawKey, onDrawn, h = 200 }: { stim: Stim; visible: boolean; covered: boolean; drawKey: string; onDrawn: (e: LayoutChangeEvent) => void; h?: number }) {
  const c = useTheme();
  return (
    <View style={{ height: h, borderRadius: layout.radiusLg, backgroundColor: c.paper, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {!visible ? (
        <T maxFontSizeMultiplier={1} style={{ fontFamily: fonts.big, fontSize: 40, lineHeight: 44, color: c.onPaperMuted }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          +
        </T>
      ) : (
        <View key={drawKey} testID="lab-stim" onLayout={onDrawn} style={{ width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {stim.t === "word" ? (
            <T maxFontSizeMultiplier={1} style={{ fontFamily: fonts.big, fontSize: 52, lineHeight: 58, letterSpacing: 1, textTransform: "uppercase", color: stim.ink }}>
              {stim.text}
            </T>
          ) : stim.t === "shape" ? (
            <View style={{ width: 160, height: 160, alignItems: "center", justifyContent: "center" }}>
              <View style={{ position: "absolute", inset: 0 }}>
                <ShapeMark shape={stim.shape} size={160} color={c.onPaper} strokeWidth={4} />
              </View>
              <T maxFontSizeMultiplier={1} style={{ fontFamily: fonts.big, fontSize: stim.shape === "star" ? 13 : 16, lineHeight: 20, textTransform: "uppercase", color: c.onPaper, transform: [{ translateY: stim.shape === "triangle" ? 20 : 0 }] }}>
                {stim.text}
              </T>
            </View>
          ) : stim.t === "rings" ? (
            <View style={{ width: "92%", height: "88%" }}>
              <Rings gaps={stim.gaps} covered={covered} color={c.onPaper} />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}
