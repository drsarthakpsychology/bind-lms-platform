import * as React from "react";

/**
 * Only one 3D model is live at a time: the one nearest the middle of the
 * screen. The others show their last picture. Phones allow few 3D canvases,
 * and each one costs battery.
 */
type Entry = { el: Element; ratio: number };
const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
let live: string | null = null;
let io: IntersectionObserver | null = null;

function choose() {
  let best: string | null = null;
  let score = -Infinity;
  const mid = window.innerHeight / 2;
  for (const [id, e] of entries) {
    if (e.ratio <= 0) continue;
    const r = e.el.getBoundingClientRect();
    // how much of the box shows, then how near the middle it is; the live one keeps its place unless clearly beaten
    const s = Math.min(1, e.ratio * 1.6) - Math.abs((r.top + r.bottom) / 2 - mid) / window.innerHeight + (id === live ? 0.25 : 0);
    if (s > score) { score = s; best = id; }
  }
  if (best !== live) {
    live = best;
    listeners.forEach((f) => f());
  }
}

/** True while this box is the one that may draw in 3D. */
export function useLive(ref: React.RefObject<Element | null>, want: boolean): boolean {
  const id = React.useId();
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !want) return;
    if (typeof IntersectionObserver === "undefined") {
      entries.set(id, { el, ratio: 1 });
      choose();
      return () => { entries.delete(id); choose(); };
    }
    io ??= new IntersectionObserver((list) => {
      for (const x of list) for (const e of entries.values()) if (e.el === x.target) e.ratio = x.isIntersecting ? Math.max(0.01, x.intersectionRatio) : 0;
      choose();
    }, { threshold: [0, 0.15, 0.35, 0.6, 0.85, 1] });
    entries.set(id, { el, ratio: 0 });
    io.observe(el);
    return () => { io?.unobserve(el); entries.delete(id); choose(); };
  }, [id, ref, want]);
  return React.useSyncExternalStore(
    (f) => { listeners.add(f); return () => { listeners.delete(f); }; },
    () => live === id,
    () => false,
  );
}
