"use client";

import * as React from "react";

/**
 * The phone's Back key (or a swipe back) closes what is open on top of the
 * page first: a sheet, a pop-up, our own full screen. Only the next Back
 * leaves the page. One place for all of them; the shared Sheet and Dialog use
 * it already, anything else that covers the page calls useBackCloses().
 *
 * How: opening adds one extra history entry for the same page, so Back lands
 * on that page again instead of the one before, and the top layer is closed.
 * Closing with a button does NOT go back in history: that would race with a
 * link or a router.push pressed in the same sheet and undo it. The extra entry
 * is left, used again by the next sheet, and stepped over when Back meets it.
 *
 * Each entry carries `back: { id, d }` in its state: id is one page's chain, d
 * how many extra entries deep it is (0 is the page itself).
 */

type Mark = { id: string; d: number };
export type BackLayer = { isOpen: () => boolean; close: () => void };

const KEY = "__vibhaBack";
const layers: BackLayer[] = [];
/** The entry we are on, as far as Back is concerned. A popstate only tells where it landed. */
let here: Mark | null = null;
let installed = false;

function markOf(state: unknown): Mark | null {
  const m = (state as Record<string, unknown> | null)?.[KEY] as Mark | undefined;
  return m && typeof m.id === "string" && typeof m.d === "number" ? m : null;
}
const openLayers = () => layers.filter((l) => l.isOpen());

/** Make sure there is one extra entry for every open layer. */
function sync() {
  const count = openLayers().length;
  let mark = markOf(window.history.state);
  if (count && !mark) {
    mark = { id: Math.random().toString(36).slice(2), d: 0 };
    window.history.replaceState({ ...window.history.state, [KEY]: mark }, "");
  }
  while (mark && mark.d < count) {
    mark = { id: mark.id, d: mark.d + 1 };
    window.history.pushState({ ...window.history.state, [KEY]: mark }, "");
  }
  if (mark) here = mark;
}

function onPop(e: PopStateEvent) {
  const from = here;
  const to = markOf(e.state);
  here = to;
  // Only a step back inside one page's own chain is ours. Everything else is a real page change.
  if (!from || !to || from.id !== to.id || to.d >= from.d) return;
  const top = openLayers().at(-1);
  if (!top) {
    // An entry left behind by a sheet that was closed with a button: go on to the page before.
    window.history.back();
    return;
  }
  // The page itself does not change, so the router need not hear of it.
  e.stopImmediatePropagation();
  top.close();
  // A layer that may not close now (it is saving) is still open: Back must meet it again.
  window.setTimeout(sync, 0);
}

function install() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  here = markOf(window.history.state);
  // Capture: before the router's own listener.
  window.addEventListener("popstate", onPop, true);
  // A refresh rewrites the entry's state without our mark; keep it while the page is the same.
  const replace = window.history.replaceState.bind(window.history);
  window.history.replaceState = (data: unknown, unused: string, url?: string | URL | null) => {
    const mark = markOf(window.history.state);
    const same = url == null || new URL(String(url), window.location.href).pathname === window.location.pathname;
    replace(mark && same && !markOf(data) ? { ...(data as object | null), [KEY]: mark } : data, unused, url);
  };
}
// At load, so an entry left from before a reload is known too.
install();

function addLayer(layer: BackLayer): () => void {
  layers.push(layer);
  sync();
  return () => {
    const i = layers.indexOf(layer);
    if (i >= 0) layers.splice(i, 1);
  };
}

/** While `open`, Back calls `close` instead of leaving the page. */
export function useBackCloses(open: boolean, close: () => void): void {
  const latest = React.useRef(close);
  React.useEffect(() => {
    latest.current = close;
  });
  React.useEffect(() => {
    if (!open) return;
    return addLayer({ isOpen: () => true, close: () => latest.current() });
  }, [open]);
}

/**
 * For Radix content (Sheet, Dialog): draw it inside the content. Back does what
 * Escape does, so whatever is open highest closes first and a pop-up that
 * refuses Escape refuses Back too.
 */
export function BackCloses({ content }: { content: React.RefObject<HTMLElement | null> }): null {
  React.useEffect(
    () =>
      addLayer({
        // The content stays in the page while it slides away.
        isOpen: () => content.current?.dataset.state === "open",
        close: () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: false, cancelable: true })),
      }),
    [content],
  );
  return null;
}

function put<T>(ref: React.Ref<T> | undefined, el: T | null): void {
  if (typeof ref === "function") ref(el);
  else if (ref) ref.current = el;
}

/** One ref for the shared part and one for the caller, on the same element. */
export function useSharedRef<T extends HTMLElement>(outer: React.Ref<T> | undefined): [React.RefObject<T | null>, React.RefCallback<T>] {
  const inner = React.useRef<T | null>(null);
  const set = React.useCallback(
    (el: T | null) => {
      put(inner, el);
      put(outer, el);
    },
    [outer],
  );
  return [inner, set];
}
