"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { MaterialWatermark } from "./material-watermark";

const MAX = 4;
const clamp = (z: number) => Math.min(MAX, Math.max(1, z));
const apart = (t: React.TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

const button = "inline-flex h-11 min-w-11 items-center justify-center rounded-md border-2 border-border bg-background text-foreground hover:bg-accent";

/**
 * A lecture picture. 100% is the whole picture in the box. Zoomed in, the
 * picture is really larger inside a scrolling box, so the browser itself moves
 * it (finger, wheel, arrow keys) and every edge can be reached. The watermark
 * sits outside that box: it stays on top and never scrolls away.
 */
export function ImageViewer({ signedUrl, title, watermarkLabel }: { signedUrl: string; title: string; watermarkLabel: string }) {
  const [zoom, setZoom] = React.useState(1);
  /** The picture's own size, and the room for it. */
  const [natural, setNatural] = React.useState<{ w: number; h: number } | null>(null);
  const [room, setRoom] = React.useState<{ w: number; h: number } | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const img = React.useRef<HTMLImageElement>(null);
  /** Two fingers down: how far apart they were, and the zoom at that moment. */
  const pinch = React.useRef<{ apart: number; zoom: number } | null>(null);
  /** The spot of the picture that must stay where it is on the screen through the next zoom. */
  const hold = React.useRef<{ x: number; y: number; u: number; v: number } | null>(null);

  React.useEffect(() => {
    // A picture from the browser's store can be ready before React listens for it.
    const i = img.current;
    if (i?.complete && i.naturalWidth) setNatural({ w: i.naturalWidth, h: i.naturalHeight });
    const el = box.current;
    if (!el) return;
    // offset sizes, so a scrollbar that comes and goes never changes the fit.
    const measure = () => setRoom({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const fit = natural && room?.w && room.h ? Math.min(1, room.w / natural.w, room.h / natural.h) : null;

  /** Zoom around a spot on the screen; without one, around the middle of the box. */
  function zoomTo(next: number, x?: number, y?: number) {
    const b = box.current?.getBoundingClientRect();
    const r = img.current?.getBoundingClientRect();
    if (b && r?.width && r.height) {
      const px = x ?? b.left + b.width / 2;
      const py = y ?? b.top + b.height / 2;
      hold.current = { x: px, y: py, u: (px - r.left) / r.width, v: (py - r.top) / r.height };
    }
    setZoom(clamp(next));
  }

  React.useLayoutEffect(() => {
    const h = hold.current;
    hold.current = null;
    const el = box.current;
    const r = img.current?.getBoundingClientRect();
    if (!h || !el || !r) return;
    el.scrollLeft += r.left + h.u * r.width - h.x;
    el.scrollTop += r.top + h.v * r.height - h.y;
  }, [zoom]);

  return (
    <div className="relative flex h-full flex-col">
      <MaterialWatermark label={watermarkLabel} />
      {/* The scrolling box is taken out of the flow, so a zoomed picture never stretches the page. */}
      <div className="relative min-h-[60dvh] flex-1 bg-muted/30">
        <div
          ref={box}
          role="group"
          aria-label={title}
          tabIndex={0}
          data-testid="picture-box"
          className="absolute inset-0 flex touch-pan-x touch-pan-y overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          onTouchStart={(e) => {
            if (e.touches.length === 2) pinch.current = { apart: apart(e.touches), zoom };
          }}
          onTouchMove={(e) => {
            const p = pinch.current;
            if (e.touches.length !== 2 || !p?.apart) return;
            const [a, b] = [e.touches[0], e.touches[1]];
            zoomTo(p.zoom * (apart(e.touches) / p.apart), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
          }}
          onTouchEnd={() => (pinch.current = null)}
          onTouchCancel={() => (pinch.current = null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- signed per-request URL */}
          <img
            ref={img}
            src={signedUrl}
            alt={title}
            draggable={false}
            onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => (zoom === 1 ? zoomTo(2, e.clientX, e.clientY) : zoomTo(1))}
            className={fit ? "m-auto block max-w-none shrink-0" : "m-auto block max-h-full max-w-full object-contain"}
            style={{
              ...(fit && natural ? { width: natural.w * fit * zoom, height: natural.h * fit * zoom } : {}),
              cursor: zoom > 1 ? "zoom-out" : "zoom-in",
            }}
          />
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 border-t-2 border-border bg-card px-3 py-2">
        <button type="button" onClick={() => zoomTo(zoom - 0.5)} aria-label="Zoom out" className={button}>
          <Minus className="size-4" aria-hidden />
        </button>
        <span aria-live="polite" className="w-12 text-center text-caption text-muted-foreground">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" onClick={() => zoomTo(zoom + 0.5)} aria-label="Zoom in" className={button}>
          <Plus className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => zoomTo(1)} className={`${button} px-3 text-sm font-semibold`}>
          Fit
        </button>
      </div>
    </div>
  );
}
