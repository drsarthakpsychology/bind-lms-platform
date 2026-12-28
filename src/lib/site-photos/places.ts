import "server-only";
import { Children, createElement, Fragment, isValidElement, type FunctionComponent, type ReactNode } from "react";
import { Home } from "@/components/front/home";
import { page } from "@/components/front/menu";
import { withPhotos, type PhotoId } from "@/components/front/photos";
import { firstFacts, frontView, MEDIA } from "@/lib/front/facts";
import { FRONT_PAGES, type FrontPath } from "@/lib/front/pages";

/**
 * On which pages of the public website each picture stands. Asked of the pages
 * themselves, so nobody keeps a second list: every part of a page is called
 * once and says which pictures it wants (`asked` in photos.ts). Nothing is drawn.
 */
function call(node: ReactNode): void {
  Children.forEach(node, (x) => {
    if (!isValidElement<{ children?: ReactNode }>(x)) return;
    if (typeof x.type === "function") call((x.type as (p: object) => ReactNode)(x.props));
    else if (typeof x.type === "string" || x.type === Fragment) call(x.props.children);
  });
}

let kept: Map<PhotoId, string[]> | null = null;
/** Picture to page names, in the order of the pages. */
export function photoPlaces(): Map<PhotoId, string[]> {
  if (kept) return kept;
  const v = frontView(firstFacts(Date.now()), Date.now());
  const bodies: [string, ReactNode][] = [["Home", createElement(Home, { v, media: MEDIA })]];
  for (const path of Object.keys(FRONT_PAGES) as FrontPath[]) {
    const p: { body: FunctionComponent<{ v: typeof v }>; word?: string } = FRONT_PAGES[path];
    bodies.push([page(path)?.word ?? p.word ?? path, createElement(p.body, { v })]);
  }
  const out = new Map<PhotoId, string[]>();
  for (const [name, body] of bodies) {
    const asked = new Set<string>();
    withPhotos({ base: "", have: [], asked }, () => call(body));
    for (const id of asked) out.set(id as PhotoId, [...(out.get(id as PhotoId) ?? []), name]);
  }
  return (kept = out);
}
