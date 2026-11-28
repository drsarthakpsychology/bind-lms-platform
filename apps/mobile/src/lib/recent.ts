import * as React from "react";

import { prefs } from "./storage";
import { createStore } from "./store";

/**
 * A short "recently opened" list kept on this phone (newest first), for the
 * Practise hub (what you opened, the last Exam Prep subject) and the medicine
 * library (Recently opened). Loaded once per list; writes are fire and forget.
 */
export type Recent = {
  /** Put `id` first. */
  add: (id: string) => void;
  /** Take `id` off the list. */
  remove: (id: string) => void;
  /** The ids, newest first; empty until loaded. */
  use: () => string[];
};

/** Every list made so far, so a sign-out can empty them (src/lib/sign-out-clean.ts). */
const made: Array<() => void> = [];
/** Signed out: what the last account opened, pinned or saved is not shown to the next. */
export function forgetRecents(): void {
  made.forEach((fn) => fn());
}
/** Where every list is kept on the phone: `vibha.recent.<name>`. */
export const RECENT_PREFIX = "vibha.recent.";

export function recentList(name: string, max = 8): Recent {
  const key = `${RECENT_PREFIX}${name}`;
  const store = createStore<{ ids: string[]; loaded: boolean }>({ ids: [], loaded: false });
  // Emptied, and counted as read: the saved copy is being removed.
  made.push(() => store.set({ ids: [], loaded: true }));
  const load = () => {
    if (store.get().loaded) return;
    store.set({ loaded: true });
    void prefs
      .get(key)
      .then((v) => {
        const saved = v ? (JSON.parse(v) as unknown) : [];
        if (!Array.isArray(saved)) return;
        // Ids added before the read finished stay first.
        const now = store.get().ids;
        store.set({ ids: [...now, ...saved.filter((x): x is string => typeof x === "string" && !now.includes(x))].slice(0, max) });
      })
      .catch(() => undefined);
  };
  return {
    add: (id) => {
      load();
      const ids = [id, ...store.get().ids.filter((x) => x !== id)].slice(0, max);
      store.set({ ids });
      void prefs.set(key, JSON.stringify(ids)).catch(() => undefined);
    },
    remove: (id) => {
      load();
      const ids = store.get().ids.filter((x) => x !== id);
      store.set({ ids });
      void prefs.set(key, JSON.stringify(ids)).catch(() => undefined);
    },
    use: () => {
      React.useEffect(load, []);
      return store.use((s) => s.ids);
    },
  };
}

/** Practise rows opened from the hub, by the server's row id. */
export const recentPractise = recentList("practise");
/** Exam Prep subjects opened, by subject id. */
export const recentPrep = recentList("prep", 3);
/** What was searched for, newest first (Search's start screen). */
export const recentSearches = recentList("searches", 6);
/** Medicine pages opened, by medicine id. */
export const recentMedicines = recentList("medicines", 3);
