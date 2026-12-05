"use client";

import * as React from "react";

/**
 * Marks an element `data-live` while it is on screen AND the tab is showing.
 * CSS uses that to run a loop only when someone can see it (the loop is
 * paused, not removed, so it picks up where it stopped).
 *
 *   once   set data-live the first time it comes into view and keep it: for
 *          a one-shot that should play when the student reaches it.
 *
 * No observer in the browser (very old, or a test): it is simply live.
 * Nothing here changes layout or blocks input.
 */
export function useLive<T extends Element>(ref: React.RefObject<T | null>, { once = false, margin = "0px" }: { once?: boolean; margin?: string } = {}): void {
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    let fired = false;
    const apply = () => {
      const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
      if (once) {
        if (seen && !hidden && !fired) {
          fired = true;
          el.setAttribute("data-live", "");
        }
        return;
      }
      if (seen && !hidden) el.setAttribute("data-live", "");
      else el.removeAttribute("data-live");
    };
    if (typeof IntersectionObserver === "undefined") {
      seen = true;
      apply();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        seen = entries.some((e) => e.isIntersecting);
        apply();
        if (once && fired) io.disconnect();
      },
      { rootMargin: margin, threshold: once ? 0.35 : 0 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", apply);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
  }, [ref, once, margin]);
}
