import { notifyManager, type Query } from "@tanstack/react-query";

import { queryClient } from "@/api/queries";

/**
 * While an action waits or is on its way, what it changed on the screen lies over the server's answer. A list that is
 * fetched again in that time still holds the old value: here the change is laid over it again, so it never jumps back.
 *
 *   const o = lay(show)   does `show` and remembers which answers it changed
 *   o.done()              the server has it: the change is part of the answer now
 *   o.off(back)           taken back: `back` runs, and what was fetched meanwhile stands there again
 */
type Layer = { show: () => void; touched: Set<string> };
let layers: Layer[] = [];
/** The answers that are covered, as they are without any layer. */
const under = new Map<string, unknown>();
const cache = () => queryClient.getQueryCache();
const dataOf = (hash: string): unknown => cache().get(hash)?.state.data;
function put(hash: string, data: unknown): void {
  const q = cache().get(hash);
  if (q && q.state.data !== data && data !== undefined) queryClient.setQueryData(q.queryKey, data, { updatedAt: q.state.dataUpdatedAt });
}

let drawing = false;
/** All covered answers from the ground up: the server's words, then every layer in the order of the taps. */
function draw(list: readonly Layer[] = layers): void {
  drawing = true;
  try {
    notifyManager.batch(() => {
      for (const [hash, data] of under) put(hash, data);
      for (const l of list) if (l.touched.size) l.show();
    });
  } finally {
    drawing = false;
  }
}
function forget(): void {
  for (const hash of [...under.keys()]) if (!layers.some((l) => l.touched.has(hash))) under.delete(hash);
}

let listening = false;
function listen(): void {
  if (listening) return;
  listening = true;
  cache().subscribe((e) => {
    if (drawing || e.type !== "updated" || e.action.type !== "success" || e.action.manual) return;
    const hash = e.query.queryHash;
    if (!under.has(hash)) return;
    under.set(hash, (e.query as Query).state.data);
    draw();
  });
}

export function lay(show: () => void): { done: () => void; off: (back?: () => void) => void } {
  listen();
  const before = new Map(cache().getAll().map((q) => [q.queryHash, q.state.data] as const));
  const layer: Layer = { show, touched: new Set() };
  show();
  for (const q of cache().getAll()) {
    if (!before.has(q.queryHash) || before.get(q.queryHash) === q.state.data || before.get(q.queryHash) === undefined) continue;
    layer.touched.add(q.queryHash);
    if (!under.has(q.queryHash)) under.set(q.queryHash, before.get(q.queryHash));
  }
  layers.push(layer);
  const mine = () => layers.includes(layer);
  return {
    done: () => {
      if (!mine()) return;
      const rest = layers.filter((l) => l !== layer);
      if (layer.touched.size && rest.some((l) => [...l.touched].some((h) => layer.touched.has(h)))) {
        // It is the server's word now: part of the ground, under the others.
        draw([layer]);
        for (const h of layer.touched) under.set(h, dataOf(h));
        layers = rest;
        draw();
      } else layers = rest;
      forget();
    },
    off: (back) => {
      if (!mine()) return void back?.();
      layers = layers.filter((l) => l !== layer);
      back?.();
      if (layer.touched.size) draw();
      forget();
    },
  };
}
/** For tests. */
export const resetLayers = (): void => {
  layers = [];
  under.clear();
};
