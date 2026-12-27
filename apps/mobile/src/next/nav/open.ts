import { router } from "expo-router";

import { prefetchRoute, pushOnce } from "@/api/prefetch";
import { createStore } from "@/lib/store";
import { behind, depthOf, frontOf, isFirst, parentOf, sideOf, type Pile } from "./place";

/**
 * Opening pages. Four moves, and nothing else (src/next/nav/README.md):
 *  - `open` puts a page on top; Back returns to where the press was. From a pressed card it grows into the page
 *    (the signature movement, drawn by `GrowHost` in the frame).
 *  - `goBack` takes the page in front away. With nothing behind it (a notice, a link) it opens the page it belongs to.
 *  - `openTab` goes to a first page for good: everything on top of the five first pages is put away.
 *  - `leaveTo` ends a page and goes on to another: back to it when it is already behind, else in the place of this one.
 */
export type Rect = { x: number; y: number; w: number; h: number };
export const growStore = createStore<{ id: number; rect: Rect | null; colour: string; radius: number; at: number }>({ id: 0, rect: null, colour: "#fff", radius: 8, at: 0 });
/** A page that is opened this soon after a card was pressed grew out of it. */
const FRESH_MS = 600;
export const isGrowing = (now = Date.now()): boolean => !!growStore.get().rect && now - growStore.get().at < FRESH_MS;

type Measured = { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void };
export type From = { node: Measured | null | undefined; colour: string; radius?: number };

/** The pages that are open now, given by the frame (root.tsx). Without it (a test of one page) the router moves alone. */
type Nav = { getRootState: () => unknown; dispatch: (action: { type: string; payload?: object; target?: string }) => void };
let nav: Nav | null = null;
export const giveNav = (n: Nav | null): void => void (nav = n);
const pile = (): Pile | undefined => {
  try {
    const all = (nav?.getRootState() as Pile | undefined) ?? undefined;
    // The router wraps the root layout in a page of its own.
    return all?.routes.length === 1 && all.routes[0]!.name === "__root" ? all.routes[0]!.state : all;
  } catch {
    return undefined;
  }
};

/**
 * The same address opened a second time is not a second page: the first one moves to the front, and Back still leads
 * to the page where the press was. A side of the app (a name in brackets) is not a page.
 */
export const oneOf = (name: string, params: object): string | undefined => {
  if (/(^|\/)\([^)]*\)$/.test(name)) return undefined;
  return `${name}?${JSON.stringify(Object.entries(params).filter(([k]) => k !== "screen" && k !== "params" && !k.startsWith("__")).sort(([a], [b]) => (a < b ? -1 : 1)))}`;
};

function push(href: string): void {
  // From one first page to another nothing is put on top: the tab changes, and Back changes it again.
  if (isFirst(href) && frontOf(pile()).first) return void (router.navigate(href), prefetchRoute(href));
  if (pushOnce(href, { dangerouslySingular: oneOf } as never)) prefetchRoute(href);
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

/** Puts away all that lies above the first pages of a side. False when that side is not open. */
export function toSide(side: string): boolean {
  const all = pile();
  const at = all ? all.routes.findIndex((r) => r.name === side) : -1;
  if (!all || at < 0) return false;
  const on = all.index ?? all.routes.length - 1;
  if (on > at) nav?.dispatch({ type: "POP", payload: { count: on - at }, target: all.key });
  return true;
}

/** The first page in front lies above other pages, not at the bottom. */
export function isPiled(): boolean {
  const all = pile();
  return !!all && depthOf(all) > 0;
}

/** To a first page for good: the pages above it are put away, so none of them comes back with Back. */
export function openTab(href: string): void {
  if (!isFirst(href)) return router.navigate(href);
  const side = sideOf(href);
  toSide(side);
  const all = pile();
  const mine = all?.routes.find((r) => r.name === side);
  // On a first page the tab changes. From a page above it `dismissTo` takes that page away too.
  if (!all || frontOf(mine ? { index: 0, routes: [mine] } : undefined).first) router.navigate(href);
  else router.dismissTo(href);
}

/** Ends this page and goes on: back to that address when it is behind, else it takes the place of this page. */
export function leaveTo(href: string): void {
  if (isFirst(href)) openTab(href);
  // Another session, another student: that page stays where it is, and this one goes in the place of the one in front.
  else if (behind(pile(), href) === "other") router.replace(href);
  else router.dismissTo(href);
}

/** One page back. With nothing behind (opened from a notice, a link): the page it belongs to, `home`. */
export function goBack(home = "/"): void {
  if (router.canGoBack()) router.back();
  else router.replace(home);
}

/** Android's Back on a page with nothing behind it: to the page it belongs to. False on a first page: the app closes. */
export function backFromLink(path: string, home: string): boolean {
  if (router.canGoBack()) return false;
  const to = parentOf(path, home);
  if (!to) return false;
  router.replace(to);
  return true;
}
