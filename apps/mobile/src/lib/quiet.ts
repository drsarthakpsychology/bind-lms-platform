import { useIsFocused } from "expo-router";
import * as React from "react";

/** How many screens in front ask for quiet. */
let holds = 0;

/** No vibration and no sound right now. */
export const feelIsQuiet = (): boolean => holds > 0;

/**
 * No vibration or sound while this screen is in front: a timed test, reading,
 * marking attendance (owner rule, 23 Dec 2026). A screen opened on top of it
 * feels normal again.
 */
export function useQuietFeel(on = true): void {
  const quiet = useIsFocused() && on;
  React.useLayoutEffect(() => {
    if (!quiet) return;
    holds += 1;
    return () => {
      holds -= 1;
    };
  }, [quiet]);
}
