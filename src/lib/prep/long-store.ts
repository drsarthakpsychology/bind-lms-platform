/**
 * Long answers on this device: the student's answer plan drafts, ticked key
 * points, and the Saved and Practise again lists, each under the signed-in
 * person's own keys. Kept in localStorage (every
 * read and write in try/catch; when storage is blocked an in-memory copy
 * carries the visit, so typing still works). Read through useSyncExternalStore, so the server
 * render and the first client render agree (both start empty).
 */
import * as React from "react";

const PREFIX = "vibha.prepLong.v1";
/**
 * Every key carries the signed-in person's id, so two students on one browser
 * never see each other's writing, ticks or lists. Keys from before this (no
 * id in them) are left alone and never read.
 */
const mine = (owner: string) => `${PREFIX}.u.${owner}`;
export const draftKey = (owner: string, id: string) => `${mine(owner)}.draft.${id}`;
/** The most one typed answer may hold (letters), so a device never fills up with one question. */
export const DRAFT_MAX = 20000;
export const ticksKey = (owner: string, id: string) => `${mine(owner)}.ticks.${id}`;
export type ListKind = "saved" | "again";
export const listKey = (owner: string, kind: ListKind) => `${mine(owner)}.${kind}`;

const mem = new Map<string, string | null>();
const listeners = new Set<() => void>();

/** The stored text for a key, in event handlers and effects. */
export function readStored(key: string): string | null {
  return read(key);
}

/** Every stored key with this start. */
export function storedKeys(start: string): string[] {
  const out = new Set([...mem].flatMap(([k, v]) => (v !== null && k.startsWith(start) ? [k] : [])));
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(start) && mem.get(k) !== null) out.add(k);
    }
  } catch {
    /* storage blocked: only this visit's keys */
  }
  return [...out];
}

function read(key: string): string | null {
  if (mem.has(key)) return mem.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    mem.delete(key);
  } catch {
    // Storage blocked or full: the in-memory copy carries this visit.
    mem.set(key, value);
  }
  for (const l of listeners) l();
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith(PREFIX)) {
      mem.delete(e.key);
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The stored text for a key (null on the server and before anything is stored). */
export function useStored(key: string): string | null {
  return React.useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
}

/** A stored JSON list of ids or numbers; anything malformed reads as empty. */
export function parseList<T extends string | number>(raw: string | null, kind: "string" | "number"): T[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? (v.filter((x) => typeof x === kind) as T[]) : [];
  } catch {
    return [];
  }
}

/** Add or remove one id from a list, newest first. */
export function toggleIn(list: readonly string[], id: string, on: boolean): string[] {
  const rest = list.filter((x) => x !== id);
  return on ? [id, ...rest].slice(0, 500) : rest;
}

export function useIdList(owner: string, kind: ListKind): string[] {
  const raw = useStored(listKey(owner, kind));
  return React.useMemo(() => parseList<string>(raw, "string"), [raw]);
}

export function setInList(owner: string, kind: ListKind, id: string, on: boolean): void {
  writeStored(listKey(owner, kind), JSON.stringify(toggleIn(parseList<string>(read(listKey(owner, kind)), "string"), id, on)));
}
