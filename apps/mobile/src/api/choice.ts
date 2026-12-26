import * as React from "react";

/**
 * A list under a filter: when a CHOICE changes (filter, batch, tab, day, week, status) the old
 * rows never show under the new choice; the screen shows its loading shape, or the rows saved from
 * the last time that choice was open. Two ways to get there:
 *
 * - The key holds only choices: give the query no `placeholderData` at all.
 * - The key also holds search words: `placeholderData: keepWhileTyping(key, choiceOf)`. The rows stay
 *   while the words change, so typing does not flicker, and go when anything else changes.
 *
 * A screen whose filter is drawn from the answer itself (batch names, counts) reads those from
 * `useLastAnswer`, so the filter stays on the screen while the rows load. Never draw rows from it.
 */
type Key = readonly unknown[];

/** Keep the rows on screen only while the choice is the same. `choiceOf` is the key without its search words. */
export function keepWhileTyping(key: Key, choiceOf: (key: Key) => unknown) {
  const now = JSON.stringify(choiceOf(key));
  return <T>(prev: T | undefined, prevQuery?: { queryKey: Key }): T | undefined => (prevQuery && JSON.stringify(choiceOf(prevQuery.queryKey)) === now ? prev : undefined);
}

/** The choice in a key whose last part is the filters as JSON: everything but the search field `words`. */
export const choiceWithout =
  (words: string) =>
  (key: Key): unknown => [...key.slice(0, -1), { ...(JSON.parse(String(key[key.length - 1])) as Record<string, unknown>), [words]: undefined }];

/** The last answer this part has seen, for a filter's names and counts while the next choice loads. Not for rows. */
export function useLastAnswer<T>(data: T | undefined): T | undefined {
  const [last, setLast] = React.useState(data);
  // Adjusted while drawing (React's pattern for state that follows a prop), not in an effect.
  if (data !== undefined && data !== last) setLast(data);
  return data ?? last;
}
