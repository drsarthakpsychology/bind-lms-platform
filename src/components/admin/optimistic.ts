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
 *   useRowPatches      a list (bulk lock, delete, mark done). `set` shows a
 *                      patch over the server rows; `settle` says its save
 *                      worked, and the patch then stays until the next fresh
 *                      rows arrive; `drop` says it failed, and the row goes
 *                      back to what the server has at once.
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

  /** Show `next` now and save it. `then` hears whether it saved (to reopen an editor on failure). */
  function commit(next: T, action: () => Promise<unknown> | unknown, { refresh = true, then }: { refresh?: boolean; then?: (ok: boolean) => void } = {}) {
    if (busy) return;
    startTransition(async () => {
      show(next);
      const ok = await save.run(action);
      if (ok) {
        startTransition(() => setSaved(next));
        if (refresh) router.refresh();
      }
      then?.(ok);
    });
  }

  return { shown, commit, busy, status: save.status, error: save.error, reset: save.reset };
}

export function useRowPatches<V>(source: unknown) {
  // Each patch remembers whether its own save has finished. Fresh rows from the
  // server clear only the finished ones, so a refresh that lands while a save is
  // still running (the auto refresh, another row's save) does not flick the row
  // back; the rows that arrive after the save finished are the truth.
  // Each `set` gets its own token: settle and drop given that token touch the
  // row only while it still holds that same patch, so an older save that ends
  // late cannot settle or undo a newer change to the same row.
  const [entries, setEntries] = React.useState<ReadonlyMap<string, { v: V; done: boolean; t: number }>>(() => new Map());
  const tokens = React.useRef(0);
  const [seen, setSeen] = React.useState(source);
  if (seen !== source) {
    setSeen(source);
    let finished = false;
    for (const e of entries.values()) if (e.done) finished = true;
    if (finished) {
      const n = new Map<string, { v: V; done: boolean; t: number }>();
      for (const [id, e] of entries) if (!e.done) n.set(id, e);
      setEntries(n);
    }
  }
  const patches = React.useMemo(() => {
    const m = new Map<string, V>();
    for (const [id, e] of entries) m.set(id, e.v);
    return m as ReadonlyMap<string, V>;
  }, [entries]);
  /** Show `v` on these rows now; their save is running. Returns this save's token. */
  const set = React.useCallback((ids: Iterable<string>, v: V): number => {
    const t = ++tokens.current;
    setEntries((p) => {
      const n = new Map(p);
      for (const id of ids) n.set(id, { v, done: false, t });
      return n;
    });
    return t;
  }, []);
  /** Their save worked: keep showing the patch until the next fresh rows arrive. With `token`, only that save's patch. */
  const settle = React.useCallback((ids: Iterable<string>, token?: number) => {
    setEntries((p) => {
      const n = new Map(p);
      for (const id of ids) {
        const e = n.get(id);
        if (e && (token === undefined || e.t === token)) n.set(id, { ...e, done: true });
      }
      return n;
    });
  }, []);
  /** Their save failed: go back to what the server has, now. With `token`, only if that save's patch is still the one shown. */
  const drop = React.useCallback((ids: Iterable<string>, token?: number) => {
    setEntries((p) => {
      const n = new Map(p);
      for (const id of ids) {
        const e = n.get(id);
        if (e && (token === undefined || e.t === token)) n.delete(id);
      }
      return n;
    });
  }, []);
  return { patches, set, settle, drop };
}

/** The plain line for a bulk run where some rows did not save. */
export function someFailed(what: string, ok: number, bad: number): string {
  return `${what}: ${ok}. ${bad} did not save and went back to how ${bad === 1 ? "it was" : "they were"}.`;
}
