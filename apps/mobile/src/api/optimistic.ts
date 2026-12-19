import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Show a change at once in a saved answer, before the server has replied.
 * Returns the way back: call it when the server refuses, and the screen shows
 * what it showed before (and reads the true state again, in the background).
 *
 * A read of the same answer that is on its way is stopped first, so an older
 * reply cannot land on top of the change. Nothing saved yet: nothing changes.
 */
export function showNow<D>(qc: QueryClient, queryKey: QueryKey, patch: (old: D) => D): () => void {
  void qc.cancelQueries({ queryKey }).catch(() => undefined);
  const before = qc.getQueryData<D>(queryKey);
  if (before === undefined) return () => undefined;
  qc.setQueryData<D>(queryKey, patch(before));
  return () => {
    qc.setQueryData<D>(queryKey, before);
    void qc.invalidateQueries({ queryKey });
  };
}
