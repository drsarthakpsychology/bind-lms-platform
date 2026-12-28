import type { SaveItem, SaveResult } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { createStore } from "./store";
import type { KeyValue } from "./storage";

/**
 * The save outbox: watch progress and finished lectures are written to the
 * phone first, then sent to POST /save in batches of up to 25. An item stays
 * until the server answers "ok" or "drop". While sends fail, Home shows one
 * quiet line ("Couldn't save, retrying") and the outbox tries again with a
 * growing wait (2 s, 4 s ... up to a minute).
 */
export type OutboxState = { pending: number; retrying: boolean };

const KEY = "vibha.outbox.v1";
/** The batch now on its way and its key, kept on the phone: the same batch sent again (a retry, a restart) carries the same key. */
const SENT = "vibha.outbox.sent.v1";
type Post = (items: SaveItem[], key: string) => Promise<SaveResult>;

/**
 * A lecture position as it is sent: it says how old it is, by this phone's own
 * clock, so one kept back offline never beats a newer one from another device.
 */
export function withAge(item: SaveItem, now: number = Date.now()): SaveItem {
  if (item.kind !== "progress" || typeof item.payload.at !== "number") return item;
  const { at, ...payload } = item.payload;
  return { ...item, payload: { ...payload, age: Math.max(0, now - at) } };
}

export function createOutbox(deps: { store: KeyValue; post: Post; schedule?: (fn: () => void, ms: number) => unknown; newId?: () => string }) {
  const state = createStore<OutboxState>({ pending: 0, retrying: false });
  let items: SaveItem[] = [];
  let loaded = false;
  let sending: Promise<void> | null = null;
  let failures = 0;
  let size = 25;
  let n = 0;
  let sent: { sig: string; key: string } | null = null;
  const schedule = deps.schedule ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const newId = deps.newId ?? (() => `s${Date.now().toString(36)}${(n++).toString(36)}`);

  async function load(): Promise<void> {
    if (loaded) return;
    loaded = true;
    try {
      const raw = await deps.store.get(KEY);
      const saved = raw ? (JSON.parse(raw) as SaveItem[]) : [];
      // Items added before the load finished stay after the saved ones.
      items = [...saved.filter((s) => !items.some((i) => i.id === s.id)), ...items];
    } catch {
      /* a broken copy is dropped */
    }
    try {
      const raw = await deps.store.get(SENT);
      const was = raw ? (JSON.parse(raw) as { sig?: unknown; key?: unknown }) : null;
      if (was && typeof was.sig === "string" && typeof was.key === "string") sent = { sig: was.sig, key: was.key };
    } catch {
      /* no key kept: the next send makes one */
    }
    state.set({ pending: items.length });
  }

  async function persist(): Promise<void> {
    state.set({ pending: items.length });
    await deps.store.set(KEY, JSON.stringify(items)).catch(() => undefined);
  }

  /** Progress for one lecture replaces the older progress item of the same lecture. */
  function merge(item: SaveItem): void {
    if (item.kind === "progress") {
      const i = items.findIndex((x) => x.kind === "progress" && x.payload.lessonId === item.payload.lessonId);
      if (i >= 0) {
        const old = items[i] as Extract<SaveItem, { kind: "progress" }>;
        const { watched } = item.payload;
        // The furthest point still counts; the lecture reopens where they stopped last.
        items[i] = old.payload.watched > watched ? { ...item, payload: { ...item.payload, watched: old.payload.watched, place: watched } } : item;
        return;
      }
    }
    // Study progress is a whole copy made from the newest one, so only the newest is kept.
    // (Each offline change used to add another full copy; 25 of them could pass the
    // server's size limit and then nothing was ever saved again.)
    if (item.kind === "learn") items = items.filter((x) => x.kind !== "learn");
    // A written answer is sent whole each time: only the newest copy of each try is kept.
    if (item.kind === "written") {
      const same = (x: SaveItem) => x.kind === "written" && (["kind", "item", "n"] as const).every((k) => x.payload.try[k] === item.payload.try[k]);
      items = items.filter((x) => !same(x));
    }
    items.push(item);
  }

  async function sendOnce(): Promise<void> {
    await load();
    while (items.length) {
      const batch = items.slice(0, size);
      let res: SaveResult;
      // One key for this exact batch, the same on every try of it; a batch that changed is a new write.
      const sig = JSON.stringify(batch);
      if (!sent || sent.sig !== sig) {
        sent = { sig, key: `b${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}` };
        await deps.store.set(SENT, JSON.stringify(sent)).catch(() => undefined);
      }
      try {
        res = await deps.post(batch, sent.key);
      } catch (e) {
        // The server read the batch and will never take it as it is: too big, or not
        // understood (a public Wi-Fi sign-in page answers 200, so it is not this). Send fewer at a time, and drop one item that is refused alone,
        // so one bad item can never stop every later save.
        if (e instanceof ApiFailure && (e.code === "bad_request" || e.code === "too_large") && (e.status === 400 || e.status === 413)) {
          if (batch.length > 1) size = Math.max(1, Math.floor(batch.length / 2));
          else {
            items = items.slice(1);
            await persist();
          }
          continue;
        }
        // Closed for this account (a lectures-only account, a section switched off): these can never be saved.
        if (e instanceof ApiFailure && (e.code === "scope" || e.code === "access_block" || e.code === "feature_off" || e.code === "feature_locked")) {
          const gone = new Set(batch.map((b) => b.id));
          items = items.filter((i) => !gone.has(i.id));
          await persist();
          continue;
        }
        failures += 1;
        state.set({ retrying: true });
        schedule(() => void flush(), Math.min(60_000, 1000 * 2 ** failures));
        return;
      }
      failures = 0;
      const done = new Set((Array.isArray(res?.results) ? res.results : []).filter((r) => r.status === "ok" || r.status === "drop").map((r) => r.id));
      const before = items.length;
      items = items.filter((i) => !done.has(i.id));
      await persist();
      if (items.length === before) {
        // The server asked to keep everything ("retry"): try again later, not in a loop.
        state.set({ retrying: true });
        schedule(() => void flush(), 15_000);
        return;
      }
    }
    state.set({ retrying: false });
  }

  function flush(): Promise<void> {
    if (!sending) sending = sendOnce().finally(() => (sending = null));
    return sending;
  }

  return {
    state,
    async add(item: Omit<SaveItem, "id"> & { id?: string }): Promise<void> {
      await load();
      merge({ ...item, id: item.id ?? newId() } as SaveItem);
      await persist();
      void flush();
    },
    flush,
    items: () => items,
    /** Sign-out: what was not sent belongs to the old account. */
    async clear(): Promise<void> {
      items = [];
      loaded = true;
      await persist();
      state.set({ retrying: false });
    },
  };
}

export type Outbox = ReturnType<typeof createOutbox>;
