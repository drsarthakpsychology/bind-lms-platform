import * as React from "react";

import { createStore } from "@/lib/store";
import type { Action } from "@/next/connections";
import { later, takeBack, undoStore } from "@/next/undo";

/**
 * A switch that moves at once and is sent after the 10 seconds of Undo. What he chose lies over the server's answer
 * until the server has it, so a list that is fetched again meanwhile never moves it back. Pressing it back within
 * the 10 seconds is the same as Undo: nothing is sent at all.
 */
const over = createStore<Record<string, unknown>>({});
const waiting = new Map<string, number>();

export function useFlips<V>(): (key: string, server: V) => V {
  const s = over.use((x) => x);
  return React.useCallback((key: string, server: V) => (s[key] === undefined ? server : (s[key] as V)), [s]);
}

export function flip<V>(o: { key: string; to: V; from: V; word: string; note?: string; run: () => Promise<unknown>; /** Puts the new value into the saved answer, before the list comes again. */ keep: () => void; changes?: Action }): void {
  const before = waiting.get(o.key);
  if (before !== undefined && undoStore.get().list.some((w) => w.id === before)) {
    takeBack(before);
    waiting.delete(o.key);
    return;
  }
  const lay = (v: V | undefined) => over.set({ [o.key]: v });
  waiting.set(
    o.key,
    later({
      word: o.word,
      note: o.note,
      changes: o.changes ?? "settings.change",
      show: () => lay(o.to),
      back: () => {
        waiting.delete(o.key);
        lay(undefined);
      },
      run: async () => {
        await o.run();
        o.keep();
        lay(undefined);
        waiting.delete(o.key);
      },
    }),
  );
}
