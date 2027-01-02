import { useQuery } from "@tanstack/react-query";
import * as React from "react";

import type { TalkLaterList } from "@/api/contract-today";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api, beforeSignOut } from "@/auth";
import { onRealSignOut } from "@/lib/real-sign-out";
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
 * with the card; a doubt, an email and a team message are kept by the server too (GET /admin/messages/later), so every
 * phone and the website know it.
 *
 * What the server does not know yet stands in `asideStore`, on the phone: it counts at once, also without internet,
 * and goes to the server as soon as that is possible. null: he brought it back. What an earlier version kept only on
 * this phone is read from the same place, so it is sent as well.
 */
const KEY = "vibha.next.talks-later.v1";
type Unsent = Record<string, Aside[string] | null>;
const asideStore = createStore<{ read: boolean; list: Unsent }>({ read: false, list: {} });
const LIST = ["next", "conversations", "later"] as const;
/** `doubt.<id>` here, `doubt:<id>` on the server, as every card of Today. */
const serverKey = (key: string) => key.replace(".", ":");
const asideOf = (d: TalkLaterList | undefined): Aside => Object.fromEntries((d?.items ?? []).map((x) => [x.key.replace(":", "."), { until: x.until, at: x.at }]));

const keep = () => void prefs.set(KEY, JSON.stringify(asideStore.get().list)).catch(() => undefined);
function load(): void {
  if (asideStore.get().read) return;
  asideStore.set((s) => ({ ...s, read: true }));
  netStore.subscribe(() => {
    if (!netStore.get().offline) void sendAsides();
  });
  void prefs
    .get(KEY)
    .then((raw) => {
      const saved = raw ? (JSON.parse(raw) as Unsent) : {};
      const now = Date.now();
      const good = Object.entries(saved ?? {}).filter(([, v]) => v === null || (typeof v?.until === "string" && typeof v.at === "string" && Date.parse(v.until) > now));
      asideStore.set((s) => ({ ...s, list: { ...Object.fromEntries(good), ...s.list } }));
      return sendAsides();
    })
    .catch(() => undefined);
}
const set = (key: string, v: Aside[string] | null) => {
  asideStore.set((s) => ({ ...s, list: { ...s.list, [key]: v } }));
  keep();
};

let sending: Promise<void> | null = null;
/** Sends what the server does not know yet, one after another. What did not go stays and goes the next time. */
export function sendAsides(): Promise<void> {
  sending ??= (async () => {
    const done: [string, Aside[string] | null][] = [];
    try {
      for (const [key, v] of Object.entries(asideStore.get().list)) {
        await api.post("/admin/messages/later", { key: serverKey(key), until: v?.until ?? null, at: v?.at ?? new Date().toISOString() });
        done.push([key, v]);
      }
    } catch {
      /* no internet, or an older server: this phone keeps it */
    }
    if (!done.length) return;
    // The server's list first, then the phone's own line goes: it never comes back for a moment in between.
    await queryClient.refetchQueries({ queryKey: LIST }).catch(() => undefined);
    const know = queryClient.getQueryState(LIST);
    if (know && know.status !== "success") return;
    asideStore.set((s) => ({ ...s, list: Object.fromEntries(Object.entries(s.list).filter(([k, v]) => !done.some(([dk, dv]) => dk === k && dv === v))) }));
    keep();
  })().finally(() => (sending = null));
  return sending;
}
beforeSignOut(() => (Object.keys(asideStore.get().list).length ? Promise.race([sendAsides(), new Promise<void>((r) => setTimeout(r, 3000))]) : Promise.resolve()));
// Another admin on this phone has put off nothing.
onRealSignOut(() => {
  asideStore.set((s) => ({ ...s, list: {} }));
  void prefs.remove(KEY).catch(() => undefined);
});

/** The card of Today for the same thing. */
const cardKey = (t: Pick<Talk, "kind" | "ref">): string | null => (t.kind === "concern" || t.kind === "call" || t.kind === "report" ? `${t.kind}:${t.ref}` : null);

export function useTalks(on = true) {
  const q = useInbox(on);
  const gone = wayStore.use((s) => s.gone);
  const unsent = asideStore.use((s) => s.list);
  const known = useQuery({ queryKey: LIST, enabled: on, queryFn: () => api.get<TalkLaterList>("/admin/messages/later") }).data;
  const mine = React.useMemo(() => {
    const all: Aside = asideOf(known);
    for (const [k, v] of Object.entries(unsent)) {
      if (v) all[k] = v;
      else delete all[k];
    }
    return all;
  }, [known, unsent]);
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
  later({ policy: "talk.later", word, note: "Nobody sees a change", show: () => set(t.key, { until, at: t.at }), back: () => bringTalkBack(t), run: sendAsides, changes: "queue.later" });
}
export function bringTalkBack(t: Talk): void {
  set(t.key, null);
  void sendAsides();
}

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
