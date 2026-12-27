import { cohortStore } from "@/clinic/api";
import { settleBatch } from "@/next/undo";

/** Longer than this he does not wait for a slow server. */
const PATIENCE = 8000;
let last = 0;

/** Another batch, for every page of his side. What he just did to this one is sent first, so it never lands in the other. */
export function chooseBatch(id: string | null): void {
  const mine = ++last;
  const set = () => {
    if (mine === last) cohortStore.set({ id });
  };
  const wait = cohortStore.get().id === id ? null : settleBatch();
  if (!wait) return set();
  void Promise.race([wait, new Promise((r) => setTimeout(r, PATIENCE))]).then(set, set);
}

/**
 * OPD shows one batch at a time. A card or a student of another batch must open on that batch, or he would look at
 * the wrong list. `running`: with one running batch there is nothing to choose, and nothing is filtered.
 */
export function focusBatch(id: string | null | undefined, running: number): void {
  if (!id || running < 2 || cohortStore.get().id === id) return;
  chooseBatch(id);
}
