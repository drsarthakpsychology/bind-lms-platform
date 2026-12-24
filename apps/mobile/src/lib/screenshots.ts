import * as ScreenCapture from "expo-screen-capture";
import * as React from "react";
import { Platform } from "react-native";

import { isCaptured, onCaptureChange } from "../../modules/capture-guard/src";
import type { Me } from "@/api/contract";
import type { Phase } from "@/auth/session";

/**
 * Screenshots and screen recording (owner rule, 23 Dec 2026).
 *
 * A full admin may take them everywhere except the lecture video. Everyone
 * else may not: students, lectures-only accounts, view-only admins, visitors,
 * an admin looking at the student side, and the phone while it is the test
 * student. Until it is known who is signed in, they are blocked.
 *
 * Android: FLAG_SECURE (black pictures, blank in the recent-apps list).
 * iPhone: the system blanks them, and the app switcher shows a blur. Each reason to block is its own key, so the
 * lecture stays blocked for an admin whatever the account's rule says.
 */
export type CaptureState = { phase: Phase; me: Pick<Me, "role" | "testMode"> | null; viewingAsStudent: boolean; testStudent: boolean };

export function mayCapture(s: CaptureState): boolean {
  if (s.phase === "loading" || s.phase === "visitor" || !s.me) return false;
  if (s.viewingAsStudent || s.testStudent || s.me.testMode?.as === "student") return false;
  return s.me.role === "admin";
}

/** The reasons to block that hold right now. */
const wanted = new Set<string>();
const RETRY_MS = 500;
const RETRIES = 60;

/**
 * Asks the phone to block, and asks again for half a minute while it says no. The first
 * call comes before the app's window exists: iPhone refuses it then, and the module
 * ignores a second call for the same reason while the first is waiting, so without this
 * the app would stay open to screenshots.
 */
function block(key: string, tries = 0): void {
  try {
    void ScreenCapture.preventScreenCaptureAsync(key).catch(() => {
      if (wanted.has(key) && tries < RETRIES) setTimeout(() => wanted.has(key) && block(key, tries + 1), RETRY_MS);
    });
  } catch {
    /* the module is missing in this build */
  }
}

/** iPhone: a full blur over the app in the app switcher while anything is blocked. Android's block already does this. */
let covered = false;
function coverSwitcher(): void {
  const on = wanted.size > 0;
  if (Platform.OS !== "ios" || on === covered) return;
  covered = on;
  try {
    void (on ? ScreenCapture.enableAppSwitcherProtectionAsync(1) : ScreenCapture.disableAppSwitcherProtectionAsync()).catch(() => undefined);
  } catch {
    /* the module is missing in this build */
  }
}

/** Block (or stop blocking) for one reason. Never throws: a phone without the module only loses the block. */
export function setCaptureBlock(key: string, blocked: boolean): void {
  if (Platform.OS === "web") return;
  if (blocked) {
    wanted.add(key);
    block(key);
  } else {
    wanted.delete(key);
    try {
      void ScreenCapture.allowScreenCaptureAsync(key).catch(() => undefined);
    } catch {
      /* the module is missing in this build */
    }
  }
  coverSwitcher();
}

/**
 * iPhone: AirPlay would send the bare video to a TV, without the watermark and past the
 * screenshot block. Off for every lecture and material. (Mirroring the whole screen is
 * caught by modules/capture-guard.) Android has no such setting.
 */
export function keepVideoOnPhone(player: { allowsExternalPlayback?: boolean }): void {
  if (Platform.OS === "ios") player.allowsExternalPlayback = false;
}

/** True while the iPhone screen is recorded or mirrored. Always false on Android, whose block blanks recordings. */
export function useScreenCaptured(): boolean {
  const [on, setOn] = React.useState(isCaptured);
  React.useEffect(() => {
    const sub = onCaptureChange(setOn);
    return () => sub.remove();
  }, []);
  return on;
}

/** The account's rule, for the whole app. Goes once in the root layout. */
export function useScreenshotRule(s: CaptureState): void {
  const allowed = mayCapture(s);
  React.useLayoutEffect(() => setCaptureBlock("app", !allowed), [allowed]);
}

/** Kept a moment after the video leaves, so the closing animation is never captured with the picture in it. */
export const VIDEO_RELEASE_MS = 800;
let holds = 0;

/** While a protected video is on screen: blocked for everyone, admins too. */
export function useVideoCaptureBlock(): void {
  React.useLayoutEffect(() => {
    holds += 1;
    setCaptureBlock("lecture", true);
    return () => {
      setTimeout(() => {
        holds -= 1;
        if (holds === 0) setCaptureBlock("lecture", false);
      }, VIDEO_RELEASE_MS);
    };
  }, []);
}
