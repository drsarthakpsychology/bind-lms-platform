"use client";

import * as React from "react";
import { REGION_COLOR, type RegionId } from "./brain-explorer-data";
import { cn } from "@/lib/utils";
import { EXTENT, hexToRgb, renderSlice, type Plane, type Slice } from "./brain-slice";

/**
 * A scan-like slice drawn on a canvas. Slices are cached, so scrolling back
 * and forth is instant after the first pass. The picture is decoration for
 * sighted students; the parts on the slice are always listed in words by
 * the scene that uses it.
 */

const cache = new Map<string, Slice>();
const colorOf = (id: RegionId) => hexToRgb(REGION_COLOR[id]);
export function getSlice(plane: Plane, u: number, tint: boolean, w = 160): Slice {
  const key = `${plane}|${u.toFixed(3)}|${tint}|${w}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const sl = renderSlice(plane, u, w, tint, colorOf);
  cache.set(key, sl);
  if (cache.size > 40) cache.delete(cache.keys().next().value as string);
  return sl;
}

/** The edges of each scan picture and the skull round it, in scene units of the real brain. */
export const SCAN_EXTENT: Record<Plane, { s: [number, number]; t: [number, number] }> = {
  axial: { s: [-1.7, 1.7], t: [-2, 2] },
  coronal: { s: [-1.7, 1.7], t: [-1.85, 1.6] },
  sagittal: { s: [-2, 2], t: [-1.85, 1.6] },
};
const SKULL = { c: [0, -0.02, 0] as [number, number, number], r: [1.92, 1.5, 1.52] as [number, number, number] };

type Scanner = (plane: Plane, u: number, tint: boolean) => Slice;
let scanner: Promise<Scanner> | null = null;
/** Slices cut from the real 3D brain. Loads the brain once; works without 3D graphics. */
function loadScanner(): Promise<Scanner> {
  scanner ??= Promise.all([import("@/components/models3d/core/brain-model"), import("@/components/models3d/core/scan")]).then(async ([m, { scan }]) => {
    const data = await m.loadBrain(true);
    const done = new Map<string, Slice>();
    return (plane, u, tint) => {
      const key = `${plane}|${u.toFixed(3)}|${tint}`;
      let hit = done.get(key);
      if (!hit) {
        hit = scan(data, plane, u, 280, tint, SCAN_EXTENT[plane], SKULL);
        done.set(key, hit);
        if (done.size > 30) done.delete(done.keys().next().value as string);
      }
      return hit;
    };
  });
  scanner.catch(() => { scanner = null; });
  return scanner;
}

/** The scan cutter once it is ready; "none" when it cannot load, so the simple drawing is used. */
export function useScanner(): Scanner | "none" | null {
  const [s, setS] = React.useState<{ run: Scanner } | "none" | null>(null);
  React.useEffect(() => {
    let on = true;
    if (!canDraw()) return;
    loadScanner().then((run) => on && setS({ run }), () => on && setS("none"));
    return () => { on = false; };
  }, []);
  return s === null || s === "none" ? s : s.run;
}

const canDraw = () => typeof navigator !== "undefined" && !/jsdom/i.test(navigator.userAgent);

export function SliceCanvas({ plane, u, tint, className, children }: { plane: Plane; u: number; tint: boolean; className?: string; children?: React.ReactNode }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const cut = useScanner();
  React.useEffect(() => {
    const c = ref.current;
    if (!c || !cut || !canDraw()) return;
    // draw on the next frame, so a fast slider only paints the latest slice
    const raf = requestAnimationFrame(() => {
      const sl = cut === "none" ? getSlice(plane, u, tint) : cut(plane, u, tint);
      c.width = sl.w;
      c.height = sl.h;
      c.getContext("2d")?.putImageData(new ImageData(sl.px, sl.w, sl.h), 0, 0);
    });
    return () => cancelAnimationFrame(raf);
  }, [plane, u, tint, cut]);
  return (
    <div className={cn("h-full w-full", className)}>
      <div className="relative h-full w-full overflow-hidden rounded-lg bg-black">
        {/* object-contain keeps the scan's true proportions in any box */}
        <canvas ref={ref} className="h-full w-full object-contain" aria-hidden />
        {plane !== "sagittal" ? (
          <>
            <span className="absolute left-1.5 top-1 text-xs font-bold text-white/85" aria-hidden>R</span>
            <span className="absolute right-1.5 top-1 text-xs font-bold text-white/85" aria-hidden>L</span>
          </>
        ) : (
          <>
            <span className="absolute left-1.5 top-1 text-xs font-bold text-white/85" aria-hidden>Front</span>
            <span className="absolute right-1.5 top-1 text-xs font-bold text-white/85" aria-hidden>Back</span>
          </>
        )}
        {children}
      </div>
    </div>
  );
}

/** Map a brain point to a percentage position on a slice image (for markers drawn over it). */
export function slicePct(plane: Plane, p: [number, number, number]): { left: number; top: number } {
  const ex = EXTENT[plane];
  const [s, t] = plane === "axial" ? [p[2], p[0]] : plane === "coronal" ? [p[2], p[1]] : [-p[0], p[1]];
  return { left: ((s - ex.s[0]) / (ex.s[1] - ex.s[0])) * 100, top: ((ex.t[1] - t) / (ex.t[1] - ex.t[0])) * 100 };
}
