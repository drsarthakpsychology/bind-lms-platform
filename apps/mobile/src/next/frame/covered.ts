import * as React from "react";

import { createStore } from "@/lib/store";

/**
 * A page that stands over the whole app came by itself (closed for repairs, paused): what plays under it must stop
 * and save its place, because the page under it is still there and never hears of it otherwise.
 */
export const coverStore = createStore<{ on: boolean }>({ on: false });

export function useCovered(fn: () => void): void {
  const on = coverStore.use((s) => s.on);
  const latest = React.useRef(fn);
  React.useEffect(() => {
    latest.current = fn;
  });
  React.useEffect(() => {
    if (on) latest.current();
  }, [on]);
}
