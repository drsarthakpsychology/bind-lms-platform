import * as React from "react";

import { onSignedOut } from "@/auth";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";

/**
 * What only this phone knows of a day: what is packed, that they are on the way, how long the way is.
 * Nobody else needs it, so it works without internet and is forgotten when the account signs out.
 */
export type Local = { packed: Record<string, string[]>; onWay: Record<string, true>; /** Minutes from home to the clinic. */ way: number; loaded: boolean };
const KEY = "vibha.next.day.v1";
const NONE: Local = { packed: {}, onWay: {}, way: 45, loaded: false };
export const localStore = createStore<Local>(NONE);
let reading: Promise<void> | null = null;

export function loadLocal(): Promise<void> {
  reading ??= prefs
    .get(KEY)
    .then((raw) => {
      const v = raw ? (JSON.parse(raw) as Partial<Local>) : {};
      localStore.set((s) => ({ packed: { ...v.packed, ...s.packed }, onWay: { ...v.onWay, ...s.onWay }, way: typeof v.way === "number" ? v.way : s.way, loaded: true }));
    })
    .catch(() => localStore.set({ loaded: true }));
  return reading;
}
function keep(): void {
  const { packed, onWay, way } = localStore.get();
  // Only the last few days: older ones are never read again.
  const last = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => b.localeCompare(a)).slice(0, 6));
  void prefs.set(KEY, JSON.stringify({ packed: last(packed), onWay: last(onWay), way })).catch(() => undefined);
}
export function pack(date: string, thing: string, on: boolean): void {
  localStore.set((s) => {
    const now = (s.packed[date] ?? []).filter((x) => x !== thing);
    return { packed: { ...s.packed, [date]: on ? [...now, thing] : now } };
  });
  keep();
}
export function setOnWay(date: string, on: boolean): void {
  localStore.set((s) => {
    const next = { ...s.onWay };
    if (on) next[date] = true;
    else delete next[date];
    return { onWay: next };
  });
  keep();
}
export function setWay(way: number): void {
  localStore.set({ way });
  keep();
}
export function useLocal(): Local {
  React.useEffect(() => void loadLocal(), []);
  return localStore.use((s) => s);
}
onSignedOut(() => {
  reading = null;
  localStore.set({ ...NONE });
  void prefs.remove(KEY).catch(() => undefined);
});
