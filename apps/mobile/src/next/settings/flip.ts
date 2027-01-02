import * as React from "react";

import { createStore } from "@/lib/store";
import type { Action } from "@/next/connections";
import { confirmed, later, type Question } from "@/next/undo";

/**
 * A switch that moves at once and is sent at once. What he chose lies over the server's answer until the server has it,
 * so a list that is fetched again meanwhile never moves it back. Pressing it again changes it back: the presses are
 * sent in order. `ask`: it takes something away from everybody, so it asks first and moves when the server has it.
 */
const over = createStore<Record<string, unknown>>({});
/** The newest press of each switch: only that one may take its value away again. */
const newest = new Map<string, number>();
let n = 0;

export function useFlips<V>(): (key: string, server: V) => V {
  const s = over.use((x) => x);
  return React.useCallback((key: string, server: V) => (s[key] === undefined ? server : (s[key] as V)), [s]);
}

export function flip<V>(o: { key: string; to: V; from: V; word: string; note?: string; run: () => Promise<unknown>; /** Puts the new value into the saved answer, before the list comes again. */ keep: () => void; changes?: Action; ask?: Question }): void {
  const changes = o.changes ?? "settings.change";
  if (o.ask) {
    void confirmed({
      policy: "settings.off",
      ask: o.ask,
      word: o.word,
      note: o.note,
      changes,
      run: async () => {
        await o.run();
        o.keep();
      },
    });
    return;
  }
  const mine = ++n;
  newest.set(o.key, mine);
  const lift = () => {
    if (newest.get(o.key) !== mine) return;
    newest.delete(o.key);
    over.set({ [o.key]: undefined });
  };
  over.set({ [o.key]: o.to });
  later({
    policy: "settings.switch",
    word: o.word,
    note: o.note,
    changes,
    back: lift,
    run: async () => {
      await o.run();
      if (newest.get(o.key) === mine) o.keep();
      lift();
    },
  });
}
