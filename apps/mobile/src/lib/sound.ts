import type { HapticKind } from "./haptics";

/**
 * Sound, in the same shape as `haptic`. It plays nothing yet: there are no
 * sound files in the app, so there is no switch for it in Settings either.
 *
 * Screens never call this: `haptic` passes every moment on, after its own
 * rules (nothing in a timed test, while reading or while marking attendance).
 * When the sounds are made, `play` is the only place to fill in, with these
 * owner rules: small and soft; off until switched on in Settings; follows the
 * phone's silent mode; never at the clinic or in class.
 */
function play(_kind: HapticKind): void {
  /* no sounds yet */
}

export const sound: Record<HapticKind, () => void> = {
  select: () => play("select"),
  tap: () => play("tap"),
  success: () => play("success"),
  wrong: () => play("wrong"),
  warn: () => play("warn"),
};
