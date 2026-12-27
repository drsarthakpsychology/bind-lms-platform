import { AccessibilityInfo, AppState } from "react-native";

import { messageOf } from "@/api/errors";
import { beforeSignOut } from "@/auth";
import { haptic } from "@/lib/haptics";
import { createStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { changed, type Action } from "./connections";

/**
 * Do it, and offer Undo for 10 seconds (30 with a screen reader). Undo means: nobody was told yet.
 *
 *   later({
 *     word: "Approved", note: "Riya is told",
 *     show: () => hideCard(id),          // what the screen shows at once
 *     back: () => showCard(id),          // what Undo puts back on the screen
 *     run: () => api.post(...),          // sent after the 10 seconds
 *     changes: "leave.approve",          // every place it belongs to is fetched again
 *   });
 *
 * Two ways to be final
 *  - `run` alone: the phone waits, then sends. The app going to the background sends at once, because a phone
 *    may close it there and the action would be lost.
 *  - `run` with `undo`: it is sent at once and the server holds the notice back for 10 seconds (the way decisions
 *    about students will work, docs/plans-next/connections.md, step 4). Undo asks the server to take it back.
 *
 * If it does not go through, the screen is put back and says so in plain words.
 */
export const UNDO_MS = 10_000;
/** With a screen reader on: the bar has to be heard and reached first. The server holds its notices as long (?undo=30). */
export const LONG_UNDO_MS = 30_000;
let reader = false;
export const undoMs = (): number => (reader ? LONG_UNDO_MS : UNDO_MS);
/** For a decision whose notice the server holds back. */
export const holdQuery = (): { query: { undo: string } } | undefined => (reader ? { query: { undo: String(LONG_UNDO_MS / 1000) } } : undefined);

export type Later = {
  word: string;
  note?: string;
  run: () => Promise<unknown>;
  undo?: () => Promise<unknown>;
  show?: () => void;
  back?: () => void;
  /** The page where Undo goes on. When it failed he may be anywhere: then it waits behind "Open it" and never takes his page away. */
  reopen?: (failed: boolean) => void;
  changes?: Action | Action[];
  /** It was done and cannot be taken back: the bar says what happened, without an Undo that would only fail. */
  noUndo?: boolean;
  /** The server would not take it back: what was decided stands. */
  stands?: () => void;
  /** It is done to the batch he looks at: another batch waits until this is sent (see `settleBatch`). */
  batch?: boolean;
  /** After it is final. */
  then?: (result: unknown) => void;
};
export type Waiting = Later & { id: number; until: number; /** How long the bar stands in all. */ ms: number; sent?: Promise<unknown>; /** The server has answered. */ answered?: boolean };

export const undoStore = createStore<{ list: Waiting[] }>({ list: [] });
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let seq = 0;

const drop = (id: number): Waiting | undefined => {
  const it = undoStore.get().list.find((w) => w.id === id);
  const t = timers.get(id);
  if (t) clearTimeout(t);
  timers.delete(id);
  if (it) undoStore.set((s) => ({ list: s.list.filter((w) => w.id !== id) }));
  return it;
};
const fresh = (it: Later) => (it.changes ? (Array.isArray(it.changes) ? it.changes : [it.changes]).forEach((a) => changed(a)) : undefined);

function failed(it: Later, e: unknown): void {
  it.back?.();
  haptic.warn();
  toast.show(`${it.word} did not go through. ${messageOf(e)}`, it.reopen ? { action: { label: "Open it", onPress: () => it.reopen!(true) } } : undefined);
  fresh(it);
}

/** Final now: send it (or let it stand, when it was already sent). */
async function finish(id: number): Promise<void> {
  const it = drop(id);
  if (!it) return;
  try {
    const r = await (it.sent ?? it.run());
    fresh(it);
    it.then?.(r);
  } catch (e) {
    // Also for what was sent at once: a slow server can still say no after the ten seconds, and nobody else tells him.
    failed(it, e);
  }
}

/** Returns the id, for `takeBack` from another button. */
export function later(o: Later): number {
  const id = ++seq;
  const ms = undoMs();
  const it: Waiting = { ...o, id, ms, until: Date.now() + ms };
  o.show?.();
  haptic.success();
  if (o.undo) {
    it.sent = o.run();
    it.sent.then(
      () => {
        it.answered = true;
        fresh(it);
      },
      (e: unknown) => {
        it.answered = true;
        if (drop(id)) failed(it, e);
      },
    );
  }
  undoStore.set((s) => ({ list: [...s.list, it] }));
  timers.set(
    id,
    setTimeout(() => void finish(id), ms),
  );
  return id;
}

/** The answer says there is no way back: the bar keeps its words and loses the Undo button. */
export const cannotUndo = (id: number): void => undoStore.set((s) => ({ list: s.list.map((w) => (w.id === id ? { ...w, noUndo: true } : w)) }));

/** Undo. The last one first; each gives back exactly its own thing. */
export function takeBack(id?: number): boolean {
  const list = undoStore.get().list.filter((w) => !w.noUndo);
  const it = drop(id ?? list[list.length - 1]?.id ?? -1);
  if (!it) return false;
  it.back?.();
  it.reopen?.(false);
  haptic.select();
  if (it.undo && it.sent)
    void it.sent.then(
      () =>
        it.undo!().then(
          () => fresh(it),
          (e: unknown) => {
            it.show?.();
            it.stands?.();
            toast.show(`Could not take it back. ${messageOf(e)}`);
            fresh(it);
          },
        ),
      () => undefined,
    );
  return true;
}

/** Send everything that waits, now (leaving the app, signing out). */
export function finishAll(): Promise<void> {
  return Promise.all(undoStore.get().list.map((w) => finish(w.id))).then(() => undefined);
}

/**
 * Before he looks at another batch: what waits for this one is sent now, and what is on its way has arrived. Null when
 * there is nothing to wait for. Else it would be done to the batch he goes to.
 */
export function settleBatch(): Promise<unknown> | null {
  const list = undoStore.get().list.filter((w) => w.batch && !w.answered);
  return list.length ? Promise.all(list.map((w) => (w.sent ? w.sent.catch(() => undefined) : finish(w.id)))) : null;
}

let installed = false;
/** Once, from the frame. */
export function installUndo(): void {
  if (installed) return;
  installed = true;
  AppState.addEventListener("change", (s) => {
    if (s === "background") void finishAll();
  });
  beforeSignOut(finishAll);
  void Promise.resolve(AccessibilityInfo.isScreenReaderEnabled()).then((on) => (reader = on === true), () => undefined);
  AccessibilityInfo.addEventListener("screenReaderChanged", (on) => (reader = on));
}
