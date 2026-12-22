import * as ScreenCapture from "expo-screen-capture";
import * as React from "react";
import { Platform } from "react-native";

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
 * iPhone: the system blanks them. Each reason to block is its own key, so the
 * lecture stays blocked for an admin whatever the account's rule says.
 */
export type CaptureState = { phase: Phase; me: Pick<Me, "role" | "testMode"> | null; viewingAsStudent: boolean; testStudent: boolean };

export function mayCapture(s: CaptureState): boolean {
  if (s.phase === "loading" || s.phase === "visitor" || !s.me) return false;
  if (s.viewingAsStudent || s.testStudent || s.me.testMode?.as === "student") return false;
  return s.me.role === "admin";
}

/** Block (or stop blocking) for one reason. Never throws: a phone without the module only loses the block. */
export function setCaptureBlock(key: string, blocked: boolean): void {
  if (Platform.OS === "web") return;
  try {
    void (blocked ? ScreenCapture.preventScreenCaptureAsync(key) : ScreenCapture.allowScreenCaptureAsync(key)).catch(() => undefined);
  } catch {
    /* the module is missing in this build */
  }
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
