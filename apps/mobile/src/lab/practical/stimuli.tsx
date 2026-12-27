import * as React from "react";
import { View, type LayoutChangeEvent } from "react-native";

import { T } from "@/ds";
import { fonts, layout, useTheme } from "@/theme";
import { Rings, ShapeMark } from "./figures";
import type { Stim } from "./types";

export { MullerFigure, Rings, ShapeMark, stimWords } from "./figures";

/**
 * What a trial shows, drawn the website's way (src/components/lab/practical/stimuli.tsx).
 * Stimuli sit on the paper card so ink colours read the same in light and dark.
 */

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
