/**
 * Words asked on weak internet, kept in this browser and sent later. Each has
 * one clientId, so however often it is sent the server posts it once.
 */
import type { DoubtPlace } from "./place";

export type KeptDoubt = { clientId: string; owner: string; title: string; body: string; place: DoubtPlace; acceptConduct?: boolean; falseAlarm?: boolean };
export type SendDoubt = (d: KeptDoubt) => Promise<{ error: string | null }>;

const KEY = "vibha.ask.outbox";
/** Refusals that may pass later; any other answer means it will never be taken. */
export const keepFor = (error: string) => /slow down|(sign|log) in|couldn't|isn't set up/i.test(error);

export function readKept(): KeptDoubt[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as KeptDoubt[];
    return Array.isArray(list) ? list.filter((d) => d && d.clientId && d.owner && d.place) : [];
  } catch {
    return [];
  }
}

function write(list: KeptDoubt[]) {
  try {
    if (list.length) window.localStorage.setItem(KEY, JSON.stringify(list.slice(-20)));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* private window: it is sent only while the page stays open */
  }
}

export const keep = (d: KeptDoubt) => write([...readKept().filter((x) => x.clientId !== d.clientId), d]);
const drop = (clientId: string) => write(readKept().filter((x) => x.clientId !== clientId));

let flushing: Promise<number> | null = null;

/** Send what was kept by this account. Returns how many went. */
export function flush(owner: string, send: SendDoubt): Promise<number> {
  flushing ??= (async () => {
    let sent = 0;
    for (const d of readKept()) {
      // Someone else's words on a shared browser are never sent, and not kept either.
      if (d.owner !== owner) {
        drop(d.clientId);
        continue;
      }
      try {
        const r = await send(d);
        if (r.error && keepFor(r.error)) break;
        drop(d.clientId);
        if (!r.error) sent += 1;
      } catch {
        break;
      }
    }
    return sent;
  })().finally(() => (flushing = null));
  return flushing;
}
