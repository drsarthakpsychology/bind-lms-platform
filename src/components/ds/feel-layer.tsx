"use client";

import * as React from "react";
import { haptic } from "@/lib/haptics";

/**
 * The small tap under the finger for the parts that move you around: tiles,
 * rows and the menus. One listener for the whole app; buttons that mean
 * something (an answer, a save) call haptic() themselves.
 */
export function FeelLayer() {
  React.useEffect(() => {
    const on = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a.ds-tile, .bottom-tabs a, .ds-press-row, [data-ds-tab]")) haptic("tap");
    };
    document.addEventListener("click", on, { capture: true, passive: true });
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
