import { router } from "expo-router";

import { prefetchRoute, pushOnce } from "@/api/prefetch";
import { createStore } from "@/lib/store";

/**
 * Opening pages. `open` pushes a page once per tap; from a pressed card it grows into the page
 * (the signature movement, drawn by `GrowHost` in the frame). `openTab` changes the tab, `goBack` goes back.
 */
export type Rect = { x: number; y: number; w: number; h: number };
export const growStore = createStore<{ id: number; rect: Rect | null; colour: string; radius: number; at: number }>({ id: 0, rect: null, colour: "#fff", radius: 8, at: 0 });
/** A page that is opened this soon after a card was pressed grew out of it. */
const FRESH_MS = 600;
export const isGrowing = (now = Date.now()): boolean => !!growStore.get().rect && now - growStore.get().at < FRESH_MS;

type Measured = { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void };
export type From = { node: Measured | null | undefined; colour: string; radius?: number };

function push(href: string): void {
  if (pushOnce(href)) prefetchRoute(href);
}

export function open(href: string, from?: From | null): void {
  const node = from?.node;
  if (!node?.measureInWindow) return push(href);
  let gone = false;
  const go = (rect: Rect | null) => {
    if (gone) return;
    gone = true;
    if (rect && from) growStore.set((s) => ({ id: s.id + 1, rect, colour: from.colour, radius: from.radius ?? 8, at: Date.now() }));
    push(href);
  };
  try {
    node.measureInWindow((x, y, w, h) => go(w > 0 && h > 0 && [x, y, w, h].every(Number.isFinite) ? { x, y, w, h } : null));
  } catch {
    go(null);
  }
  // A card that cannot say where it is must never hold up the tap.
  setTimeout(() => go(null), 32);
}

/** Change the tab: the page changes at once, nothing is stacked. */
export function openTab(href: string): void {
  router.navigate(href);
}

/** One page back; `home` when the page was opened by itself (a notice, a link). */
export function goBack(home = "/"): void {
  if (router.canGoBack()) router.back();
  else router.replace(home);
}
