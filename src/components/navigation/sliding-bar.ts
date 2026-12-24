"use client";

import * as React from "react";

/**
 * Phones: the top bar leaves with the page on the way down (all the room for
 * reading) and slides back in on the way up, so Search and the bell are never
 * a long scroll away. Styles: [data-top-bar] in globals.css.
 *
 *   flow     part of the page, as at the top
 *   away     above the screen, ready to come back
 *   back     slid in over the page
 *   leaving  slid in before, now sliding out
 */
export type BarState = "flow" | "away" | "back" | "leaving";

/** Pure. `up`: how far the page has gone up since it last went down. `busy`: something of the page is stuck to the top, or a field is being typed in. */
export function nextBar(now: BarState, at: { y: number; dy: number; up: number; height: number; busy: boolean }): BarState {
  if (at.y <= 0) return "flow";
  if (now === "flow") return at.y > at.height ? "away" : "flow";
  if (at.busy) return now === "back" ? "leaving" : now;
  if (at.dy > 0) return now === "back" ? "leaving" : now;
  return at.up > 24 ? "back" : now;
}

/** Is a bar of the page itself stuck at the top, under where ours would slide in? */
function topIsTaken(bar: HTMLElement): boolean {
  for (let el = document.elementFromPoint(window.innerWidth / 2, 3) as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
    if (el === bar) return false;
    if (/sticky|fixed/.test(getComputedStyle(el).position)) return true;
  }
  return false;
}

export function useSlidingBar(ref: React.RefObject<HTMLElement | null>, page: string): void {
  React.useEffect(() => {
    const bar = ref.current;
    const phone = typeof window.matchMedia === "function" ? window.matchMedia("(max-width: 767px)") : null;
    if (!bar || !phone) return;
    let state: BarState = "flow";
    let last = window.scrollY;
    let up = 0;
    let raf = 0;
    const set = (s: BarState) => {
      state = s;
      bar.dataset.topBar = s;
    };
    set("flow");
    const look = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - last;
      last = y;
      if (!phone.matches) return state === "flow" ? undefined : set("flow");
      if (!dy) return;
      up = dy < 0 ? up - dy : 0;
      const typing = document.activeElement?.matches?.("input, textarea, select, [contenteditable=true]") ?? false;
      const next = nextBar(state, { y, dy, up, height: bar.offsetHeight, busy: dy < 0 && up > 24 && (typing || (state !== "back" && topIsTaken(bar))) });
      if (next !== state) set(next);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(look);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, page]);
}
