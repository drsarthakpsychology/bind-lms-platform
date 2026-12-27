"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

/**
 * Like useState for one word of a list (its search, its tab, how many rows are
 * open), kept in the page's address. Back from an item finds the list as it was;
 * opening the page from the menu starts it fresh. `allowed` drops a word the
 * list does not know.
 */
export function useAddressWord<T extends string>(key: string, initial: T, allowed?: readonly T[]): [T, (next: T) => void] {
  const sp = useSearchParams();
  const [value, setValue] = React.useState<T>(() => {
    const v = sp?.get(key)?.slice(0, 80) as T | undefined;
    return v && (!allowed || allowed.includes(v)) ? v : initial;
  });
  const set = React.useCallback(
    (next: T) => {
      setValue(next);
      try {
        const u = new URL(window.location.href);
        if (next && next !== initial) u.searchParams.set(key, next);
        else u.searchParams.delete(key);
        if (u.href !== window.location.href) window.history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch {
        // The browser refused (too many changes in a moment): the list still works, only its place is not kept.
      }
    },
    [key, initial],
  );
  return [value, set];
}
