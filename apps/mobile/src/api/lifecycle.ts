import { focusManager, type Query, type QueryKey } from "@tanstack/react-query";
import { AppState, Platform, type AppStateStatus } from "react-native";

import { flushJournal } from "@/journal/store";
import { crumb } from "@/lib/breadcrumb";
import { LANE } from "./lanes";
import { setForeground } from "./online";
import { outbox } from "./outbox";
import { ahead, noteRestored, routeReads } from "./prefetch";
import { focusRefetch, keys, persister, qo, queryClient } from "./queries";
import { resumeWrites } from "./queued";

/**
 * What the app does when it comes back to the front, and once it is open.
 * TanStack Query only knows a browser tab's focus, so on a phone it never
 * refreshed a screen after the app had been away (and a "Could not load"
 * from a train tunnel stayed until a pull). The save outbox was only sent
 * when something new was added, so saves kept from an earlier day waited.
 *
 * Coming back refreshes the screen in front first, at once; every other open
 * screen (the warm tabs, the screens under it) waits its turn in the
 * loading-ahead queue (src/api/lanes.ts), a few at a time, so on a weak
 * network the screen the student looks at, and the next tap, are not
 * competing with all of them.
 */
export function onAppState(status: AppStateStatus, signedIn: boolean): void {
  if (Platform.OS === "web") return;
  const active = status === "active";
  // Still told: paused retries and paused saves only carry on while the app is in front.
  focusManager.setFocused(active);
  // No server checks while the app is away; one at once on return if it was offline.
  setForeground(active);
  // Leaving the front: write the cache copy now (saves otherwise wait a few seconds), the phone may close the app.
  if (!active) void persister.flush().catch(() => undefined);
  // Saved offline writes go first, and a refresh that fails must never stop them being sent.
  if (active && signedIn) {
    void outbox.flush().catch(() => undefined);
    void flushJournal();
    void resumeWrites();
  }
  if (active) {
    try {
      refreshFrontFirst();
    } catch {
      // The screens still refresh on their own next read.
    }
  }
}

/** The tab screens' own first reads (routeReads covers the other screens). */
function tabFront(path: string): { queryKey: QueryKey }[] {
  switch (path) {
    case "":
    case "home":
      // What Today is worked out from (src/next/day/use-day.ts).
      return [qo.home(), { queryKey: ["clinic"] }, { queryKey: ["next", "my-today"] }, { queryKey: ["next", "my-opd-day"] }, { queryKey: ["next", "reflections"] }, { queryKey: keys.config }];
    case "lo/home":
      return [qo.home()];
    case "lo/lectures":
      return [qo.courses()];
    case "lo/doubts":
      return [qo.doubts(false)];
    case "me":
    case "lo/me":
      return [{ queryKey: keys.me }];
    case "admin/home":
      return [{ queryKey: ["next", "today"] }];
    case "admin/messages":
      return [{ queryKey: ["next", "conversations", "list"] }];
    case "admin/students":
      return [{ queryKey: keys.admin("students3") }, { queryKey: keys.admin("people3") }];
    default:
      return [];
  }
}

/** The keys the screen at `path` reads. A key matches its own queries and any longer key under it. */
export function frontKeys(path: string): QueryKey[] {
  const clean = (path.split(/[?#]/)[0] ?? "").split("/").filter((p) => p && !/^\(.*\)$/.test(p)).join("/");
  let reads: { queryKey: QueryKey }[] = [];
  try {
    reads = [...tabFront(clean), ...routeReads(`/${clean}`)];
  } catch {
    /* an unknown screen refreshes like the others */
  }
  // A list key that carries a filter ends in "": the screen may show any filter of it.
  return reads.map((r) => (r.queryKey[r.queryKey.length - 1] === "" ? r.queryKey.slice(0, -1) : r.queryKey));
}

const under = (key: QueryKey, prefix: QueryKey) => prefix.length <= key.length && prefix.every((p, i) => JSON.stringify(p) === JSON.stringify(key[i]));

/** A screen is showing this query and it would have been refreshed on focus (not a quiz that keeps its questions). */
function wantsRefresh(q: Query): boolean {
  if (q.getObserversCount() === 0) return false;
  if (q.state.fetchStatus === "fetching") return false;
  const observers = (q as unknown as { observers: { options: { enabled?: unknown; refetchOnWindowFocus?: unknown } }[] }).observers ?? [];
  const asks = observers.some((o) => {
    const e = o.options.enabled;
    if (e === false || (typeof e === "function" && (e as (q: Query) => boolean)(q) === false)) return false;
    const r = o.options.refetchOnWindowFocus;
    if (r === undefined || r === focusRefetch || r === true || r === "always") return true;
    if (typeof r === "function") return (r as (q: Query) => unknown)(q) !== false;
    return false;
  });
  if (!asks) return false;
  return q.state.status === "error" || q.isStale();
}

/**
 * Back in front: refresh what the screen in front shows now, and queue every other open
 * screen's stale answers behind it (lane "tabs"). Errors on screen ("Could not load") are
 * refreshed too, so they recover by themselves.
 */
export function refreshFrontFirst(path = crumb.current().path): { front: number; queued: number } {
  const prefixes = frontKeys(path);
  const front: Query[] = [];
  const rest: Query[] = [];
  for (const q of queryClient.getQueryCache().getAll() as Query[]) {
    if (!wantsRefresh(q)) continue;
    (prefixes.some((p) => under(q.queryKey, p)) ? front : rest).push(q);
  }
  for (const q of front) void queryClient.refetchQueries({ queryKey: q.queryKey, exact: true, type: "active" }, { cancelRefetch: false });
  for (const q of rest) ahead.add(`focus:${q.queryHash}`, LANE.tabs, () => queryClient.refetchQueries({ queryKey: q.queryKey, exact: true, type: "active" }, { cancelRefetch: false }));
  return { front: front.length, queued: rest.length };
}

/** Call once from the root layout. Returns the unsubscribe. */
export function installAppLifecycle(signedIn: () => boolean): () => void {
  const sub = AppState.addEventListener("change", (s) => onAppState(s, signedIn()));
  return () => sub.remove();
}

/** The app is open for a signed-in account: send what is waiting. */
export function onOpened(): void {
  void outbox.flush().catch(() => undefined);
  void resumeWrites();
}

/** The phone's cache copy has been read back (PersistQueryClientProvider onSuccess): send the writes kept in it. */
export function onRestored(): void {
  noteRestored();
  void resumeWrites();
}
