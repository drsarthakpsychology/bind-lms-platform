"use client";
/**
 * Written answers in the browser. Every change is kept on this device at
 * once, and sent to the server a moment after the typing stops (through the
 * save outbox: tried again until it arrives). Opening the question joins this
 * device's copy with the server's (./written.ts), so work goes on where it
 * was left, on any device, and nothing typed is lost.
 */
import * as React from "react";
import { onSaved, queueSave } from "@/lib/save/client";
import { draftKey, parseList, readStored, storedKeys, ticksKey, writeStored } from "./long-store";
import { currentTry, editTry, improveTry, isEmptyTry, joinTries, readTry, rowOf, summarise, type TryEdit, type WrittenKind, type WrittenSummary, type WrittenTry } from "./written";

const DEVICE = "vibha.device";
const triesKey = (owner: string, kind: WrittenKind, item: string) => `vibha.prepLong.v1.u.${owner}.tries.${kind}.${item}`;
const oldKey = (owner: string, item: string) => `vibha.prepLong.v1.u.${owner}.moved.${item}`;
export const SEND_AFTER_MS = 2500;

let device: string | null = null;
export function deviceId(): string {
  if (device) return device;
  const fresh = `w${Math.random().toString(36).slice(2, 12)}`;
  try {
    device = window.localStorage.getItem(DEVICE) ?? fresh;
    window.localStorage.setItem(DEVICE, device);
  } catch {
    device = fresh;
  }
  return device;
}

function parse(raw: string | null): WrittenTry[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? joinTries(v.flatMap((x) => readTry(x) ?? []), []) : [];
  } catch {
    return [];
  }
}

const write = (owner: string, kind: WrittenKind, item: string, tries: readonly WrittenTry[]) => writeStored(triesKey(owner, kind, item), JSON.stringify(tries));

/**
 * What the screens before this one kept (text and ticks, on this device only)
 * as try 1. The old copy is never changed or removed. It is taken in again
 * only if it changed since, and a newer text elsewhere wins while the old one
 * is kept beside it.
 */
export function takeOld(owner: string, item: string, points: number): WrittenTry | null {
  const text = readStored(draftKey(owner, item)) ?? "";
  const ticks = parseList<number>(readStored(ticksKey(owner, item)), "number").filter((i) => i >= 0 && (points === 0 || i < points));
  if (!text.trim() && !ticks.length) return null;
  const mark = JSON.stringify([text, ticks]);
  if (readStored(oldKey(owner, item)) === mark) return null;
  writeStored(oldKey(owner, item), mark);
  const total = Math.max(points, ...ticks.map((i) => i + 1));
  return { kind: "long", item, n: 1, kept: [], ...(text.trim() ? { body: { v: text, at: 1, by: `old-${deviceId()}`, base: 0 } } : {}), ...(ticks.length ? { check: { v: { ticks, said: [], total, done: false }, at: 1, by: `old-${deviceId()}`, base: 0 } } : {}) };
}

/** Every question with work on this device: new tries and drafts from before. */
export function localWork(owner: string): WrittenSummary[] {
  const base = `vibha.prepLong.v1.u.${owner}.`;
  const rows = storedKeys(base).flatMap((k) => {
    const rest = k.slice(base.length);
    if (rest.startsWith("tries.")) return parse(readStored(k)).filter((t) => !isEmptyTry(t)).map(rowOf);
    if (rest.startsWith("draft.")) {
      const item = rest.slice(6);
      const text = readStored(k) ?? "";
      if (!text.trim() || readStored(triesKey(owner, "long", item))) return [];
      return [rowOf({ kind: "long", item, n: 1, kept: [], body: { v: text, at: 1, by: `old-${deviceId()}`, base: 0 } })];
    }
    return [];
  });
  return summarise(rows);
}

export type SaveState = "saved" | "saving" | "device";

