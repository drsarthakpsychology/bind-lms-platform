import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

import type { HapticKind } from "./haptics";
import { settingsStore } from "./settings";

/**
 * The app's one sound helper, in the same shape as `haptic`: small and soft,
 * under half a second (made by scripts/make-sounds.py).
 *
 * Screens never call this: `haptic` passes every moment on, after its own
 * rules (nothing in a timed test, while reading or while marking attendance).
 * Owner rules kept here: off until switched on in Settings; follows the
 * phone's silent mode on both platforms; mixes with music instead of stopping
 * it; never at the clinic, in a lecture, in the calm and self check pages, or where a voice is being recorded.
 */
const FILES: Record<HapticKind, number> = {
  select: require("../../assets/sounds/select.wav"),
  tap: require("../../assets/sounds/tap.wav"),
  success: require("../../assets/sounds/success.wav"),
  wrong: require("../../assets/sounds/wrong.wav"),
  warn: require("../../assets/sounds/warn.wav"),
};

/** Places where the phone stays quiet even with sounds on. */
const QUIET = /^\/(admin\/)?(clinic|lecture|assignment|interview|calm|selfcheck|lab|journal)(\/|$)/;
export const quietPlace = (path: string): boolean => QUIET.test(path);

let quiet = false;
let ready = false;
const players = new Map<HapticKind, AudioPlayer>();

/** The screen in front changed (app/_layout.tsx). A lecture or a recording sets its own sound mode, so ours is set again after one. */
export function soundPlace(path: string): void {
  quiet = quietPlace(path);
  if (quiet) ready = false;
}

async function play(kind: HapticKind): Promise<void> {
  if (quiet || !settingsStore.get().sounds) return;
  try {
    if (!ready) {
      await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers", allowsRecording: false, shouldPlayInBackground: false });
      ready = true;
    }
    let p = players.get(kind);
    if (!p) players.set(kind, (p = createAudioPlayer(FILES[kind])));
    else await p.seekTo(0);
    p.play();
  } catch {
    // A phone that cannot play it stays silent: the screen already shows what happened.
  }
}

export const sound: Record<HapticKind, () => void> = {
  select: () => void play("select"),
  tap: () => void play("tap"),
  success: () => void play("success"),
  wrong: () => void play("wrong"),
  warn: () => void play("warn"),
};
