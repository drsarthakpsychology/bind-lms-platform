"use client";

import * as React from "react";

/**
 * State that starts from what the server sent, may move on by itself (a mark,
 * a reply), and takes the server's newer answer when the page loads afresh.
 * A plain useState(first) keeps the old answer for ever, so a page that
 * refreshes itself (LiveRefresh) would show nothing new.
 */
export function useFresh<T>(first: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [own, setOwn] = React.useState(first);
  const [seen, setSeen] = React.useState(first);
  if (seen !== first) {
    setSeen(first);
    setOwn(first);
    return [first, setOwn];
  }
  return [own, setOwn];
}
