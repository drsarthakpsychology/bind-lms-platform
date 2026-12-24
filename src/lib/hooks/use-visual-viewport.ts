"use client";

import * as React from "react";

/**
 * useKeyboardViewport: the part of the screen the phone keyboard leaves free.
 *
 * iPhone Safari does not shrink the page when the keyboard opens; it lays the
 * keyboard over the bottom and may pan the page up. `window.visualViewport`
 * is the only honest measure of what is still visible. A full-screen overlay
 * (search, a form) sets its `top` and `height` from this so its last rows and
 * buttons stay above the keyboard.
 *
 * Returns null when nothing is covered (no keyboard, a desktop, the server),
 * so callers keep their normal CSS and desktop renders exactly as before.
 * Touch screens only: on a mouse screen a pinch zoom also shrinks the visual
 * viewport, and that must not resize overlays.
 */
export type KeyboardViewport = { top: number; height: number; inset: number };

function subscribe(onChange: () => void): () => void {
  const vv = typeof window !== "undefined" ? window.visualViewport : null;
  if (!vv) return () => {};
  vv.addEventListener("resize", onChange);
  vv.addEventListener("scroll", onChange);
  return () => {
    vv.removeEventListener("resize", onChange);
    vv.removeEventListener("scroll", onChange);
  };
}

/** Pure: what the keyboard covers, or null when under ~80px (a toolbar, rounding). */
export function keyboardViewport(
  innerHeight: number,
  vv: { height: number; offsetTop: number; scale?: number } | null | undefined,
  coarse: boolean,
): KeyboardViewport | null {
  // Zoomed in with two fingers also shrinks it; that is not a keyboard.
  if (!vv || !coarse || (vv.scale ?? 1) > 1.1) return null;
  const inset = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
  if (inset < 80) return null;
  return { top: Math.round(vv.offsetTop), height: Math.round(vv.height), inset };
}

// A string snapshot so React compares by value (an object would re-render forever).
function snapshot(): string {
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const k = keyboardViewport(window.innerHeight, window.visualViewport, coarse);
  return k ? `${k.top}:${k.height}:${k.inset}` : "";
}
const onServer = () => "";

export function useKeyboardViewport(): KeyboardViewport | null {
  const s = React.useSyncExternalStore(subscribe, snapshot, onServer);
  if (!s) return null;
  const [top, height, inset] = s.split(":").map(Number);
  return { top, height, inset };
}

/** Sheets and pop-ups: the field being typed in stays in sight when the keyboard takes its room. */
export function useFieldInSight(content: React.RefObject<HTMLElement | null>, kb: KeyboardViewport | null): void {
  const height = kb?.height ?? 0;
  React.useEffect(() => {
    if (!height) return;
    const field = document.activeElement;
    if (field && content.current?.contains(field)) field.scrollIntoView?.({ block: "nearest" });
  }, [content, height]);
}

/**
 * Lock the page behind an overlay while `active`, restoring what was there.
 * iOS ignores `overflow: hidden` on body alone, so html is locked too.
 */
export function useBodyScrollLock(active: boolean): void {
  React.useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const prevBody = document.body.style.overflow;
    const prevHtml = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
    };
  }, [active]);
}
