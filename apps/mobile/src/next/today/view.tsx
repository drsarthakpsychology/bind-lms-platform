import * as React from "react";

import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { Segmented } from "@/next/kit";

/** One by one, or all below each other. Chosen once for each page and kept on this phone. */
export type Way = "one" | "list";
type Ways = { queue: Way; messages: Way };
const KEY = "vibha.next.ways.v1";
const FIRST: Ways = { queue: "one", messages: "list" };
export const wayOfPage = createStore<Ways>(FIRST);

let read = false;
/** Read when the first pages open, so that the page he goes to is already the right one. */
export function useWays(): void {
  React.useEffect(() => {
    if (read) return;
    read = true;
    void prefs
      .get(KEY)
      .then((raw) => {
        const s = raw ? (JSON.parse(raw) as Partial<Ways>) : {};
        const ok = (w: unknown): w is Way => w === "one" || w === "list";
        wayOfPage.set({ ...(ok(s.queue) ? { queue: s.queue } : null), ...(ok(s.messages) ? { messages: s.messages } : null) });
      })
      .catch(() => undefined);
  }, []);
}
export function chooseWay(page: keyof Ways, way: Way): void {
  read = true;
  wayOfPage.set({ [page]: way });
  void prefs.set(KEY, JSON.stringify(wayOfPage.get())).catch(() => undefined);
}

/** The switch on top of a page. */
export function WaySwitch({ way, onChange }: { way: Way; onChange: (w: Way) => void }) {
  return <Segmented items={["One by one", "List"]} on={way === "one" ? 0 : 1} onChange={(i) => onChange(i ? "list" : "one")} label="How you want to see them" testID="way" />;
}