export type Written = { ready: boolean; tries: WrittenTry[]; now: WrittenTry; state: SaveState; edit: (e: TryEdit) => WrittenTry; improve: () => boolean };

/** One question's tries. `initial`: the server's copy, read with the page. */
export function useWritten({ owner, kind, item, points, initial }: { owner: string; kind: WrittenKind; item: string; points: number; initial: readonly WrittenTry[] }): Written {
  const [tries, setTries] = React.useState<WrittenTry[]>(() => [...initial]);
  const [ready, setReady] = React.useState(false);
  const [state, setState] = React.useState<SaveState>("saved");
  const latest = React.useRef<WrittenTry[]>([...initial]);
  const waiting = React.useRef(new Set<number>());
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const put = React.useCallback(
    (list: WrittenTry[]) => {
      latest.current = list;
      setTries(list);
      write(owner, kind, item, list);
    },
    [owner, kind, item],
  );

  const flush = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const ns = [...waiting.current];
    waiting.current.clear();
    for (const t of latest.current.filter((x) => ns.includes(x.n))) {
      if (queueSave("written", `${kind}:${item}:${t.n}`, { try: t })) continue;
      void import("./written-actions").then((a) => a.saveMyTry(t)).then(
        (r) => setState(r.ok ? "saved" : "device"),
        () => setState("device"),
      );
    }
  }, [kind, item]);

  const send = React.useCallback(
    (n: number) => {
      waiting.current.add(n);
      setState("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SEND_AFTER_MS);
    },
    [flush],
  );

  /** Join what came from the server, and send back what it does not have. */
  const take = React.useCallback(
    (from: readonly WrittenTry[]) => {
      const old = kind === "long" ? takeOld(owner, item, points) : null;
      const mine = joinTries(old ? [old] : [], parse(readStored(triesKey(owner, kind, item))));
      const all = joinTries(joinTries(from, mine), latest.current);
      if (all.length) put(all);
      for (const t of all) if (!isEmptyTry(t) && JSON.stringify(from.find((x) => x.n === t.n)) !== JSON.stringify(t)) send(t.n);
    },
    [owner, kind, item, points, put, send],
  );

  const first = React.useRef(initial);
  React.useEffect(() => {
    take(first.current);
    // The device's copy is only known in the browser, so the first join happens here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
    const seen = () => {
      if (document.visibilityState === "hidden") return flush();
      void import("./written-actions").then((a) => a.loadMyTries(kind, item)).then((r) => r.length && take(r), () => undefined);
    };
    const off = onSaved("written", (data, saved) => {
      const sent = (saved.payload as { try?: WrittenTry }).try;
      if (sent?.kind !== kind || sent.item !== item) return;
      if ((data as { device?: boolean } | undefined)?.device) return setState("device");
      const back = readTry((data as { try?: unknown } | undefined)?.try);
      if (back) put(joinTries(latest.current, [back]));
      if (!waiting.current.size) setState("saved");
    });
    document.addEventListener("visibilitychange", seen);
    window.addEventListener("pagehide", flush);
    return () => {
      off();
      document.removeEventListener("visibilitychange", seen);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [take, flush, put, kind, item]);

  const edit = React.useCallback(
    (e: TryEdit) => {
      const cur = currentTry(latest.current, kind, item);
      const next = editTry(cur, e, deviceId(), Date.now());
      if (JSON.stringify(next) !== JSON.stringify(cur)) {
        put([...latest.current.filter((t) => t.n !== next.n), next].sort((a, b) => a.n - b.n));
        send(next.n);
      }
      return next;
    },
    [kind, item, put, send],
  );

  const improve = React.useCallback(() => {
    const next = improveTry(latest.current, deviceId(), Date.now());
    if (!next) return false;
    put([...latest.current, next]);
    send(next.n);
    return true;
  }, [put, send]);

  return { ready, tries, now: currentTry(tries, kind, item), state, edit, improve };
}
