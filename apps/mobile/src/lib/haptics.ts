import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { feelIsQuiet } from "./quiet";
import { settingsStore } from "./settings";
import { sound } from "./sound";

/**
 * The app's one vibration helper: small and soft, for moments that matter.
 *   select   picking a choice (an answer, a switch, a chip, a stepper)
 *   tap      pressing the main button, a long press, a vote
 *   success  a right answer, a save that landed, a scan done
 *   wrong    a wrong answer, a wrong PIN
 *   warn     something failed, or is about to be removed
 * Not for opening a screen, switching tabs, expanding a row or scrolling.
 *
 * One switch in Settings (Vibration). Silent in a timed test, while reading and
 * while marking attendance (`useQuietFeel`, src/lib/quiet.ts). Android uses the
 * phone's own touch engine, so it is short and crisp and follows the phone's own
 * setting; the vibration motor is never used. Each moment is also passed to
 * `sound` (src/lib/sound.ts), so a screen says once what happened.
 */
export type HapticKind = "select" | "tap" | "success" | "wrong" | "warn";

type A = Haptics.AndroidHaptics;
const AH = Haptics.AndroidHaptics;
const I = Haptics.ImpactFeedbackStyle;
const N = Haptics.NotificationFeedbackType;

/** One native call. Android effects name a fallback for phones older than Android 11. */
export type HapticPlan = { via: "selection" } | { via: "impact"; style: Haptics.ImpactFeedbackStyle } | { via: "notification"; type: Haptics.NotificationFeedbackType } | { via: "engine"; type: A; fallback?: A };

const IOS: Record<HapticKind, HapticPlan> = {
  select: { via: "selection" },
  tap: { via: "impact", style: I.Soft },
  success: { via: "notification", type: N.Success },
  wrong: { via: "impact", style: I.Rigid },
  warn: { via: "notification", type: N.Warning },
};
const ANDROID: Record<HapticKind, HapticPlan> = {
  select: { via: "engine", type: AH.Clock_Tick },
  tap: { via: "engine", type: AH.Virtual_Key },
  success: { via: "engine", type: AH.Confirm, fallback: AH.Clock_Tick },
  wrong: { via: "engine", type: AH.Reject, fallback: AH.Context_Click },
  warn: { via: "engine", type: AH.Long_Press },
};

/** What a kind becomes on a platform; null means nothing plays. */
export function planHaptic(kind: HapticKind, os: string = Platform.OS): HapticPlan | null {
  return os === "ios" ? IOS[kind] : os === "android" ? ANDROID[kind] : null;
}

/** A pick or a press right after another one is dropped, so a slider drag or quick taps never buzz in a row. */
export const SELECT_GAP_MS = 80;
let last = 0;

const quiet = (p: Promise<void>) => p.catch(() => undefined);
function run(p: HapticPlan): void {
  if (p.via === "selection") void quiet(Haptics.selectionAsync());
  else if (p.via === "impact") void quiet(Haptics.impactAsync(p.style));
  else if (p.via === "notification") void quiet(Haptics.notificationAsync(p.type));
  else {
    const fb = p.fallback;
    void Haptics.performAndroidHapticsAsync(p.type).catch(() => (fb ? quiet(Haptics.performAndroidHapticsAsync(fb)) : undefined));
  }
}

function play(kind: HapticKind): void {
  if (feelIsQuiet()) return;
  const now = Date.now();
  if ((kind === "select" || kind === "tap") && now - last < SELECT_GAP_MS) return;
  last = now;
  sound[kind]();
  if (!settingsStore.get().haptics) return;
  const plan = planHaptic(kind);
  if (plan) run(plan);
}

export const haptic = {
  /** Picking a choice: an answer option, a switch, a chip, a stepper. Not navigation. */
  select: () => play("select"),
  /** The main button, a long press, a vote. */
  tap: () => play("tap"),
  /** Right answer, saved, scan done. */
  success: () => play("success"),
  /** Wrong answer, wrong PIN. */
  wrong: () => play("wrong"),
  /** Something failed, time is nearly up, or something is about to be removed. */
  warn: () => play("warn"),
};

/** For tests: forget the last haptic time. */
export function resetHapticGap(): void {
  last = 0;
}
