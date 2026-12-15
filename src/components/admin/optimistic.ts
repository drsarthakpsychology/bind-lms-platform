"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSaveState } from "@/components/ds/save";

/**
 * Admin rows that answer on the tap (round 15, R25). Two small hooks on top of
 * the kit's useSaveState (src/components/ds/save.tsx):
 *
 *   useOptimisticSave  one value (a switch, a stage, a status). The new value
 *                      shows at once, the save runs, and on failure the value
 *                      falls back by itself and `error` holds a plain line.
 *                      A second tap while it waits sends nothing.
 *   useRowPatches      a list (bulk lock, delete, mark done). Patches sit over
 *                      the server rows until the refreshed rows arrive; a row
 *                      whose save failed is dropped from the patches, so it
 *                      goes back to what the server has.
 *
 * Neither changes what the server action checks: the screen only shows the
 * answer it expects a moment earlier.
 */
export function useOptimisticSave<T>(value: T) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const save = useSaveState();
  // What the server has: the prop, or the last value it accepted until the refreshed page arrives.
  const [saved, setSaved] = React.useState(value);
  const [seen, setSeen] = React.useState(value);
  if (!Object.is(seen, value)) {
    setSeen(value);
    setSaved(value);
  }
  const [shown, show] = React.useOptimistic(saved);
  const busy = isPending || save.pending;

  function commit(next: T, action: () => Promise<unknown> | unknown, { refresh = true }: { refresh?: boolean } = {}) {
    if (busy) return;
    startTransition(async () => {
      show(next);
      const ok = await save.run(action);
      if (ok) {
        startTransition(() => setSaved(next));
        if (refresh) router.refresh();
      }
    });
  }

  return { shown, commit, busy, status: save.status, error: save.error, reset: save.reset };
}

export function useRowPatches<V>(source: unknown) {
  const [patches, setPatches] = React.useState<ReadonlyMap<string, V>>(() => new Map());
  const [seen, setSeen] = React.useState(source);
  if (seen !== source) {
    // Fresh rows from the server: they are the truth now.
    setSeen(source);
    setPatches(new Map());
  }
  const set = React.useCallback((ids: Iterable<string>, v: V) => {
    setPatches((p) => {
      const n = new Map(p);
      for (const id of ids) n.set(id, v);
      return n;
    });
  }, []);
  const drop = React.useCallback((ids: Iterable<string>) => {
    setPatches((p) => {
      const n = new Map(p);
      for (const id of ids) n.delete(id);
      return n;
    });
  }, []);
  return { patches, set, drop };
}

/** The plain line for a bulk run where some rows did not save. */
export function someFailed(what: string, ok: number, bad: number): string {
  return `${what}: ${ok}. ${bad} did not save and went back to how ${bad === 1 ? "it was" : "they were"}.`;
}
