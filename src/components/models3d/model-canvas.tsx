"use client";

import * as React from "react";
import type { ModelKind, ModelStates } from "./core";
import type { Colors, Model, Viewer } from "./core/viewer";

/**
 * One 3D model on a canvas. three.js and the model load only when this
 * mounts. Turn with one finger, tap a part; arrow keys turn it too.
 */
export type ModelCanvasProps<K extends ModelKind> = {
  kind: K;
  state: ModelStates[K];
  colors: Colors;
  still?: boolean;
  onPick?: (id: string | null) => void;
  onReady?: () => void;
  /** 3D could not start or was lost: show the drawing instead. */
  onFail?: () => void;
  onTurn?: () => void;
  /** The last picture, handed over when the model leaves the stage. */
  onLeave?: (picture: string | null) => void;
  /** Lets the page ask for the starting view again. */
  homeRef?: React.RefObject<(() => void) | null>;
  label: string;
};

export default function ModelCanvas<K extends ModelKind>(p: ModelCanvasProps<K>) {
  const holder = React.useRef<HTMLDivElement>(null);
  const overlay = React.useRef<HTMLDivElement>(null);
  const viewer = React.useRef<Viewer | null>(null);
  const model = React.useRef<Model<ModelStates[K]> | null>(null);
  const latest = React.useRef(p);
  React.useLayoutEffect(() => { latest.current = p; });
  const { kind, colors, still } = p;
  const paint = `${colors.fg}|${colors.card}|${colors.brand}|${colors.primary}|${colors.danger}`;

  React.useEffect(() => {
    const box = holder.current, o = overlay.current;
    if (!box || !o) return;
    // a fresh canvas each time: one that has given up its 3D context can never draw again
    const c = document.createElement("canvas");
    c.setAttribute("style", "display:block;width:100%;height:100%;touch-action:none;cursor:grab");
    box.appendChild(c);
    let gone = false;
    let ready = false;
    let v: Viewer | null = null;
    let ro: ResizeObserver | null = null;
    const fail = () => { if (!gone) latest.current.onFail?.(); };
    const hidden = () => v?.setPaused(document.hidden);
    (async () => {
      const [{ Viewer: Stage }, { mountModel }] = await Promise.all([import("./core/viewer"), import("./core")]);
      if (gone) return;
      v = new Stage({ canvas: c, overlay: o, colors: latest.current.colors, still, onPick: (id) => latest.current.onPick?.(id), onLost: fail, onTurn: () => latest.current.onTurn?.() });
      viewer.current = v;
      v.size(c.clientWidth, c.clientHeight);
      const m = await mountModel(kind, v);
      if (gone) return;
      model.current = m;
      m.show(latest.current.state);
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => v?.size(c.clientWidth, c.clientHeight));
        ro.observe(c);
      }
      document.addEventListener("visibilitychange", hidden);
      const homeRef = latest.current.homeRef;
      if (homeRef) homeRef.current = () => m.home();
      requestAnimationFrame(() => { if (!gone) { ready = true; latest.current.onReady?.(); } });
    })().catch(fail);
    return () => {
      gone = true;
      ro?.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      if (ready) latest.current.onLeave?.(v?.snapshot() ?? null);
      v?.dispose();
      c.remove();
      viewer.current = null;
      model.current = null;
    };
    // a new look (light or dark) starts the model again with the new colours
  }, [kind, still, paint]);

  React.useEffect(() => { model.current?.show(p.state); }, [p.state]);

  const key = (e: React.KeyboardEvent) => {
    const step: Record<string, [number, number]> = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] };
    const s = step[e.key];
    if (!s || !viewer.current) return;
    e.preventDefault();
    viewer.current.turn(s[0], s[1]);
    p.onTurn?.();
  };
  return (
    <div className="relative h-full w-full" tabIndex={0} role="img" aria-label={`${p.label} Turn it with the arrow keys.`} onKeyDown={key}>
      <div ref={holder} className="h-full w-full" />
      <div ref={overlay} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  );
}
