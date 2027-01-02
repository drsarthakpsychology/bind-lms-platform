import { AccessibilityInfo, AppState } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import { beforeSignOut } from "@/auth";
import { haptic } from "@/lib/haptics";
import { createStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { policyOf, type AtOnce, type Confirmed } from "./action-policy";
import { changed, type Action } from "./connections";
import { lay } from "./overlay";
import { installUnsent, keepUnsent, sendWrites, writeName, unsentDone, unsentGoing, type Write } from "./unsent";

/**
 * Two doors for everything that changes something. Which one is decided in ./action-policy.ts.
 *
 * `later`: the screen changes at once.
 *
 *   later({
 *     policy: "work.decide",
 *     word: "Accepted", note: "Riya is told",
 *     show: () => hideCard(id),          // what the screen shows at once
 *     back: () => showCard(id),          // what Undo puts back on the screen
 *     run: () => api.post(...),
 *     changes: "work.answer",            // every place it belongs to is fetched again
 *   });
 *
 *  - "none": sent at once. The word is said only when the server has it.
 *  - "undo": ten seconds of Undo (30 with a screen reader). Undo means: nobody was told yet.
 *     `run` with `undo`: it is sent at once and the server holds the notice back (or nobody is told at all). Undo asks
 *     the server to take it back.
 *     `run` or `keep` alone: the phone waits, then sends. `keep` are the requests as plain data: they stand on the disk,
 *     so the next open finishes what a closed app did not send. Without `keep` the next open says that it was not sent.
 *     The app going to the background sends at once.
 *
 * `confirmed`: nothing is said before the server has answered. It asks first when the policy says so. Gives true when
 * it worked, so a `Button` can wait for it.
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
  policy: AtOnce;
  word: string;
  note?: string;
  /** Left out: `keep` is sent. With `keep` too: send under the given name, or a try after a closed app would do it twice. */
  run?: (name?: string) => Promise<unknown>;
  /** The same as plain requests, for the next open. Each is sent under its own name, so never twice. */
  keep?: Write[];
  /** Once `run` has begun, the queue of src/api/queued.ts keeps it. */
  queued?: boolean;
  /** Nothing goes to the server at all: a part of a draft on this page. */
  local?: boolean;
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
export type Waiting = Later & {
  id: number;
  until: number;
  /** How long the bar stands in all. */
  ms: number;
  sent?: Promise<unknown>;
  /** The server has answered. */
  answered?: boolean;
  /** Still on this phone: nothing has gone out. */
  held?: boolean;
  /** Only shows that something works. No Undo, no time. */
  busy?: boolean;
  /** Its line on the disk. */
  line?: string;
  layer?: ReturnType<typeof lay>;
};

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
/** Somebody else was faster: there is something newer to look at. */
export const isConflict = (e: unknown): boolean => e instanceof ApiFailure && e.code === "conflict";
const actionsOf = (it: Pick<Later, "changes">): Action[] => (it.changes ? (Array.isArray(it.changes) ? it.changes : [it.changes]) : []);
const fresh = (it: Pick<Later, "changes">) => actionsOf(it).forEach((a) => changed(a));
const off = (it: Waiting) => (it.layer ? it.layer.off(it.back) : it.back?.());

function failed(it: Waiting, e: unknown): void {
  off(it);
  haptic.warn();
  toast.show(`${it.word} did not go through. ${messageOf(e)}`, it.reopen ? { action: { label: "Open it", onPress: () => it.reopen!(true) } } : undefined);
  fresh(it);
}

/** What is on its way, one after another for the same kind of action, so the last tap is also the last word on the server. */
const lines = new Map<string, Promise<unknown>>();
const flying = new Set<Promise<unknown>>();
function inOrder<R>(kind: string, go: () => Promise<R>, batch?: boolean): Promise<R> {
  const before = lines.get(kind);
  const p = before ? before.then(go, go) : go();
  const end = p.then(
    () => undefined,
    () => undefined,
  );
  lines.set(kind, end);
  if (batch) flying.add(end);
  void end.then(() => {
    if (lines.get(kind) === end) lines.delete(kind);
    flying.delete(end);
  });
  return p;
}
const go = (it: Waiting): Promise<unknown> => {
  if (it.line) unsentGoing(it.line);
  return it.run ? it.run(it.line && it.keep && !it.queued ? writeName(it.line) : undefined) : it.keep ? sendWrites(it.keep, it.line ?? `w${it.id}-${Date.now().toString(36)}`) : Promise.resolve();
};

/** Final now: send it (or let it stand, when it was already sent). */
async function finish(id: number): Promise<void> {
  if (undoStore.get().list.find((w) => w.id === id)?.busy) return;
  const it = drop(id);
  if (!it) return;
  try {
    const r = await (it.sent ?? inOrder(it.policy, () => go(it), it.batch));
    it.layer?.done();
    fresh(it);
    it.then?.(r);
  } catch (e) {
    // Also for what was sent at once: a slow server can still say no after the ten seconds, and nobody else tells him.
    failed(it, e);
  } finally {
    if (it.line) unsentDone(it.line);
  }
}

/** Returns the id, for `takeBack` from another button. */
export function later(o: Later): number {
  const id = ++seq;
  const ms = undoMs();
  const line = policyOf(o.policy);
  const it: Waiting = { ...o, id, ms, until: Date.now() + ms };
  if (o.show) it.layer = lay(o.show);
  if (line.mode === "none") {
    haptic.select();
    void inOrder(o.policy, () => go(it), o.batch).then(
      (r) => {
        it.layer?.done();
        fresh(it);
        if (!line.quiet) toast.show(o.note ? `${o.word}. ${o.note}` : o.word);
        o.then?.(r);
      },
      (e: unknown) => failed(it, e),
    );
    return id;
  }
  haptic.success();
  if (o.undo) {
    it.sent = go(it);
    it.sent.then(
      () => {
        it.answered = true;
        undoStore.set((s) => ({ list: s.list.map((w) => (w.id === id ? { ...w, answered: true } : w)) }));
        fresh(it);
      },
      (e: unknown) => {
        it.answered = true;
        if (drop(id)) failed(it, e);
      },
    );
  } else if (!o.local) {
    it.held = true;
    it.line = keepUnsent({ word: o.word, ...(o.keep ? { writes: o.keep } : {}), changes: actionsOf(o), ...(o.queued ? { queued: true } : {}) });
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
  const list = undoStore.get().list.filter((w) => !w.noUndo && !w.busy);
  const it = drop(id ?? list[list.length - 1]?.id ?? -1);
  if (!it) return false;
  if (it.line) unsentDone(it.line);
  off(it);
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
  const list = undoStore.get().list.filter((w) => w.batch && !w.answered && !w.busy);
  const all = [...list.map((w) => (w.sent ? w.sent.catch(() => undefined) : finish(w.id))), ...flying];
  return all.length ? Promise.all(all) : null;
}

/* ------------------------------------------- ask first, and wait for the answer */

export type Question = { title: string; body?: string; yes: string; no?: string; tone?: "problem" };
export type Sure = {
  policy: Confirmed;
  /** Said when the server has answered. */
  word: string;
  note?: string;
  /** The one question. Left out only when a panel asked already. */
  ask?: Question;
  asked?: boolean;
  run: () => Promise<unknown>;
  changes?: Action | Action[];
  batch?: boolean;
  /** Its own words instead of `word`, or nothing. */
  then?: (result: unknown) => unknown;
  /** The button that was pressed shows that it works: no bar. */
  button?: boolean;
  /** Where it goes on when it failed and he is on another page by then. */
  reopen?: () => void;
};
export const askStore = createStore<{ q: (Question & { id: number; yesDo: () => Promise<boolean>; end: () => void }) | null }>({ q: null });
/** A bar that says it works comes only when it takes longer than this. */
const SLOW_MS = 400;
const now = new Map<string, Promise<boolean>>();

function work(o: Sure): Promise<boolean> {
  // A second tap on the same thing while it works is the same tap.
  const key = `${o.policy}|${o.word}`;
  const same = now.get(key);
  if (same) return same;
  const id = ++seq;
  const t = o.button ? undefined : setTimeout(() => undoStore.set((s) => ({ list: [...s.list, { policy: "draft.part", id, word: o.word, until: 0, ms: 0, busy: true, noUndo: true }] })), SLOW_MS);
  const p = inOrder(o.policy, o.run, o.batch)
    .then(
      (r) => {
        fresh(o);
        haptic.success();
        toast.show(o.note ? `${o.word}. ${o.note}` : o.word, 4000);
        o.then?.(r);
        return true;
      },
      (e: unknown) => {
        haptic.warn();
        toast.show(messageOf(e), o.reopen ? { action: { label: "Open it", onPress: o.reopen } } : 5000);
        if (isConflict(e)) fresh(o);
        return false;
      },
    )
    .finally(() => {
      if (t) clearTimeout(t);
      drop(id);
      now.delete(key);
    });
  now.set(key, p);
  return p;
}

/** True when the server has it. False: he said no, or it did not work and he was told why. */
export function confirmed(o: Sure): Promise<boolean> {
  if (policyOf(o.policy).mode === "wait" || o.asked) return work(o);
  const q: Question = o.ask ?? { title: "Are you sure?", yes: "Yes" };
  return new Promise((done) => {
    askStore.get().q?.end();
    const id = ++seq;
    const close = () => askStore.get().q?.id === id && askStore.set({ q: null });
    askStore.set({
      q: {
        ...q,
        id,
        yesDo: async () => {
          const ok = await work({ ...o, button: true });
          if (ok) {
            done(true);
            close();
          }
          return ok;
        },
        end: () => {
          done(false);
          close();
        },
      },
    });
  });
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
  installUnsent();
  void Promise.resolve(AccessibilityInfo.isScreenReaderEnabled()).then((on) => (reader = on === true), () => undefined);
  AccessibilityInfo.addEventListener("screenReaderChanged", (on) => (reader = on));
}
