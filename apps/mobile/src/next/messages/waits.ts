import * as React from "react";

import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { useInbox } from "@/next/api/messages";
import { useTodayNow } from "@/next/api/today";
import { later } from "@/next/undo";
import { wayStore, withoutGone } from "./act";
import { putAside, waiting, type Aside, type Talk } from "./talks";

/**
 * One count for Messages everywhere: the tab, Today, the list and the conversation all read it here. A talk leaves it
 * when it is answered, or put off. Private concerns, calls and reports are cards of Today, so Later of those is kept
 * there (on the server); a doubt, an email and a team message are put off on this phone.
 */
const KEY = "vibha.next.talks-later.v1";
const asideStore = createStore<{ read: boolean; list: Aside }>({ read: false, list: {} });
function load(): void {
  if (asideStore.get().read) return;
  asideStore.set({ read: true });
  void prefs
    .get(KEY)
    .then((raw) => {
      const saved = raw ? (JSON.parse(raw) as Aside) : {};
      const now = Date.now();
      const good = Object.entries(saved ?? {}).filter(([, v]) => typeof v?.until === "string" && typeof v.at === "string" && Date.parse(v.until) > now);
      asideStore.set((s) => ({ list: { ...Object.fromEntries(good), ...s.list } }));
    })
    .catch(() => undefined);
}
const set = (key: string, v: Aside[string] | null) => {
  asideStore.set((s) => {
    const { [key]: _was, ...rest } = s.list;
    return { list: v ? { ...rest, [key]: v } : rest };
  });
  void prefs.set(KEY, JSON.stringify(asideStore.get().list)).catch(() => undefined);
};

/** The card of Today for the same thing. */
const cardKey = (t: Pick<Talk, "kind" | "ref">): string | null => (t.kind === "concern" || t.kind === "call" || t.kind === "report" ? `${t.kind}:${t.ref}` : null);

export function useTalks(on = true) {
  const q = useInbox(on);
  const gone = wayStore.use((s) => s.gone);
  const mine = asideStore.use((s) => s.list);
  const cards = useTodayNow().data?.later;
  const [now, setNow] = React.useState(() => Date.now());
  const until = Object.values(mine).length > 0;
  React.useEffect(load, []);
  // What was put off for an hour comes back while he looks at the page.
  React.useEffect(() => {
    if (!until) return;
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, [until]);
  const talks = React.useMemo(() => {
    const away = new Map((cards ?? []).map((c) => [c.key, c.until ?? null]));
    return putAside(withoutGone(q.data, gone), mine, (t) => away.get(cardKey(t) ?? ""), now);
  }, [q.data, gone, mine, cards, now]);
  return { q, talks };
}
/** Can be put off here. The others have Later on their card on Today. */
export const canPutOff = (t: Talk): boolean => (t.state === "waiting" || t.state === "later") && cardKey(t) === null;

export function putOffTalk(t: Talk, until: string, word: string): void {
  later({ word, note: "Nobody sees a change", show: () => set(t.key, { until, at: t.at }), back: () => set(t.key, null), run: async () => undefined, changes: "queue.later" });
}
export const bringTalkBack = (t: Talk): void => set(t.key, null);

/** How many wait in Messages that are not on Today too: doubts, emails and team messages. Asked for after Today itself has come. */
export function useOtherTalks(): number {
  const ready = !!useTodayNow().data;
  return waiting(useTalks(ready).talks).filter((t) => cardKey(t) === null).length;
}
/** What the Messages page shows on its Waiting tab. */
export function useWaitingCount(): number {
  const ready = !!useTodayNow().data;
  return waiting(useTalks(ready).talks).length;
}
