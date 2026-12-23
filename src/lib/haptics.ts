"use client";

import { isCalmPath } from "@/components/navigation/sections";
import { readFeel } from "@/lib/feel/prefs";
import { playSound } from "@/lib/feel/sound";

/**
 * What a press feels and sounds like. One call for both, so every screen gives
 * the same answer: `haptic("tap" | "success" | "warning")`.
 *
 * Vibration: Android phones (iPhone browsers have none, so nothing happens
 * there), on until switched off. Sound: off until switched on. Both switches
 * are in Settings. Silent while reading, in a mock test and while marking or
 * scanning attendance (isCalmPath). Never the only answer: the screen always
 * shows the result too. Call it from a press.
 */
type HapticPattern = "tap" | "success" | "warning";

const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 8,
  success: [15, 40, 25],
  warning: [30, 60, 30],
};
const SOUND = { tap: "tap", success: "good", warning: "bad" } as const;

export function haptic(pattern: HapticPattern = "tap"): void {
  try {
    if (typeof window === "undefined" || isCalmPath(window.location.pathname)) return;
    if ("vibrate" in navigator && readFeel("vibration")) navigator.vibrate(PATTERNS[pattern]);
    playSound(SOUND[pattern]);
  } catch {
    /* unsupported: ignore */
  }
}
