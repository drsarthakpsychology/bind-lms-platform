import * as React from "react";
import { AppState } from "react-native";

import { outbox } from "@/api/outbox";
import { api, useSession } from "@/auth";
import { DRAFT_PREFIX } from "@/lib/drafts";
import { prefs, type KeyValue } from "@/lib/storage";
import { currentTry, editTry, improveTry, isEmptyTry, joinTries, readTry, type TryEdit, type WrittenKind, type WrittenTry } from "./written";

/**
 * Written answers on the phone, the same rules as the website's
 * src/lib/prep/written-store.ts: every change is kept on the phone at once and
 * sent a moment later through the save outbox (which waits for the internet).
 * Opening a question joins the phone's copy with the server's, so work goes
 * on from any device. Kept under the drafts prefix, so signing out clears it.
 */
let store: KeyValue = prefs;
export function setWrittenStoreForTest(s: KeyValue) {
  store = s;
}
const SEND_AFTER_MS = 2500;
const DEVICE = "vibha.written.device";
export const triesKey = (user: string, kind: WrittenKind, item: string) => `${DRAFT_PREFIX}${user}:tries:${kind}:${item}`;

export function parseTries(raw: unknown): WrittenTry[] {
  try {
    const v: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(v) ? joinTries(v.flatMap((x) => readTry(x) ?? []), []) : [];
  } catch {
    return [];
  }
}

let device: string | null = null;
async function deviceId(): Promise<string> {
  if (device) return device;
  const fresh = `p${Math.random().toString(36).slice(2, 12)}`;
  try {
    device = (await store.get(DEVICE)) ?? fresh;
    await store.set(DEVICE, device);
  } catch {
    device = fresh;
  }
  return device;
}

export type Written = { ready: boolean; now: WrittenTry; tries: WrittenTry[]; edit: (e: TryEdit) => WrittenTry; improve: () => boolean };

export function useWritten(kind: WrittenKind, item: string, initial: unknown): Written {
  const user = useSession((s) => s.me?.id ?? "me");
  const key = triesKey(user, kind, item);
  const [tries, setTries] = React.useState<WrittenTry[]>([]);
  const [ready, setReady] = React.useState(false);
  const latest = React.useRef<WrittenTry[]>([]);
  const by = React.useRef("phone");
  const waiting = React.useRef(new Set<number>());
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const put = React.useCallback(
    (list: WrittenTry[]) => {
      latest.current = list;
      setTries(list);
      void store.set(key, JSON.stringify(list)).catch(() => undefined);
    },
    [key],
  );
  const flush = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const ns = [...waiting.current];
    waiting.current.clear();
    for (const t of latest.current) if (ns.includes(t.n)) void outbox.add({ kind: "written", payload: { try: t as unknown as Record<string, unknown> } }).catch(() => undefined);
  }, []);
  const send = React.useCallback(
    (n: number) => {
      waiting.current.add(n);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SEND_AFTER_MS);
    },
    [flush],
  );
  const take = React.useCallback(
    (from: WrittenTry[], mine: WrittenTry[]) => {
      const all = joinTries(joinTries(from, mine), latest.current);
      if (all.length) put(all);
      for (const t of all) if (!isEmptyTry(t) && JSON.stringify(from.find((x) => x.n === t.n)) !== JSON.stringify(t)) send(t.n);
    },
    [put, send],
  );

  // The phone's copy is read once; nothing can be typed before it is there.
  React.useEffect(() => {
    let live = true;
    void Promise.all([store.get(key).catch(() => null), deviceId()]).then(([raw, id]) => {
      if (!live) return;
      by.current = id;
      take([], parseTries(raw));
      setReady(true);
    });
    return () => {
      live = false;
      flush();
    };
  }, [key, take, flush]);

  // The server's copy: from the page, and again when it is read afresh (back on the phone after writing on a laptop).
  const server = JSON.stringify(initial ?? []);
  React.useEffect(() => {
    if (ready) take(parseTries(server), []);
  }, [ready, server, take]);

  React.useEffect(() => {
    const s = AppState.addEventListener("change", (a) => (a === "active" ? undefined : flush()));
    return () => s.remove();
  }, [flush]);

  const edit = React.useCallback(
    (e: TryEdit) => {
      const cur = currentTry(latest.current, kind, item);
      const next = editTry(cur, e, by.current, Date.now());
      if (JSON.stringify(next) !== JSON.stringify(cur)) {
        put([...latest.current.filter((t) => t.n !== next.n), next].sort((a, b) => a.n - b.n));
        send(next.n);
      }
      return next;
    },
    [kind, item, put, send],
  );
  const improve = React.useCallback(() => {
    const next = improveTry(latest.current, by.current, Date.now());
    if (!next) return false;
    put([...latest.current, next]);
    send(next.n);
    return true;
  }, [put, send]);

  return { ready, tries, now: currentTry(tries, kind, item), edit, improve };
}

export const sendTry = (t: WrittenTry) => api.post<{ sent: true }>("/prep/written/send", { try: t });
export const addPhoto = (image: string) => api.post<{ path: string }>("/prep/written/photo", { image });
