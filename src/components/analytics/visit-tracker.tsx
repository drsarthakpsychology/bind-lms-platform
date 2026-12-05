"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { createVisitTimer, FLUSH_EVERY_MS, type VisitSlice } from "@/lib/analytics/visit-timer";

function post(slice: VisitSlice) {
  const payload = JSON.stringify(slice);
  try {
    if (navigator.sendBeacon?.("/api/visit", new Blob([payload], { type: "application/json" }))) return;
  } catch {
    /* fall through */
  }
  void fetch("/api/visit", { method: "POST", body: payload, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

/**
 * Reports time on each page. A page change sends nothing by itself; finished
 * pages are sent together every 5 minutes while the tab is visible, and when
 * the tab is hidden or closed. Renders nothing.
 */
export function VisitTracker() {
  const pathname = usePathname();
  const timerRef = React.useRef<ReturnType<typeof createVisitTimer> | null>(null);

  React.useEffect(() => {
    const timer = createVisitTimer({ now: Date.now, send: post, visible: document.visibilityState === "visible", path: pathname });
    timerRef.current = timer;
    const tick = window.setInterval(() => timer.tick(), FLUSH_EVERY_MS);
    const onVis = () => (document.visibilityState === "hidden" ? timer.hidden() : timer.visible());
    const onHide = () => timer.stop();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      timer.stop();
      timerRef.current = null;
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
    };
    // Started once; page changes go through setPath below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    timerRef.current?.setPath(pathname);
  }, [pathname]);

  return null;
}
