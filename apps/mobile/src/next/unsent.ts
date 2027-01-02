import { netStore } from "@/api/online";
import { newWriteKey } from "@/api/queued";
import { ApiFailure, messageOf } from "@/api/errors";
import { api, session } from "@/auth";
import { onRealSignOut } from "@/lib/real-sign-out";
import { prefs } from "@/lib/storage";
import { toast } from "@/lib/toast";
import { changed, type Action } from "./connections";

/**
 * What waits for its ten seconds also stands on the phone's disk. When the app is closed in that time, the next open
 * finishes it, once: each request keeps the name (Idempotency-Key) it was given at the tap. What cannot be sent again
 * by itself is said honestly instead: it was not sent.
 */
export type Write = { method: "POST" | "PUT" | "PATCH" | "DELETE"; path: string; body?: unknown };
export type Kept = {
  key: string;
  /** Whose it is: another person on this phone never sends it. */
  owner: string;
  word: string;
  at: number;
  state: "waits" | "going";
  writes?: Write[];
  changes?: Action[];
  /** Once it goes, the queue of src/api/queued.ts keeps it by itself. */
  queued?: boolean;
};

const KEY = "vibha.next.unsent.v1";
/** Older than this nobody expects it any more. The server knows a key for two days. */
export const TOO_OLD_MS = 24 * 3_600_000;
let list: Kept[] = [];
/** Keys of this run: the page that made them still looks after them. */
const own = new Set<string>();
let writing: Promise<unknown> = Promise.resolve();
// What an earlier run left is read first, or the first new line would write over it.
const save = () => {
  writing = writing
    .then(load)
    .then(() => (list.length ? prefs.set(KEY, JSON.stringify(list)) : prefs.remove(KEY)))
    .catch(() => undefined);
};
/** For tests: the disk has it. */
export const unsentWritten = () => writing;

const me = (): string => session.store.get().me?.id ?? "";

/** The name of one request of a line. */
export const writeName = (line: string, i = 0): string => `${line}.${i}`;
/** One after another, each under its own name, so a second try repeats nothing. Gives the last answer. */
export async function sendWrites(writes: readonly Write[], key: string): Promise<unknown> {
  let last: unknown = null;
  for (const [i, w] of writes.entries()) {
    const o = { key: writeName(key, i) };
    last = w.method === "DELETE" ? await api.del(w.path) : w.method === "PUT" ? await api.put(w.path, w.body, o) : w.method === "PATCH" ? await api.patch(w.path, w.body, o) : await api.post(w.path, w.body, o);
  }
  return last;
}

export function keepUnsent(k: Omit<Kept, "key" | "owner" | "at" | "state">): string {
  const key = newWriteKey();
  own.add(key);
  list = [...list, { ...k, key, owner: me(), at: Date.now(), state: "waits" }];
  save();
  return key;
}
export function unsentGoing(key: string): void {
  list = list.map((k) => (k.key === key ? { ...k, state: "going" as const } : k));
  save();
}
export function unsentDone(key: string): void {
  own.delete(key);
  if (!list.some((k) => k.key === key)) return;
  list = list.filter((k) => k.key !== key);
  save();
}

let read: Promise<void> | null = null;
function load(): Promise<void> {
  return (read ??= prefs
    .get(KEY)
    .then((raw) => {
      const v: unknown = raw ? JSON.parse(raw) : [];
      const old = Array.isArray(v) ? (v as Kept[]).filter((k) => typeof k?.key === "string" && typeof k.word === "string" && typeof k.at === "number") : [];
      list = [...old.filter((k) => !list.some((x) => x.key === k.key)), ...list];
    })
    .catch(() => undefined));
}

/** No answer, so it may go again: it stays on the phone. */
const unsure = (e: unknown) => e instanceof ApiFailure && ["network", "server_error", "unavailable", "rate_limited", "unauthenticated"].includes(e.code);

let busy = false;
/** At the next open, and when the internet is back: finishes what an earlier run left behind. */
export async function resumeUnsent(now = Date.now()): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    await load();
    const who = me();
    if (!who || !session.hasTokens()) return;
    const went: string[] = [];
    const not: string[] = [];
    const look: string[] = [];
    for (const k of list.filter((x) => x.owner === who && !own.has(x.key))) {
      if (k.queued && k.state === "going") {
        unsentDone(k.key);
        continue;
      }
      if (!k.writes || now - k.at > TOO_OLD_MS) {
        (k.state === "going" ? look : not).push(k.word);
        unsentDone(k.key);
        continue;
      }
      try {
        unsentGoing(k.key);
        await sendWrites(k.writes, k.key);
        went.push(k.word);
      } catch (e) {
        if (unsure(e)) break;
        not.push(`${k.word} (${messageOf(e)})`);
      }
      unsentDone(k.key);
      k.changes?.forEach((a) => changed(a));
    }
    const said = [
      went.length ? `From last time, done now: ${went.join(", ")}.` : "",
      not.length ? `From last time, not sent: ${not.join(", ")}. Do it again.` : "",
      look.length ? `From last time, please check if it went: ${look.join(", ")}.` : "",
    ].filter(Boolean);
    if (said.length) toast.show(said.join(" "), 7000);
  } finally {
    busy = false;
  }
}

let installed = false;
/** Once, from `installUndo`. */
export function installUnsent(): void {
  if (installed) return;
  installed = true;
  let ready = false;
  const look = () => {
    const now = session.store.get().phase === "ready";
    if (now && !ready) void resumeUnsent();
    ready = now;
  };
  session.store.subscribe(look);
  look();
  let off = netStore.get().offline;
  netStore.subscribe(() => {
    const now = netStore.get().offline;
    if (off && !now) void resumeUnsent();
    off = now;
  });
  onRealSignOut(() => {
    list = [];
    own.clear();
    read = Promise.resolve();
    save();
  });
}
/** For tests: as if the app was closed and opened again. */
export function forgetRun(): void {
  list = [];
  own.clear();
  read = null;
}
