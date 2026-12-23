import * as React from "react";
import { View, useWindowDimensions } from "react-native";

import { useMotionActive } from "@/motion";

/**
 * One live 3D model at a time: the first one well inside the screen. It keeps
 * its place until it leaves the screen, so scrolling does not flicker.
 */
let live: string | null = null;
const listeners = new Set<() => void>();
const set = (id: string | null) => {
  if (live === id) return;
  live = id;
  listeners.forEach((f) => f());
};
const CHECK_MS = 600;

/** `want`: may be live by itself. `force`: the student asked for this one. */
export function useLive(ref: React.RefObject<React.ComponentRef<typeof View> | null>, want: boolean, force: boolean): boolean {
  const id = React.useId();
  const active = useMotionActive();
  const { height } = useWindowDimensions();
  React.useEffect(() => {
    if (!(want || force) || !active) return;
    if (force) set(id);
    let on = true;
    const look = () => {
      const node = ref.current;
      if (!node || typeof node.measureInWindow !== "function") return;
      node.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        if (!on || !Number.isFinite(y) || !h) return;
        const seen = Math.min(height, y + h) - Math.max(0, y);
        if (live === id && seen < h * 0.15) set(null);
        else if (live === null && seen > h * 0.6) set(id);
      });
    };
    look();
    const t = setInterval(look, CHECK_MS);
    return () => {
      on = false;
      clearInterval(t);
      if (live === id) set(null);
    };
  }, [id, ref, want, force, active, height]);
  return React.useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    () => live === id,
    () => false,
  );
}
