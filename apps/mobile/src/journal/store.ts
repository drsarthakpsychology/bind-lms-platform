import * as Crypto from "expo-crypto";

import type { Access } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { api, beforeSignOut, session } from "@/auth";
import { prefs, type KeyValue } from "@/lib/storage";
import { createStore } from "@/lib/store";

/**
 * The private journal on the phone. An entry is written to the phone first,
 * with its own id, then sent; it leaves the waiting list only when the server
 * says that id is stored. Sent twice, it is still one entry. Entries still
 * waiting stay on the phone under their owner's name, also after signing out:
 * nobody else sees them, and they go once that student is back.
 * Its words are never put in a notification, a log or a breadcrumb.
 */
export type JournalEntry = { id: string; content: string; moodTag: string | null; createdAt: string };
export const JOURNAL_MAX = 8000;
export const MOODS = ["calm", "low", "anxious", "tired", "hopeful"] as const;

/** The website's rule for showing the journal: switched on, full access, not blocked for this student. */
export const journalOpen = (a: Access | undefined): boolean => !!a && !a.lecturesOnly && a.flags?.journal === "unlocked" && !a.blocks?.includes("journal");

const BATCH = 20;
const RETRY_MS = 30_000;
const keyOf = (userId: string) => `vibha.journal.waiting:${userId}`;

type Waiting = { owner: string | null; entries: JournalEntry[]; /** Goes up when entries reached the server, so the screen reads the list again. */ sent: number };

export function createJournal(deps: { store: KeyValue; post: (entries: JournalEntry[]) => Promise<{ saved: string[] }>; owner: () => string | null; schedule?: (fn: () => void, ms: number) => unknown }) {
  const state = createStore<Waiting>({ owner: null, entries: [], sent: 0 });
  const schedule = deps.schedule ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  let chain: Promise<unknown> = Promise.resolve();
  let sending: Promise<void> | null = null;
  let waitingToRetry = false;

  async function read(owner: string): Promise<JournalEntry[]> {
    const raw = await deps.store.get(keyOf(owner));
    if (!raw) return [];
    try {
      const v: unknown = JSON.parse(raw);
      return Array.isArray(v) ? (v as JournalEntry[]).filter((e) => e && typeof e.id === "string" && typeof e.content === "string" && typeof e.createdAt === "string") : [];
    } catch {
      return [];
    }
  }
  /** One change at a time, always on what the phone holds, so an entry added while others are being sent is never lost. */
  function change(owner: string, fn: (list: JournalEntry[]) => JournalEntry[]): Promise<JournalEntry[]> {
    const run = chain.then(async () => {
      const next = fn(await read(owner));
      if (next.length) await deps.store.set(keyOf(owner), JSON.stringify(next));
      else await deps.store.remove(keyOf(owner));
      if (deps.owner() === owner) state.set({ owner, entries: next });
      return next;
    });
    chain = run.catch(() => undefined);
    return run;
  }

  async function send(): Promise<void> {
    const owner = deps.owner();
    if (!owner) return;
    let list = await change(owner, (l) => l);
    while (list.length && deps.owner() === owner) {
      let saved: Set<string>;
      try {
        saved = new Set((await deps.post(list.slice(0, BATCH))).saved);
      } catch (e) {
        // Switched off or signed out: it stays here. Anything else is tried again.
        if (!(e instanceof ApiFailure) || e.code === "network" || e.code === "server_error" || e.code === "rate_limited") later();
        return;
      }
      list = await change(owner, (l) => l.filter((x) => !saved.has(x.id)));
      if (saved.size) state.set({ sent: state.get().sent + 1 });
      else return later();
    }
  }
  function later() {
    if (waitingToRetry) return;
    waitingToRetry = true;
    schedule(() => {
      waitingToRetry = false;
      void flush();
    }, RETRY_MS);
  }
  function flush(): Promise<void> {
    sending ??= send()
      .catch(() => undefined)
      .finally(() => (sending = null));
    return sending;
  }
  return {
    state,
    flush,
    /** Resolves once the entry is on the phone (it rejects when the phone could not keep it, and the words stay in the box). */
    async add(e: JournalEntry): Promise<void> {
      const owner = deps.owner();
      if (!owner) throw new Error("signed out");
      await change(owner, (l) => [...l.filter((x) => x.id !== e.id), e]);
      // An entry added while a send is running goes with the next one.
      void (sending ?? Promise.resolve()).then(flush);
    },
  };
}

export const journal = createJournal({
  store: prefs,
  post: (entries) => api.post<{ saved: string[] }>("/journal", { entries }),
  owner: () => session.store.get().me?.id ?? null,
});
export const flushJournal = (): Promise<void> => journal.flush();
beforeSignOut(flushJournal);

export const newEntry = (content: string, moodTag: string | null): JournalEntry => ({ id: Crypto.randomUUID(), content: content.trim(), moodTag, createdAt: new Date().toISOString() });

/** Waiting entries and the account's, each once, newest first. */
export function allEntries(waiting: readonly JournalEntry[], stored: readonly JournalEntry[]): (JournalEntry & { waiting: boolean })[] {
  const ids = new Set(stored.map((e) => e.id));
  return [...waiting.filter((e) => !ids.has(e.id)).map((e) => ({ ...e, waiting: true })), ...stored.map((e) => ({ ...e, waiting: false }))].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
