import { ROUTES, type RouteInfo } from "./routes";

/** Questions about addresses and about the pile of pages, without moving anything (open.ts moves). */
export type Pile = { key?: string; index?: number; routes: { key?: string; name: string; params?: object; state?: Pile }[] };

const plain = (href: string): string => (href.split(/[?#]/)[0] ?? "").replace(/\/+$/, "") || "/";
const FIRST = new Set(ROUTES.filter((r) => r.tab).map((r) => r.at));
/** One of the five first pages, with or without a question behind it ("/admin/opd?date=..."). */
export const isFirst = (href: string): boolean => FIRST.has(plain(href));
/** The pile that holds the first pages of an address. */
export const sideOf = (href: string): "(admin)" | "(lecture)" | "(student)" => (/^\/admin(\/|$)/.test(plain(href)) ? "(admin)" : /^\/lo(\/|$)/.test(plain(href)) ? "(lecture)" : "(student)");

/** The page in front, and whether it is one of the five first pages. */
export function frontOf(pile: Pile | undefined): { name: string; first: boolean } {
  let at = pile;
  let first = false;
  let name = "";
  while (at) {
    const r = at.routes[at.index ?? at.routes.length - 1];
    if (!r) break;
    name = r.name;
    if (r.name === "(tabs)" || r.name === "(student)" || r.name === "(lecture)") first = true;
    at = r.state;
  }
  return { name, first };
}

/** How many pages lie under the one in front. The tabs beside each other do not count. */
export function depthOf(pile: Pile): number {
  const i = pile.index ?? pile.routes.length - 1;
  const r = pile.routes[i];
  return i + (r?.name === "(admin)" && r.state ? depthOf(r.state) : 0);
}

const words = (path: string) => path.split("/").filter(Boolean);
/** The page of the list that an address opens: an exact name wins over one with a gap ("/prep/set" over "/prep/[subject]"). */
function routeOf(path: string): { route: RouteInfo; gaps: Record<string, string> } | null {
  const at = words(path);
  let best: { route: RouteInfo; gaps: Record<string, string>; n: number } | null = null;
  for (const route of ROUTES) {
    const of = words(route.at);
    if (of.length !== at.length) continue;
    const gaps: Record<string, string> = {};
    let n = 0;
    const fits = of.every((w, i) => {
      if (!w.startsWith("[")) return w === at[i];
      gaps[w] = at[i]!;
      n += 1;
      return true;
    });
    if (fits && (!best || n < best.n)) best = { route, gaps, n };
  }
  return best;
}

/**
 * Where Back goes when nothing is behind a page (it was opened from a link or a notice that started the app): the page
 * it belongs to. Null for the first pages: there Back leaves the app.
 */
export function parentOf(href: string, home: string): string | null {
  const path = plain(href);
  if (path === "/" || FIRST.has(path)) return null;
  const hit = routeOf(path);
  const back = hit?.route.back?.replace(/\[[^\]]+\]/g, (w) => hit.gaps[w] ?? w);
  return back && back !== path ? back : home;
}

/**
 * The page of this address lies behind the one in front: "same", or only the same kind of page about somebody or
 * something else ("other"). The router takes the second for the first and would write over it.
 */
export function behind(pile: Pile | undefined, href: string): "same" | "other" | null {
  const hit = routeOf(plain(href));
  if (!pile || !hit) return null;
  const name = (n: string) => `/${words(n).filter((w) => !/^\(.*\)$/.test(w)).join("/")}`.replace(/\/index$/, "");
  let found: "other" | null = null;
  for (let at: Pile | undefined = pile; at; at = at.routes[at.index ?? at.routes.length - 1]?.state) {
    for (const r of at.routes.slice(0, at.index ?? at.routes.length - 1)) {
      if (name(r.name) !== hit.route.at) continue;
      const p = (r.params ?? {}) as Record<string, unknown>;
      if (Object.entries(hit.gaps).every(([gap, v]) => String(p[gap.slice(1, -1)]) === decodeURIComponent(v))) return "same";
      found = "other";
    }
  }
  return found;
}
