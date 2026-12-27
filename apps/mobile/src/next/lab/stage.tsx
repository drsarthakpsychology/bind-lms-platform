import * as React from "react";
import { AccessibilityInfo, AppState, Platform, Pressable, View, type LayoutChangeEvent } from "react-native";

import { haptic } from "@/lib/haptics";
import { Rings, ShapeMark } from "@/lab/practical/figures";
import type { Stim } from "@/lab/practical/types";
import { T, useLook } from "@/next/kit";
import { lifted } from "@/next/kit/card";
import { font, radius } from "@/next/kit/tokens";

/** A stimulus always stands on white, so its colours are the same by day and by night. */
export const PAPER = "#ffffff";
export const PAPER_INK = "#10131f";
const PAPER_SOFT = "#6d7386";

export function Paper({ children, h = 200, testID }: { children?: React.ReactNode; h?: number; testID?: string }) {
  const l = useLook();
  return (
    <View testID={testID} style={[{ height: h, borderRadius: radius, backgroundColor: PAPER, alignItems: "center", justifyContent: "center", overflow: "hidden" }, lifted(l)]}>
      {children}
    </View>
  );
}
/** One big thing on the paper: a digit, a word. It is simply there; a task about time must not be softened by movement. */
export function Big({ children, size = 96, colour = PAPER_INK, live, caps }: { children: string; size?: number; colour?: string; live?: boolean; caps?: boolean }) {
  return (
    <T accessibilityLiveRegion={live ? "assertive" : undefined} center style={{ fontFamily: font.bold, fontSize: size, lineHeight: Math.round(size * 1.1), color: colour, letterSpacing: caps ? 1 : -size * 0.02, textTransform: caps ? "uppercase" : undefined }}>
      {children}
    </T>
  );
}
export const Cross = () => (
  <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Big size={40} colour={PAPER_SOFT}>
      +
    </Big>
  </View>
);

/** What a trial shows. `onDrawn` says it is laid out: only then may the clock start. */
export function StimPaper({ stim, visible, covered, drawKey, onDrawn, h = 200 }: { stim: Stim; visible: boolean; covered: boolean; drawKey: string; onDrawn: (e: LayoutChangeEvent) => void; h?: number }) {
  return (
    <Paper h={h}>
      {!visible ? (
        <Cross />
      ) : (
        <View key={drawKey} testID="lab-stim" onLayout={onDrawn} style={{ width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {stim.t === "word" ? (
            <Big size={54} colour={stim.ink} caps>
              {stim.text}
            </Big>
          ) : stim.t === "shape" ? (
            <View style={{ width: 160, height: 160, alignItems: "center", justifyContent: "center" }}>
              <View style={{ position: "absolute", inset: 0 }}>
                <ShapeMark shape={stim.shape} size={160} color={PAPER_INK} strokeWidth={4} />
              </View>
              <View style={{ transform: [{ translateY: stim.shape === "triangle" ? 20 : 0 }] }}>
                <Big size={stim.shape === "star" ? 13 : 17} caps>
                  {stim.text}
                </Big>
              </View>
            </View>
          ) : stim.t === "rings" ? (
            <View style={{ width: "92%", height: "88%" }}>
              <Rings gaps={stim.gaps} covered={covered} color={PAPER_INK} />
            </View>
          ) : null}
        </View>
      )}
    </Paper>
  );
}

/**
 * An answer of a timed task. It counts when the finger comes down, not when it goes up, so the time a finger rests
 * is never added. That is why it is not the kit's button, which answers when the finger leaves.
 */
export function Pad({ onDown, label, children, off, round, lit, testID }: { onDown: () => void; label: string; children?: React.ReactNode; off?: boolean; round?: boolean; lit?: boolean; testID?: string }) {
  const l = useLook();
  const { c } = l;
  return (
    <Pressable
      testID={testID}
      disabled={off}
      onPressIn={onDown}
      // A screen reader has no finger that comes down: its tap arrives here.
      onAccessibilityTap={onDown}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off }}
      style={({ pressed }) => [
        round ? { width: "100%", aspectRatio: 1, borderRadius: 999, borderWidth: 3, borderColor: c.ink, backgroundColor: lit ? c.blue : "transparent" } : { flexGrow: 1, minHeight: 68, borderRadius: radius, backgroundColor: pressed ? c.tint : c.card, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 8, opacity: off ? 0.5 : 1 },
        round ? null : lifted(l),
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Calls `onAway` when the app leaves the front. */
export function useAway(on: boolean, onAway: () => void): void {
  const ref = React.useRef(onAway);
  React.useEffect(() => {
    ref.current = onAway;
  });
  React.useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") ref.current();
    });
    return () => sub.remove();
  }, [on]);
}
/** iPhone does not read live regions, so the item is said there too; Android keeps the live region. */
export function useSay(text: string): void {
  React.useEffect(() => {
    if (text && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}
export const tick = () => haptic.select();
